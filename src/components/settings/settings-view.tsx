"use client";

import { AppShell } from "@/components/app-shell";
import { GroupSettingsCard } from "@/components/group-settings-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AmountInput } from "@/components/ui/amount-input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { getDb, resetLocalDatabase } from "@/infrastructure/db/dexie/database";
import { SharedChip, SharedToggle } from "@/components/shared-toggle";
import {
  createClient,
  isSupabaseConfigured,
} from "@/infrastructure/supabase/client";
import {
  enqueueSync,
  exportUserDataAsJson,
  forceFullResync,
  mergeDuplicateAccounts,
  mergeDuplicateGoals,
  processSyncQueue,
  repairAccountSync,
  repairLocalBudgets,
} from "@/infrastructure/sync/sync-queue";
import { useCurrencyFormatter } from "@/hooks/use-currency-formatter";
import { LOCAL_USER_ID, useAppStore } from "@/store/app-store";
import Link from "next/link";
import type { UserProfile } from "@/infrastructure/db/dexie/schema";
import { SUPPORTED_CURRENCIES, SUPPORTED_UI_LOCALES } from "@/lib/constants";
import { ChevronRight } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { SmsTemplatesSettings } from "@/components/settings/sms-templates-settings";
import { CategoriesSettings } from "@/components/settings/categories-settings";
import { setLocaleCookie } from "@/lib/locale-cookie";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** Full remote `user_profiles` row (snake_case) — every save sends all columns. */
function toUserProfilePayload(p: UserProfile): Record<string, unknown> {
  return {
    id: p.id,
    user_id: p.userId,
    monthly_income_poisha: p.monthlyIncomePoisha,
    currency_code: p.currencyCode,
    locale: p.locale,
    emergency_months: p.emergencyMonths,
    onboarding_complete: p.onboardingComplete,
    deleted_at: p.deletedAt ?? null,
  };
}

export type SettingsSection =
  | "profile"
  | "language"
  | "appearance"
  | "sync"
  | "household"
  | "advanced"
  | "security"
  | "categories"
  | "sms";

export const SETTINGS_SECTIONS: SettingsSection[] = [
  "profile",
  "language",
  "appearance",
  "sync",
  "household",
  "advanced",
  "security",
  "categories",
  "sms",
];

