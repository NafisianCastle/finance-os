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
import { scoped } from "@/infrastructure/db/dexie/helpers";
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
import type { Account, UserProfile } from "@/infrastructure/db/dexie/schema";
import { ACCOUNT_TYPES, SUPPORTED_CURRENCIES, SUPPORTED_UI_LOCALES } from "@/lib/constants";
import { Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { v4 as uuid } from "uuid";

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

/** Full remote `accounts` row (snake_case) incl. user_id + group_id. */
function toAccountPayload(a: Account): Record<string, unknown> {
  return {
    id: a.id,
    user_id: a.userId,
    group_id: a.groupId ?? null,
    type_smallint: a.type,
    name: a.name,
    balance_poisha: a.balancePoisha,
    deleted_at: a.deletedAt ?? null,
  };
}

export default function SettingsPage() {
  const t = useTranslations("Settings");
  const router = useRouter();
  const userId = useAppStore((s) => s.userId);
  const setUserId = useAppStore((s) => s.setUserId);
  const groupId = useAppStore((s) => s.groupId);
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const confirm = useConfirm();
  const { currencyCode, locale, toMinor, toMajor } = useCurrencyFormatter();

  const ACCOUNT_TYPE_OPTIONS = [
    { v: ACCOUNT_TYPES.CASH, l: t("accountTypeCash") },
    { v: ACCOUNT_TYPES.BANK, l: t("accountTypeBank") },
    { v: ACCOUNT_TYPES.WALLET, l: t("accountTypeWallet") },
    { v: ACCOUNT_TYPES.CREDIT_CARD, l: t("accountTypeCreditCard") },
  ];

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
  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [balanceInputs, setBalanceInputs] = useState<Record<string, string>>({});
  const [savingAccountId, setSavingAccountId] = useState<string | null>(null);
  const [resettingPassword, setResettingPassword] = useState(false);
  const [repairing, setRepairing] = useState(false);
  const [newAccountName, setNewAccountName] = useState("");
  const [newAccountType, setNewAccountType] = useState<number>(ACCOUNT_TYPES.WALLET);
  const [newAccountBalance, setNewAccountBalance] = useState("");
  const [newAccountShared, setNewAccountShared] = useState(true);
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [deletingAccountId, setDeletingAccountId] = useState<string | null>(null);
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
    if (!userId) return;
    scoped(getDb().accounts, userId, groupId)
      .toArray()
      .then((accs) => {
        setAccounts(accs);
        setBalanceInputs(
          Object.fromEntries(accs.map((a) => [a.id, String(toMajor(a.balancePoisha))])),
        );
      });
  }, [userId, groupId, toMajor]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null);
    });
  }, [userId]);

  async function saveAccountBalance(acc: Account) {
    if (!userId) return;
    const amount = parseFloat(balanceInputs[acc.id]);
    if (Number.isNaN(amount) || amount < 0) {
      toast(t("invalidAmount"), "error");
      return;
    }
    setSavingAccountId(acc.id);
    const balancePoisha = toMinor(amount);
    const now = new Date().toISOString();
    await getDb().accounts.update(acc.id, { balancePoisha, updatedAt: now });
    await enqueueSync("accounts", acc.id, "upsert", toAccountPayload({ ...acc, balancePoisha, updatedAt: now }));
    setAccounts((prev) => prev?.map((a) => (a.id === acc.id ? { ...a, balancePoisha } : a)) ?? prev);
    setSavingAccountId(null);
    toast(t("balanceUpdated", { name: acc.name }), "success");
  }

  async function handleCreateAccount() {
    if (!userId || !newAccountName.trim()) return;
    const amount = parseFloat(newAccountBalance) || 0;
    if (amount < 0) {
      toast(t("invalidAmount"), "error");
      return;
    }
    setCreatingAccount(true);
    const now = new Date().toISOString();
    const acc: Account = {
      id: uuid(),
      userId,
      groupId: newAccountShared && groupId ? groupId : null,
      type: newAccountType,
      name: newAccountName.trim(),
      balancePoisha: toMinor(amount),
      createdAt: now,
      updatedAt: now,
    };
    await getDb().accounts.put(acc as never);
    await enqueueSync("accounts", acc.id, "upsert", toAccountPayload(acc));
    setAccounts((prev) => [...(prev ?? []), acc]);
    setBalanceInputs((prev) => ({ ...prev, [acc.id]: String(toMajor(acc.balancePoisha)) }));
    setNewAccountName("");
    setNewAccountBalance("");
    setCreatingAccount(false);
    toast(t("accountAdded", { name: acc.name }), "success");
  }

  async function handleDeleteAccount(acc: Account) {
    if (!userId) return;
    const ok = await confirm({
      title: t("removeAccountTitle", { name: acc.name }),
      description: t("removeAccountDescription"),
      confirmLabel: t("remove"),
      variant: "destructive",
    });
    if (!ok) return;
    setDeletingAccountId(acc.id);
    const now = new Date().toISOString();
    await getDb().accounts.update(acc.id, { deletedAt: now, updatedAt: now });
    await enqueueSync("accounts", acc.id, "delete", { id: acc.id });
    setAccounts((prev) => prev?.filter((a) => a.id !== acc.id) ?? prev);
    setDeletingAccountId(null);
    toast(t("accountRemoved", { name: acc.name }), "success");
  }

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

  return (
    <AppShell title={t("title")}>
      <div className="space-y-4">
        <Card>
          <CardContent className="pt-4 space-y-3">
            <div className="space-y-2">
              <Label htmlFor="income">{t("monthlyIncome", { currency: currencyCode })}</Label>
              <AmountInput id="income" value={income} onChange={setIncome} />
            </div>
            <Button
              onClick={saveProfile}
              variant="secondary"
              className="w-full"
              loading={savingIncome}
            >
              {t("saveIncome")}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 space-y-3">
            <p className="text-sm font-medium">{t("accountBalances")}</p>
            <p className="text-sm text-muted-foreground">
              {t("accountBalancesDescription")}
            </p>
            {accounts === null ? (
              <div className="space-y-2">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : (
              accounts.map((acc) => (
                <div key={acc.id} className="flex items-end gap-2">
                  <div className="flex-1 space-y-1">
                    <Label htmlFor={`bal-${acc.id}`} className="flex items-center gap-2">
                      {acc.name}
                      <SharedChip groupId={acc.groupId} />
                    </Label>
                    <AmountInput
                      id={`bal-${acc.id}`}
                      value={balanceInputs[acc.id] ?? ""}
                      onChange={(v) =>
                        setBalanceInputs((prev) => ({ ...prev, [acc.id]: v }))
                      }
                    />
                  </div>
                  <Button
                    variant="secondary"
                    onClick={() => saveAccountBalance(acc)}
                    loading={savingAccountId === acc.id}
                  >
                    {t("save")}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={t("removeAria", { name: acc.name })}
                    onClick={() => handleDeleteAccount(acc)}
                    loading={deletingAccountId === acc.id}
                  >
                    {deletingAccountId !== acc.id && <Trash2 className="h-4 w-4 text-destructive" />}
                  </Button>
                </div>
              ))
            )}

            <div className="border-t border-border pt-3 space-y-2">
              <Label>{t("addAccount")}</Label>
              <div className="flex gap-2">
                <Input
                  placeholder={t("addAccountPlaceholder")}
                  value={newAccountName}
                  onChange={(e) => setNewAccountName(e.target.value)}
                  className="flex-1"
                />
                <select
                  className="flex h-10 rounded-lg border border-input bg-background px-2 text-sm"
                  value={newAccountType}
                  onChange={(e) => setNewAccountType(Number(e.target.value))}
                >
                  {ACCOUNT_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.v} value={opt.v}>{opt.l}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <AmountInput
                  placeholder={t("startingBalance", { currency: currencyCode })}
                  value={newAccountBalance}
                  onChange={setNewAccountBalance}
                  className="flex-1"
                />
                <Button
                  variant="secondary"
                  className="gap-1.5 shrink-0"
                  onClick={handleCreateAccount}
                  disabled={!newAccountName.trim()}
                  loading={creatingAccount}
                >
                  <Plus className="h-4 w-4" />
                  {t("add")}
                </Button>
              </div>
              <SharedToggle checked={newAccountShared} onChange={setNewAccountShared} />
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

            <p className="text-sm font-medium mt-2">{t("language")}</p>
            <Select value={uiLocale} onValueChange={setUiLocale}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_UI_LOCALES.map((l) => (
                  <SelectItem key={l.code} value={l.code}>
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              onClick={saveCurrencyAndLocale}
              variant="secondary"
              className="w-full"
              loading={savingCurrency}
            >
              {t("saveCurrencyLanguage")}
            </Button>

            <p className="text-sm font-medium mt-2">{t("cloudSync")}</p>
            <p className="text-sm text-muted-foreground">
              {isSupabaseConfigured() && userId !== LOCAL_USER_ID
                ? t("cloudSyncConfigured")
                : t("cloudSyncOffline")}
            </p>
            {isSupabaseConfigured() && userId === LOCAL_USER_ID && (
              <Link href="/signup" className={buttonVariants({ className: "w-full" })}>
                {t("signUpToSync")}
              </Link>
            )}
            {isSupabaseConfigured() && userId !== LOCAL_USER_ID && (
              <Button
                onClick={handleSync}
                className="w-full"
                loading={syncing}
                disabled={syncBusy}
              >
                {syncing ? t("syncing") : t("syncNow")}
              </Button>
            )}
            {syncMsg && (
              <p className="text-xs text-muted-foreground">{syncMsg}</p>
            )}
            {isSupabaseConfigured() && userId !== LOCAL_USER_ID && (
              <>
                <p className="text-sm font-medium mt-2">{t("duplicates")}</p>
                <p className="text-sm text-muted-foreground">
                  {t("duplicatesDescription")}
                </p>
                <Button
                  onClick={handleFixDuplicates}
                  variant="outline"
                  className="w-full"
                  loading={fixingDuplicates}
                  disabled={syncBusy}
                >
                  {t("fixDuplicates")}
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <GroupSettingsCard />

        <Card>
          <CardContent className="pt-4 space-y-3">
            <p className="text-sm font-medium">{t("diagnostics")}</p>
            <p className="text-sm text-muted-foreground">
              {t("diagnosticsDescription")}
            </p>
            <Button onClick={handleExportData} variant="outline" className="w-full" loading={exportingData}>
              {t("exportData")}
            </Button>
            {isSupabaseConfigured() && (
              <Button
                onClick={handleForceResync}
                variant="outline"
                className="w-full"
                loading={forceResyncing}
                disabled={syncBusy}
              >
                {t("forceResync")}
              </Button>
            )}
            <div className="pt-2 border-t">
              <p className="text-sm font-medium mt-2">{t("repairDatabase")}</p>
              <p className="text-sm text-muted-foreground mb-3">
                {t("repairDatabaseDescription")}
              </p>
              <Button
                variant="outline"
                className="w-full"
                onClick={handleRepairDatabase}
                loading={repairing}
              >
                {t("repairDatabase")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {isSupabaseConfigured() && (
          <Card>
            <CardContent className="pt-4 space-y-3">
              <p className="text-sm font-medium">{t("manageAccount")}</p>
              <p className="text-sm text-muted-foreground">
                {email ?? t("notSignedIn")}
              </p>
              <Button
                variant="outline"
                className="w-full"
                onClick={handleChangePassword}
                disabled={!email}
                loading={resettingPassword}
              >
                {t("changePassword")}
              </Button>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="pt-4 flex items-center justify-between">
            <span className="font-medium">{t("theme")}</span>
            <div className="inline-flex rounded-xl bg-muted p-0.5" role="group" aria-label={t("theme")}>
              {(["system", "light", "dark"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={theme === m}
                  onClick={() => setTheme(m)}
                  className={cn(
                    "min-h-9 rounded-[10px] px-3 text-sm font-medium",
                    theme === m ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
                  )}
                >
                  {t(m === "system" ? "themeSystem" : m === "light" ? "themeLight" : "themeDark")}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Button variant="destructive" className="w-full" onClick={handleLogout} loading={loggingOut}>
          {t("logout")}
        </Button>
      </div>
    </AppShell>
  );
}
