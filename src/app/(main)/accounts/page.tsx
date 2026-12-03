"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Banknote, CreditCard, Landmark, Plus, Smartphone } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AmountInput } from "@/components/ui/amount-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/ui/empty-state";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { SharedToggle } from "@/components/shared-toggle";
import { createAccount, listAccounts, removeAccount, setAccountBalance } from "@/application/accounts";
import { getDashboardMetrics } from "@/application/analytics";
import { useCurrencyFormatter } from "@/hooks/use-currency-formatter";
import type { Account } from "@/infrastructure/db/dexie/schema";
import { ACCOUNT_TYPES, WALLET_PRESETS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import { useUiStore } from "@/store/ui-store";

function AccountGlyph({ type, className }: { type: number; className?: string }) {
  if (type === ACCOUNT_TYPES.BANK) return <Landmark className={className} />;
  if (type === ACCOUNT_TYPES.WALLET) return <Smartphone className={className} />;
  if (type === ACCOUNT_TYPES.CREDIT_CARD) return <CreditCard className={className} />;
  return <Banknote className={className} />;
}

export default function AccountsPage() {
  const t = useTranslations("Accounts");
  const tCommon = useTranslations("Common");
  const { toast } = useToast();
  const confirm = useConfirm();
  const { format, toMinor, toMajor } = useCurrencyFormatter();
  const userId = useAppStore((s) => s.userId);
  const groupId = useAppStore((s) => s.groupId);
  const bumpData = useUiStore((s) => s.bumpData);
  const dataVersion = useUiStore((s) => s.dataVersion);

  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [netWorth, setNetWorth] = useState(0);
  const [adjusting, setAdjusting] = useState<Account | null>(null);
  const [adjustValue, setAdjustValue] = useState("");
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<number>(ACCOUNT_TYPES.WALLET);
  const [newBalance, setNewBalance] = useState("");
  const [newShared, setNewShared] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    const [list, metrics] = await Promise.all([
      listAccounts(userId, groupId),
      getDashboardMetrics(userId, [], groupId),
    ]);
    setAccounts(list);
    setNetWorth(metrics.netWorth.netWorthPoisha);
  }, [userId, groupId]);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [load, dataVersion]);

  const typeOptions = [
    { v: ACCOUNT_TYPES.WALLET, l: t("typeWallet") },
    { v: ACCOUNT_TYPES.BANK, l: t("typeBank") },
    { v: ACCOUNT_TYPES.CASH, l: t("typeCash") },
    { v: ACCOUNT_TYPES.CREDIT_CARD, l: t("typeCreditCard") },
  ];

  async function saveAdjust() {
    if (!adjusting) return;
    const amount = Number(adjustValue);
    if (adjustValue === "" || Number.isNaN(amount) || amount < 0) {
      toast(t("invalidAmount"), "error");
      return;
    }
    setBusy(true);
    try {
      await setAccountBalance(adjusting.id, toMinor(amount));
      toast(t("balanceUpdated", { name: adjusting.name }), "success");
      setAdjusting(null);
      bumpData();
    } finally {
      setBusy(false);
    }
  }

  async function saveNew() {
    if (!userId || !newName.trim()) {
      toast(t("nameRequired"), "error");
      return;
    }
    const amount = newBalance === "" ? 0 : Number(newBalance);
    if (Number.isNaN(amount) || amount < 0) {
      toast(t("invalidAmount"), "error");
      return;
    }
    setBusy(true);
    try {
      const acc = await createAccount(
        userId,
        { name: newName, type: newType, balancePoisha: toMinor(amount) },
        newShared && groupId ? groupId : null,
      );
      toast(t("accountAdded", { name: acc.name }), "success");
      setAdding(false);
      setNewName("");
      setNewBalance("");
      bumpData();
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove(acc: Account) {
    const ok = await confirm({
      title: t("removeTitle", { name: acc.name }),
      description: t("removeDescription"),
      confirmLabel: t("remove"),
      variant: "destructive",
    });
    if (!ok) return;
    await removeAccount(acc.id);
    setAdjusting(null);
    toast(t("accountRemoved", { name: acc.name }), "success");
    bumpData();
  }

  const groups = [
    { key: "groupCash", list: (accounts ?? []).filter((a) => a.type === ACCOUNT_TYPES.CASH || a.type === ACCOUNT_TYPES.WALLET) },
    { key: "groupBank", list: (accounts ?? []).filter((a) => a.type === ACCOUNT_TYPES.BANK) },
    { key: "groupCredit", list: (accounts ?? []).filter((a) => a.type === ACCOUNT_TYPES.CREDIT_CARD) },
  ].filter((g) => g.list.length > 0);

  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-10 items-center rounded-xl border px-3 text-sm font-medium",
      active ? "border-primary bg-primary/10" : "border-border bg-card text-muted-foreground",
    );

  return (
    <AppShell title={t("title")}>
      <div className="space-y-4">
        <section className="rounded-2xl bg-primary p-5 text-primary-foreground">
          <p className="text-sm opacity-90">{t("netWorth")}</p>
          <p className="mt-1 text-4xl font-bold">{format(netWorth)}</p>
          <p className="mt-1 text-xs opacity-80">{t("netWorthHint")}</p>
        </section>

        {accounts === null ? (
          <Skeleton className="h-32 w-full" />
        ) : accounts.length === 0 ? (
          <EmptyState
            icon={Landmark}
            title={t("emptyTitle")}
            description={t("emptyDescription")}
            action={<Button onClick={() => setAdding(true)}>{t("addAccount")}</Button>}
          />
        ) : (
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {groups.map((g) => (
            <section key={g.key} aria-label={t(g.key as "groupCash")}>
              <h2 className="mb-1.5 px-1 text-xs font-semibold text-muted-foreground">{t(g.key as "groupCash")}</h2>
              <Card className="px-3.5 py-1">
                {g.list.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      setAdjusting(a);
                      setAdjustValue(String(toMajor(a.balancePoisha)));
                    }}
                    className="flex min-h-16 w-full items-center gap-3 border-t border-border py-2 text-left first:border-t-0"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <AccountGlyph type={a.type} className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{a.name}</span>
                      <span className="block text-xs text-muted-foreground">{t("tapToAdjust")}</span>
                    </span>
                    <span className="font-semibold">{format(a.balancePoisha)}</span>
                  </button>
                ))}
              </Card>
            </section>
            ))}
          </div>
        )}

        {accounts !== null && accounts.length > 0 && (
          <Button variant="outline" onClick={() => setAdding(true)}>
            <Plus className="h-4 w-4" />
            {t("addAccount")}
          </Button>
        )}
      </div>

      <Sheet
        open={!!adjusting}
        onOpenChange={(o) => !o && setAdjusting(null)}
        title={adjusting ? t("adjustTitle", { name: adjusting.name }) : ""}
        description={t("adjustDescription")}
      >
        <div className="space-y-3 pt-2">
          <Label htmlFor="acc-balance">{t("balance")}</Label>
          <AmountInput id="acc-balance" autoFocus value={adjustValue} onChange={setAdjustValue} />
          <Button className="w-full" loading={busy} onClick={() => void saveAdjust()}>
            {tCommon("save")}
          </Button>
          {adjusting && (
            <Button
              variant="ghost"
              className="w-full text-destructive"
              onClick={() => void handleRemove(adjusting)}
            >
              {t("remove")}
            </Button>
          )}
        </div>
      </Sheet>

      <Sheet open={adding} onOpenChange={setAdding} title={t("addAccount")}>
        <div className="space-y-3 pt-2">
          <div>
            <p className="mb-1.5 text-xs font-semibold text-muted-foreground">{t("presets")}</p>
            <div className="flex flex-wrap gap-2">
              {WALLET_PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={chip(newName === p)}
                  onClick={() => {
                    setNewName(p);
                    setNewType(ACCOUNT_TYPES.WALLET);
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label htmlFor="acc-name">{t("name")}</Label>
            <Input
              id="acc-name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t("namePlaceholder")}
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-muted-foreground">{t("type")}</p>
            <div className="flex flex-wrap gap-2">
              {typeOptions.map((o) => (
                <button
                  key={o.v}
                  type="button"
                  aria-pressed={newType === o.v}
                  className={chip(newType === o.v)}
                  onClick={() => setNewType(o.v)}
                >
                  {o.l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label htmlFor="acc-new-balance">{t("openingBalance")}</Label>
            <AmountInput id="acc-new-balance" value={newBalance} onChange={setNewBalance} placeholder="0" />
          </div>
          <SharedToggle checked={newShared} onChange={setNewShared} />
          <Button className="w-full" loading={busy} onClick={() => void saveNew()}>
            {t("addAccount")}
          </Button>
        </div>
      </Sheet>
    </AppShell>
  );
}
