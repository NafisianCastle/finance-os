"use client";

import { seedUserData } from "@/application/seed";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AmountInput } from "@/components/ui/amount-input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEFAULT_CURRENCY, SUPPORTED_CURRENCIES, SUPPORTED_UI_LOCALES } from "@/lib/constants";
import { isSupabaseConfigured } from "@/infrastructure/supabase/client";
import { consumePostAuthPath } from "@/lib/pending-join";
import { LOCAL_USER_ID, useAppStore } from "@/store/app-store";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { setLocaleCookie } from "@/lib/locale-cookie";
import { cn } from "@/lib/utils";

export default function OnboardingPage() {
  const t = useTranslations("Onboarding");
  const tAuth = useTranslations("Auth");
  const currentLocale = useLocale();
  const router = useRouter();
  const setUserId = useAppStore((s) => s.setUserId);
  const userId = useAppStore((s) => s.userId);
  const [income, setIncome] = useState("");
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY);
  const [uiLocale, setUiLocale] = useState(currentLocale);
  const [loading, setLoading] = useState(false);
  const [picks, setPicks] = useState<Record<string, string | undefined>>({ cash: "" });
  const [showCurrency, setShowCurrency] = useState(false);

  const PRESETS = [
    { id: "cash", label: t("accountCash"), name: t("accountCash"), type: 1 },
    { id: "bkash", label: "bKash", name: "bKash", type: 3 },
    { id: "nagad", label: "Nagad", name: "Nagad", type: 3 },
    { id: "rocket", label: "Rocket", name: "Rocket", type: 3 },
    { id: "bank", label: t("accountBank"), name: t("accountBank"), type: 2 },
  ];

  function toggleAccount(id: string) {
    setPicks((p) => {
      const next = { ...p };
      if (next[id] === undefined) next[id] = "";
      else delete next[id];
      return next;
    });
  }

  function changeLocale(l: string) {
    setUiLocale(l);
    setLocaleCookie(l);
    router.refresh();
  }

  async function handleStart() {
    setLoading(true);
    try {
      const currentUserId = userId ?? LOCAL_USER_ID;
      setUserId(currentUserId);
      const chosen = PRESETS.filter((p) => picks[p.id] !== undefined).map((p) => ({
        name: p.name,
        type: p.type,
        balance: Number(picks[p.id]) || 0,
      }));
      await seedUserData(
        currentUserId,
        parseFloat(income) || 0,
        currency,
        uiLocale,
        chosen.length ? chosen : [{ name: PRESETS[0].name, type: 1 }],
      );
      document.cookie = `NEXT_LOCALE=${uiLocale}; path=/; max-age=31536000`;
      router.push(consumePostAuthPath());
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{t("welcome")}</CardTitle>
          <p className="text-sm text-muted-foreground">{t("intro")}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{t("language")}</Label>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1" role="group" aria-label={t("language")}>
              {SUPPORTED_UI_LOCALES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  aria-pressed={uiLocale === l.code}
                  onClick={() => changeLocale(l.code)}
                  className={cn(
                    "min-h-11 rounded-lg text-sm font-semibold",
                    uiLocale === l.code ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
                  )}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label>{t("whereMoney")}</Label>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={picks[p.id] !== undefined}
                  onClick={() => toggleAccount(p.id)}
                  className={cn(
                    "min-h-10 rounded-xl border px-3 text-sm font-medium",
                    picks[p.id] !== undefined ? "border-primary bg-primary/10" : "border-border bg-card text-muted-foreground",
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
            {PRESETS.filter((p) => picks[p.id] !== undefined).map((p) => (
              <div key={p.id} className="flex items-center gap-2">
                <Label htmlFor={`bal-${p.id}`} className="w-24 shrink-0 text-sm">
                  {p.label}
                </Label>
                <AmountInput
                  id={`bal-${p.id}`}
                  value={picks[p.id] ?? ""}
                  onChange={(v) => setPicks((prev) => ({ ...prev, [p.id]: v }))}
                  placeholder={t("balancePlaceholder")}
                />
              </div>
            ))}
            <p className="text-xs text-muted-foreground">{t("whereMoneyHint")}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              {t("currency")}: <span className="font-medium text-foreground">{currency}</span>{" "}
              <button
                type="button"
                className="text-primary underline"
                onClick={() => setShowCurrency((v) => !v)}
                aria-expanded={showCurrency}
              >
                {t("change")}
              </button>
            </p>
            {showCurrency && (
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
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="income">{t("monthlyIncome", { currency })}</Label>
            <AmountInput
              id="income"
              value={income}
              onChange={setIncome}
              placeholder={t("incomePlaceholder")}
            />
            <p className="text-xs text-muted-foreground">{t("incomeHint")}</p>
          </div>
          <Button
            className="w-full"
            size="lg"
            onClick={handleStart}
            loading={loading}
          >
            {loading ? t("settingUp") : t("getStarted")}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            {t("worksOffline")}
          </p>
          {(!userId || userId === LOCAL_USER_ID) && isSupabaseConfigured() && (
            <p className="text-center text-sm text-muted-foreground">
              {tAuth("alreadyHaveAccount")}{" "}
              <Link href="/login" className="text-primary underline">
                {tAuth("login")}
              </Link>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
