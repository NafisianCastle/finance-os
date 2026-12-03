"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { addTransaction, deleteTransaction } from "@/application/transactions";
import { categoryForTitle, lastUsedAccountId, recentExpenseCategories } from "@/application/merchant-memory";
import { Sheet } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { AmountInput } from "@/components/ui/amount-input";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { SharedToggle } from "@/components/shared-toggle";
import { useCategoryName } from "@/hooks/use-category-name";
import { useCurrencyFormatter } from "@/hooks/use-currency-formatter";
import { getDb } from "@/infrastructure/db/dexie/database";
import { listCustomCategories } from "@/application/categories";
import { effectiveTemplates, parseSms } from "@/application/sms-import";
import { scoped } from "@/infrastructure/db/dexie/helpers";
import type { Account, Category } from "@/infrastructure/db/dexie/schema";
import { SYSTEM_CATEGORIES, EXPENSE_CATEGORY_IDS, TX_TYPES } from "@/lib/constants";
import { CategoryGlyph } from "@/lib/category-icons";
import { localYmd } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import { useUiStore } from "@/store/ui-store";

type Kind = "expense" | "income" | "transfer";
const KIND_TX: Record<Kind, number> = {
  expense: TX_TYPES.EXPENSE,
  income: TX_TYPES.INCOME,
  transfer: TX_TYPES.TRANSFER,
};
const ICON_OF = new Map<string, string>(SYSTEM_CATEGORIES.map((c) => [c.id, c.icon]));

const isoDay = (offset: number) => localYmd(offset);

function Chip({
  active,
  onClick,
  children,
  className,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-sm font-medium transition-colors",
        active ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-muted-foreground",
        className,
      )}
    >
      {children}
    </button>
  );
}

/**
 * Amount-first quick add. Opened from the center "+" button, the command
 * palette or a deep link; state lives in the ui store. Account and date have
 * defaults, so a typical expense is: amount, category chip, Save.
 */