export function SettingsView({ section }: { section: SettingsSection }) {
  const t = useTranslations("Settings");
  const router = useRouter();
  const userId = useAppStore((s) => s.userId);
  const setUserId = useAppStore((s) => s.setUserId);
  const groupId = useAppStore((s) => s.groupId);
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const confirm = useConfirm();
  const { currencyCode, locale, toMinor, toMajor } = useCurrencyFormatter();

  const [income, setIncome] = useState("");
  const [savingIncome, setSavingIncome] = useState(false);
  const [savingCurrency, setSavingCurrency] = useState(false);
  const [uiLocale, setUiLocale] = useState(locale.split("-")[0]);
  const [currency, setCurrency] = useState(currencyCode);
  const [syncing, setSyncing] = useState(false);
  const [fixingDuplicates, setFixingDuplicates] = useState(false);
  const [forceResyncing, setForceResyncing] = useState(false);
  const syncBusy = syncing || fixingDuplicates || forceResyncing;
  const [syncMsg, setSyncMsg] = useState("");
  const [email, setEmail] = useState<string | null>(null);
  const [resettingPassword, setResettingPassword] = useState(false);
  const [repairing, setRepairing] = useState(false);
  const [exportingData, setExportingData] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrency(currencyCode);
      setUiLocale(locale.split("-")[0]);
    }, 0);
    return () => clearTimeout(timer);
  }, [currencyCode, locale]);

  useEffect(() => {
    if (!userId) return;
    getDb()
      .userProfiles.where("userId")
      .equals(userId)
      .first()
      .then((p) => {
        if (p) setIncome(String(toMajor(p.monthlyIncomePoisha)));
      });
  }, [userId, toMajor]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null);
    });
  }, [userId]);

  async function saveProfile() {
    if (!userId) return;
    const amount = parseFloat(income);
    if (Number.isNaN(amount) || amount < 0) {
      toast(t("invalidIncome"), "error");
      return;
    }
    setSavingIncome(true);
    const profile = await getDb()
      .userProfiles.where("userId")
      .equals(userId)
      .first();
    if (!profile) {
      setSavingIncome(false);
      return;
    }
    const now = new Date().toISOString();
    const monthlyIncomePoisha = toMinor(amount);
    await getDb().userProfiles.update(profile.id, {
      monthlyIncomePoisha,
      updatedAt: now,
    });
    await enqueueSync(
      "user_profiles",
      profile.id,
      "upsert",
      toUserProfilePayload({ ...profile, monthlyIncomePoisha, updatedAt: now })
    );
    setSavingIncome(false);
    toast(t("incomeSaved"), "success");
  }

  async function saveCurrencyAndLocale() {
    if (!userId) return;
    setSavingCurrency(true);
    const profile = await getDb()
      .userProfiles.where("userId")
      .equals(userId)
      .first();
    if (!profile) {
      setSavingCurrency(false);
      return;
    }
    const now = new Date().toISOString();
    await getDb().userProfiles.update(profile.id, {
      currencyCode: currency,
      locale: uiLocale,
      updatedAt: now,
    });
    await enqueueSync(
      "user_profiles",
      profile.id,
      "upsert",
      toUserProfilePayload({ ...profile, currencyCode: currency, locale: uiLocale, updatedAt: now })
    );
    document.cookie = `NEXT_LOCALE=${uiLocale}; path=/; max-age=31536000`;
    setSavingCurrency(false);
    toast(t("currencySaved"), "success");
    router.refresh();
  }

  async function handleSync() {
    if (!userId) return;
    setSyncing(true);
    try {
      await repairAccountSync(userId);
      const { pushed, errors, lastError } = await processSyncQueue(userId, groupId);
      const msg =
        errors > 0
          ? t("syncResultWithErrors", { pushed, errors, lastError: lastError ?? "" })
          : t("syncResultOk", { pushed });
      setSyncMsg(msg);
      toast(msg, errors ? "error" : "success");
    } finally {
      setSyncing(false);
    }
  }

  async function handleFixDuplicates() {
    if (!userId) return;
    const ok = await confirm({
      title: t("fixDuplicatesTitle"),
      description: t("fixDuplicatesDescription"),
      confirmLabel: t("fix"),
      variant: "destructive",
    });
    if (!ok) return;
    setFixingDuplicates(true);
    let mergedAccounts = 0, accountGroups = 0, mergedGoals = 0, goalGroups = 0;
    try {
      [{ merged: mergedAccounts, groups: accountGroups }, { merged: mergedGoals, groups: goalGroups }] =
        await Promise.all([mergeDuplicateAccounts(userId), mergeDuplicateGoals(userId)]);
      await repairLocalBudgets(userId);
    } finally {
      setFixingDuplicates(false);
    }
    const parts: string[] = [];
    if (accountGroups > 0) parts.push(t("mergedAccountsCount", { count: mergedAccounts }));
    if (goalGroups > 0) parts.push(t("mergedGoalsCount", { count: mergedGoals }));
    toast(
      parts.length > 0
        ? t("fixedDuplicates", { parts: parts.join(", ") })
        : t("noDuplicatesFound"),
      "success"
    );
  }

  async function handleForceResync() {
    if (!userId) return;
    setForceResyncing(true);
    let result: Awaited<ReturnType<typeof forceFullResync>>;
    try {
      result = await forceFullResync(userId, groupId);
    } finally {
      setForceResyncing(false);
    }
    const { pushed, errors, pulled, pullError } = result;
    if (pullError) {
      toast(t("resyncPullFailed", { pushed, message: pullError }), "error");
      return;
    }
    toast(
      errors > 0
        ? t("resyncResultWithErrors", { pushed, pulled, errors })
        : t("resyncResultOk", { pushed, pulled }),
      errors ? "error" : "success"
    );
  }

  async function handleExportData() {
    if (!userId) return;
    setExportingData(true);
    try {
      const data = await exportUserDataAsJson(userId, groupId);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `finance-os-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast(t("backupDownloaded"), "success");
    } finally {
      setExportingData(false);
    }
  }

  async function handleChangePassword() {
    if (!email) return;
    setResettingPassword(true);
    const supabase = createClient();
    if (!supabase) {
      setResettingPassword(false);
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setResettingPassword(false);
    toast(
      error ? t("resetEmailFailed", { message: error.message }) : t("resetEmailSent"),
      error ? "error" : "success",
    );
  }

  async function handleRepairDatabase() {
    const cloudSynced = isSupabaseConfigured() && userId !== LOCAL_USER_ID;
    const ok = await confirm({
      title: t("repairTitle"),
      description: cloudSynced ? t("repairDescriptionCloud") : t("repairDescriptionLocal"),
      confirmLabel: t("clearData"),
      variant: "destructive",
    });
    if (!ok) return;
    setRepairing(true);
    await resetLocalDatabase();
    // The local DB is gone, so the old group and pull checkpoint are stale —
    // keeping lastSyncedAt would make the next pull skip everything older.
    useAppStore.getState().clearSyncState();
    setUserId(null);
    router.push("/onboarding");
  }

  async function applyLocale(next: string) {
    setUiLocale(next);
    if (userId) {
      const profile = await getDb().userProfiles.where("userId").equals(userId).first();
      if (profile) {
        const now = new Date().toISOString();
        await getDb().userProfiles.update(profile.id, { locale: next, updatedAt: now });
        await enqueueSync(
          "user_profiles",
          profile.id,
          "upsert",
          toUserProfilePayload({ ...profile, locale: next, updatedAt: now }),
        );
      }
    }
    setLocaleCookie(next);
    router.refresh();
  }

  async function handleLogout() {
    const ok = await confirm({
      title: t("logoutTitle"),
      description: isSupabaseConfigured()
        ? t("logoutDescriptionCloud")
        : t("logoutDescriptionLocal"),
      confirmLabel: t("logout"),
      variant: "destructive",
    });
    if (!ok) return;

    setLoggingOut(true);
    try {
      // Group membership and the pull checkpoint belong to this account;
      // the next sign-in (maybe a different account) starts fresh.
      useAppStore.getState().clearSyncState();
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        if (supabase) {
          await supabase.auth.signOut();
        }
        setUserId(null);
        router.push("/login");
        return;
      }

      setUserId(null);
      router.push("/onboarding");
    } finally {
      setLoggingOut(false);
    }
  }

  const hideAmounts = useAppStore((s) => s.hideAmounts);
  const toggleHideAmounts = useAppStore((s) => s.toggleHideAmounts);
  const digitStyle = useAppStore((s) => s.digitStyle);
  const setDigitStyle = useAppStore((s) => s.setDigitStyle);
  const cloud = isSupabaseConfigured() && userId !== LOCAL_USER_ID;
  const segment = (active: boolean) =>
    cn(
      "min-h-10 flex-1 rounded-[10px] px-3 text-sm font-medium",
      active ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
    );

  return (
    <AppShell title={t(`section_${section}` as "section_profile")}>
      <div className="max-w-2xl space-y-4">
        {section === "profile" && (
          <>
            <Card>
              <CardContent className="pt-4 space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="income">{t("monthlyIncome", { currency: currencyCode })}</Label>
                  <AmountInput id="income" value={income} onChange={setIncome} />
                  <p className="text-xs text-muted-foreground">{t("incomeHint")}</p>
                </div>
                <Button onClick={saveProfile} variant="secondary" className="w-full" loading={savingIncome}>
                  {t("saveIncome")}
                </Button>
              </CardContent>
            </Card>
            <Link
              href="/accounts"
              className="flex min-h-14 items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 shadow-md"
            >
              <span>
                <span className="block font-medium">{t("accountBalances")}</span>
                <span className="block text-sm text-muted-foreground">{t("accountsLinkHint")}</span>
              </span>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </Link>
          </>
        )}

        {section === "language" && (
          <>
            <Card>
              <CardContent className="pt-4 space-y-4">
                <div>
                  <p className="mb-2 text-sm font-medium">{t("language")}</p>
                  <div className="flex rounded-xl bg-muted p-0.5" role="group" aria-label={t("language")}>
                    {SUPPORTED_UI_LOCALES.map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        aria-pressed={uiLocale === l.code}
                        onClick={() => void applyLocale(l.code)}
                        className={segment(uiLocale === l.code)}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{t("languageInstant")}</p>
                </div>
                <div>
                  <p className="mb-2 text-sm font-medium">{t("digits")}</p>
                  <div className="flex rounded-xl bg-muted p-0.5" role="group" aria-label={t("digits")}>
                    {(["auto", "latn", "beng"] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        aria-pressed={digitStyle === d}
                        onClick={() => setDigitStyle(d)}
                        className={segment(digitStyle === d)}
                      >
                        {t(d === "auto" ? "digitsAuto" : d === "latn" ? "digitsLatin" : "digitsBangla")}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{t("digitsHint")}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 space-y-3">
                <p className="text-sm font-medium">{t("currency")}</p>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SUPPORTED_CURRENCIES.map((c) => (
                      <SelectItem key={c.code} value={c.code}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={saveCurrencyAndLocale} variant="secondary" className="w-full" loading={savingCurrency}>
                  {t("saveCurrency")}
                </Button>
              </CardContent>
            </Card>
          </>
        )}

        {section === "appearance" && (
          <Card>
            <CardContent className="pt-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">{t("theme")}</span>
                <div className="inline-flex rounded-xl bg-muted p-0.5" role="group" aria-label={t("theme")}>
                  {(["system", "light", "dark"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={theme === m}
                      onClick={() => setTheme(m)}
                      className={cn("min-h-9 rounded-[10px] px-3 text-sm font-medium", theme === m ? "bg-card text-foreground shadow-sm" : "text-muted-foreground")}
                    >
                      {t(m === "system" ? "themeSystem" : m === "light" ? "themeLight" : "themeDark")}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex min-h-11 items-center justify-between gap-3">
                <span className="font-medium">
                  {t("hideAmounts")}
                  <span className="block text-xs font-normal text-muted-foreground">{t("hideAmountsHint")}</span>
                </span>
                <Switch checked={hideAmounts} onCheckedChange={() => toggleHideAmounts()} aria-label={t("hideAmounts")} />
              </label>
            </CardContent>
          </Card>
        )}

        {section === "sync" && (
          <Card>
            <CardContent className="pt-4 space-y-3">
              <p className="text-sm font-medium">{t("cloudSync")}</p>
              <p className="text-sm text-muted-foreground">
                {cloud ? t("cloudSyncConfigured") : t("cloudSyncOffline")}
              </p>
              {isSupabaseConfigured() && userId === LOCAL_USER_ID && (
                <Link href="/signup" className={buttonVariants({ className: "w-full" })}>
                  {t("signUpToSync")}
                </Link>
              )}
              {cloud && (
                <Button onClick={handleSync} className="w-full" loading={syncing} disabled={syncBusy}>
                  {syncing ? t("syncing") : t("syncNow")}
                </Button>
              )}
              {syncMsg && <p className="text-xs text-muted-foreground">{syncMsg}</p>}
              {cloud && (
                <>
                  <p className="text-sm font-medium mt-2">{t("duplicates")}</p>
                  <p className="text-sm text-muted-foreground">{t("duplicatesDescription")}</p>
                  <Button onClick={handleFixDuplicates} variant="outline" className="w-full" loading={fixingDuplicates} disabled={syncBusy}>
                    {t("fixDuplicates")}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        )}

        {section === "categories" && <CategoriesSettings />}

        {section === "sms" && <SmsTemplatesSettings />}

        {section === "household" && <GroupSettingsCard />}

        {section === "advanced" && (
          <Card>
            <CardContent className="pt-4 space-y-3">
              <p className="text-sm font-medium">{t("diagnostics")}</p>
              <p className="text-sm text-muted-foreground">{t("diagnosticsDescription")}</p>
              <Button onClick={handleExportData} variant="outline" className="w-full" loading={exportingData}>
                {t("exportData")}
              </Button>
              {isSupabaseConfigured() && (
                <Button onClick={handleForceResync} variant="outline" className="w-full" loading={forceResyncing} disabled={syncBusy}>
                  {t("forceResync")}
                </Button>
              )}
              <div className="pt-2 border-t">
                <p className="text-sm font-medium mt-2">{t("repairDatabase")}</p>
                <p className="text-sm text-muted-foreground mb-3">{t("repairDatabaseDescription")}</p>
                <Button variant="outline" className="w-full" onClick={handleRepairDatabase} loading={repairing}>
                  {t("repairDatabase")}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {section === "security" && (
          <>
            {isSupabaseConfigured() && (
              <Card>
                <CardContent className="pt-4 space-y-3">
                  <p className="text-sm font-medium">{t("manageAccount")}</p>
                  <p className="text-sm text-muted-foreground">{email ?? t("notSignedIn")}</p>
                  <Button variant="outline" className="w-full" onClick={handleChangePassword} disabled={!email} loading={resettingPassword}>
                    {t("changePassword")}
                  </Button>
                </CardContent>
              </Card>
            )}
            <Button variant="destructive" className="w-full" onClick={handleLogout} loading={loggingOut}>
              {t("logout")}
            </Button>
          </>
        )}
      </div>
    </AppShell>
  );
}