export function QuickAddSheet() {
  const t = useTranslations("QuickAdd");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const { toast } = useToast();
  const categoryName = useCategoryName();
  const { format, toMinor } = useCurrencyFormatter();
  const userId = useAppStore((s) => s.userId);
  const groupId = useAppStore((s) => s.groupId);
  const open = useUiStore((s) => s.quickAddOpen);
  const preset = useUiStore((s) => s.quickAddPreset);
  const closeQuickAdd = useUiStore((s) => s.closeQuickAdd);
  const bumpData = useUiStore((s) => s.bumpData);

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [customs, setCustoms] = useState<Category[]>([]);
  const [recentCats, setRecentCats] = useState<string[]>([...EXPENSE_CATEGORY_IDS]);
  const [kind, setKind] = useState<Kind>("expense");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState<string>("food");
  const [accountId, setAccountId] = useState("");
  const [toAccountId, setToAccountId] = useState("");
  const [dayOffset, setDayOffset] = useState<number | null>(0);
  const [customDate, setCustomDate] = useState("");
  const [title, setTitle] = useState("");
  const [impulse, setImpulse] = useState(false);
  const [shared, setShared] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [rememberedFrom, setRememberedFrom] = useState<string | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [saving, setSaving] = useState(false);
  const [smsOpen, setSmsOpen] = useState(false);
  const [smsText, setSmsText] = useState("");
  const [smsMsg, setSmsMsg] = useState<string | null>(null);
  const smsTemplates = useAppStore((s) => s.smsTemplates);

  // Deep link (PWA shortcut / widgets): /dashboard?add=1&type=expense&amount=450&category=food
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (!q.get("add")) return;
    const type = q.get("type");
    useUiStore.getState().openQuickAdd({
      type: type === "income" || type === "transfer" ? type : "expense",
      amount: q.get("amount") ?? undefined,
      categoryId: q.get("category") ?? undefined,
      accountId: q.get("account") ?? undefined,
      note: q.get("note") ?? undefined,
    });
    const url = new URL(window.location.href);
    ["add", "type", "amount", "category", "account", "note"].forEach((k) => url.searchParams.delete(k));
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }, []);

  // Reset and load defaults every time the sheet opens.
  useEffect(() => {
    if (!open || !userId) return;
    let cancelled = false;
    (async () => {
      const [accs, cats, last, custom] = await Promise.all([
        scoped(getDb().accounts, userId, groupId).toArray(),
        recentExpenseCategories(userId, groupId),
        lastUsedAccountId(userId, groupId),
        listCustomCategories(userId),
      ]);
      if (cancelled) return;
      const sorted = accs.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      const kindInit: Kind = preset?.type ?? "expense";
      const source =
        (preset?.accountId && sorted.find((a) => a.id === preset.accountId)?.id) ||
        (last && sorted.find((a) => a.id === last)?.id) ||
        sorted[0]?.id ||
        "";
      setAccounts(sorted);
      setCustoms(custom);
      setRecentCats(cats);
      setKind(kindInit);
      setAmount(preset?.amount ?? "");
      setCategoryId(preset?.categoryId ?? cats[0] ?? "food");
      setAccountId(source);
      setToAccountId(sorted.find((a) => a.id !== source)?.id ?? "");
      setDayOffset(0);
      setCustomDate("");
      setTitle(preset?.note ?? "");
      setImpulse(!!preset?.tags?.includes("impulse"));
      setShared(!!groupId);
      setShowAll(false);
      setRememberedFrom(null);
      setConfirmDiscard(false);
      setSmsOpen(false);
      setSmsText("");
      setSmsMsg(null);
    })();
    return () => {
      cancelled = true;
    };
  }, [open, userId, groupId, preset]);

  const amountNum = Number(amount) || 0;
  const date = dayOffset === null ? customDate || isoDay(0) : isoDay(dayOffset);

  const requestClose = useCallback(() => {
    if (amountNum > 0 && !confirmDiscard) {
      setConfirmDiscard(true);
      return false;
    }
    closeQuickAdd();
    return true;
  }, [amountNum, confirmDiscard, closeQuickAdd]);

  async function onTitleChange(value: string) {
    setTitle(value);
    if (!userId || kind !== "expense") return;
    const cat = await categoryForTitle(userId, groupId, value);
    if (cat && cat !== categoryId) {
      setCategoryId(cat);
      if (!recentCats.slice(0, 6).includes(cat)) setShowAll(true);
      setRememberedFrom(value);
    }
  }

  async function save(another: boolean) {
    if (!userId || saving || amountNum <= 0 || !accountId) return;
    if (kind === "transfer" && (!toAccountId || toAccountId === accountId)) return;
    setSaving(true);
    try {
      const trimmed = title.trim();
      const tx = await addTransaction(
        userId,
        {
          type: KIND_TX[kind],
          amountPoisha: toMinor(amountNum),
          accountId,
          toAccountId: kind === "transfer" ? toAccountId : null,
          categoryId: kind === "income" ? "income" : kind === "transfer" ? "other" : categoryId,
          date,
          merchant: kind === "expense" && trimmed ? trimmed : undefined,
          note: kind !== "expense" && trimmed ? trimmed : undefined,
          tags: kind === "expense" && impulse ? ["impulse"] : undefined,
        },
        shared ? groupId : null,
      );
      bumpData();
      toast(t("saved", { amount: format(toMinor(amountNum)) }), "success", {
        duration: 6000,
        action: {
          label: tCommon("undo"),
          onClick: async () => {
            await deleteTransaction(userId, tx.id, groupId);
            bumpData();
          },
        },
      });
      if (another) {
        setAmount("");
        setTitle("");
        setImpulse(false);
        setRememberedFrom(null);
      } else {
        setAmount("");
        closeQuickAdd();
      }
    } finally {
      setSaving(false);
    }
  }

  /** Fills the form from a pasted SMS. Nothing is saved until the user taps Save. */
  function fillFromSms() {
    const r = parseSms(smsText, effectiveTemplates(smsTemplates));
    if (!r) {
      setSmsMsg(t("smsNoMatch"));
      return;
    }
    setKind(r.type);
    setAmount(String(r.amount));
    setTitle(r.counterparty ?? r.provider);
    const acct = accounts.find((a) => r.provider !== "SMS" && a.name.toLowerCase().includes(r.provider.toLowerCase()));
    if (acct) setAccountId(acct.id);
    setSmsMsg(t("smsFilled", { provider: r.provider }));
    setSmsOpen(false);
    setSmsText("");
  }

  function moreDetails() {
    const q = new URLSearchParams({ type: kind });
    if (amount) q.set("amount", amount);
    if (kind === "expense") q.set("category", categoryId);
    if (accountId) q.set("account", accountId);
    if (title.trim()) q.set(kind === "expense" ? "merchant" : "note", title.trim());
    setAmount("");
    closeQuickAdd();
    router.push(`/transactions/new?${q.toString()}`);
  }

  const customIds = customs.map((c) => c.id);
  const cats: string[] = showAll ? [...EXPENSE_CATEGORY_IDS, ...customIds] : recentCats.slice(0, 6);
  const iconOf = (id: string) => ICON_OF.get(id) ?? customs.find((c) => c.id === id)?.iconKey;
  const accountChips = (selected: string, onPick: (id: string) => void) =>
    accounts.map((a) => (
      <Chip key={a.id} active={selected === a.id} onClick={() => onPick(a.id)}>
        {a.name}
      </Chip>
    ));

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => !o && closeQuickAdd()}
      onBeforeClose={requestClose}
      title={t("title")}
    >
      <div className="space-y-4 pb-2">
        <div className="grid grid-cols-3 rounded-xl bg-muted p-1" role="group" aria-label={t("typeLabel")}>
          {(["expense", "income", "transfer"] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={cn(
                "min-h-10 rounded-lg text-sm font-semibold",
                kind === k ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
              )}
            >
              {t(k)}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="qa-amount" className="sr-only">
            {t("amount")}
          </label>
          <div className="flex items-center justify-center gap-2">
            <span className="text-3xl font-bold text-muted-foreground" aria-hidden>
              ৳
            </span>
            <AmountInput
              id="qa-amount"
              autoFocus
              value={amount}
              onChange={setAmount}
              placeholder="0"
              className="h-14 max-w-56 border-0 bg-transparent text-center text-4xl font-bold shadow-none focus-visible:ring-0"
            />
          </div>
        </div>

        {kind === "expense" && (
          <section aria-label={t("category")}>
            <p className="mb-1.5 text-xs font-semibold text-muted-foreground">{t("category")}</p>
            <div className="flex flex-wrap gap-2">
              {cats.map((id) => {
                return (
                  <Chip key={id} active={categoryId === id} onClick={() => setCategoryId(id)}>
                    <CategoryGlyph iconKey={iconOf(id)} className="h-4 w-4" />
                    {categoryName(id)}
                  </Chip>
                );
              })}
              {!showAll && (
                <Chip onClick={() => setShowAll(true)}>{t("allCategories")}</Chip>
              )}
            </div>
            {rememberedFrom && (
              <p className="mt-1.5 text-xs text-muted-foreground" aria-live="polite">
                {t("remembered", { category: categoryName(categoryId) })}
              </p>
            )}
          </section>
        )}

        <section aria-label={t("account")}>
          <p className="mb-1.5 text-xs font-semibold text-muted-foreground">
            {kind === "transfer" ? t("from") : t("account")}
          </p>
          <div className="flex flex-wrap gap-2">{accountChips(accountId, setAccountId)}</div>
        </section>

        {kind === "transfer" && (
          <section aria-label={t("to")}>
            <p className="mb-1.5 text-xs font-semibold text-muted-foreground">{t("to")}</p>
            <div className="flex flex-wrap gap-2">
              {accounts
                .filter((a) => a.id !== accountId)
                .map((a) => (
                  <Chip key={a.id} active={toAccountId === a.id} onClick={() => setToAccountId(a.id)}>
                    {a.name}
                  </Chip>
                ))}
            </div>
          </section>
        )}

        <section aria-label={t("date")}>
          <p className="mb-1.5 text-xs font-semibold text-muted-foreground">{t("date")}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Chip active={dayOffset === 0} onClick={() => setDayOffset(0)}>
              {t("today")}
            </Chip>
            <Chip active={dayOffset === 1} onClick={() => setDayOffset(1)}>
              {t("yesterday")}
            </Chip>
            <Input
              type="date"
              aria-label={t("pickDate")}
              max={isoDay(0)}
              value={dayOffset === null ? customDate : ""}
              onChange={(e) => {
                setCustomDate(e.target.value);
                setDayOffset(e.target.value ? null : 0);
              }}
              className="h-10 w-auto"
            />
          </div>
        </section>

        <div>
          <label htmlFor="qa-title" className="mb-1.5 block text-xs font-semibold text-muted-foreground">
            {t("titleLabel")}
          </label>
          <Input
            id="qa-title"
            value={title}
            onChange={(e) => void onTitleChange(e.target.value)}
            placeholder={t("titlePlaceholder")}
            autoComplete="off"
          />
        </div>

        {kind === "expense" && (
          <label className="flex min-h-11 items-center justify-between gap-3 text-sm font-medium">
            <span>
              {t("impulse")}
              <span className="block text-xs font-normal text-muted-foreground">{t("impulseHint")}</span>
            </span>
            <Switch checked={impulse} onCheckedChange={setImpulse} aria-label={t("impulse")} />
          </label>
        )}

        <SharedToggle checked={shared} onChange={setShared} />

        {smsMsg && !smsOpen && (
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {smsMsg}
          </p>
        )}
        {smsOpen ? (
          <div className="space-y-2 rounded-xl bg-muted p-3">
            <label htmlFor="qa-sms" className="text-xs font-semibold text-muted-foreground">
              {t("smsLabel")}
            </label>
            <textarea
              id="qa-sms"
              value={smsText}
              onChange={(e) => setSmsText(e.target.value)}
              rows={3}
              placeholder={t("smsPlaceholder")}
              className="w-full rounded-lg border border-input bg-background p-2 text-base"
            />
            {smsMsg && <p className="text-xs text-destructive">{smsMsg}</p>}
            <div className="flex gap-2">
              <Button size="sm" onClick={fillFromSms} disabled={!smsText.trim()}>
                {t("smsFill")}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSmsOpen(false)}>
                {t("smsCancel")}
              </Button>
            </div>
          </div>
        ) : (
          <button type="button" className="min-h-10 text-sm font-medium text-primary" onClick={() => { setSmsMsg(null); setSmsOpen(true); }}>
            {t("smsPaste")}
          </button>
        )}

        {confirmDiscard && (
          <div role="alert" className="flex flex-wrap items-center gap-2 rounded-xl bg-muted p-3 text-sm">
            <span className="flex-1 font-semibold">{t("discardQuestion")}</span>
            <Button size="sm" variant="outline" onClick={() => setConfirmDiscard(false)}>
              {t("keepEditing")}
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => {
                setAmount("");
                closeQuickAdd();
              }}
            >
              {t("discard")}
            </Button>
          </div>
        )}

        <div className="space-y-1">
          <Button
            className="w-full"
            size="lg"
            disabled={amountNum <= 0 || !accountId || (kind === "transfer" && !toAccountId)}
            loading={saving}
            onClick={() => void save(false)}
          >
            {t("save")}
          </Button>
          <div className="flex justify-between">
            <Button
              variant="ghost"
              size="sm"
              disabled={amountNum <= 0 || !accountId}
              onClick={() => void save(true)}
            >
              {t("saveAnother")}
            </Button>
            <Button variant="ghost" size="sm" onClick={moreDetails}>
              {t("moreDetails")}
            </Button>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

