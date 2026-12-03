"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { TransactionDetailPane } from "@/components/transactions/transaction-detail-pane";
import { useMediaQuery } from "@/hooks/use-media-query";
import { MonthCalendar } from "@/components/transactions/month-calendar";
import { TransactionRow } from "@/components/transactions/transaction-row";
import { useUiStore } from "@/store/ui-store";
import { usePendingTxIds } from "@/hooks/use-pending-tx-ids";
import { localeWithDigits, normalizeAmountText } from "@/lib/digits";
import { localYmd } from "@/lib/dates";
import { LOCAL_USER_ID, useAppStore } from "@/store/app-store";
import { getDb } from "@/infrastructure/db/dexie/database";
import { scoped } from "@/infrastructure/db/dexie/helpers";
import type { Transaction } from "@/infrastructure/db/dexie/schema";
import { isSupabaseConfigured } from "@/infrastructure/supabase/client";
import { pullHistoricalTransactions } from "@/infrastructure/sync/sync-queue";
import { useCurrencyFormatter } from "@/hooks/use-currency-formatter";
import { useCategoryName } from "@/hooks/use-category-name";
import { TX_TYPES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Plus, Receipt, Search } from "lucide-react";

const PAGE_SIZE = 50;

export default function TransactionsPage() {
  const t = useTranslations("Transactions");
  const locale = useLocale();
  const { toast } = useToast();
  const { format, digits } = useCurrencyFormatter();
  const categoryName = useCategoryName();
  const userId = useAppStore((s) => s.userId);
  const groupId = useAppStore((s) => s.groupId);
  const [txs, setTxs] = useState<Transaction[] | null>(null);
  const [accountNames, setAccountNames] = useState<Map<string, string>>(new Map());
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loadingOlder, setLoadingOlder] = useState(false);
  // History cursor, tagged with the user/group scope it was fetched for so a
  // group switch starts over from the sync window. `before` is the exclusive
  // upper bound for the next pull; undefined = the sync window cutoff.
  const scopeKey = `${userId ?? ""}|${groupId ?? ""}`;
  const [history, setHistory] = useState<{ scope: string; before?: string; exhausted: boolean }>({
    scope: "",
    exhausted: false,
  });
  const historyBefore = history.scope === scopeKey ? history.before : undefined;
  const historyExhausted = history.scope === scopeKey && history.exhausted;

  const cloudEnabled = !!userId && userId !== LOCAL_USER_ID && isSupabaseConfigured();

  const pendingIds = usePendingTxIds();
  const dataVersion = useUiStore((s) => s.dataVersion);
  const openQuickAdd = useUiStore((s) => s.openQuickAdd);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | number>("all");
  const [accountFilter, setAccountFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("all");
  const wide = useMediaQuery("(min-width: 1024px)");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<"list" | "calendar">("list");
  const [calMonth, setCalMonth] = useState(() => localYmd(0).slice(0, 7));
  const [dayFilter, setDayFilter] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId) return;
    const db = getDb();
    const [list, accounts] = await Promise.all([
      scoped(db.transactions, userId, groupId).toArray(),
      scoped(db.accounts, userId, groupId).toArray(),
    ]);
    setTxs(list.sort((a, b) => (a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date))));
    setAccountNames(new Map(accounts.map((a) => [a.id, a.name])));
  }, [userId, groupId]);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [load, dataVersion]);

  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(localeWithDigits(locale, digits), { year: "numeric", month: "short", day: "numeric" }),
    [locale, digits]
  );
  const formatDate = (ymd: string) => {
    const d = new Date(`${ymd.slice(0, 10)}T00:00:00`);
    return Number.isNaN(d.getTime()) ? ymd : dateFormatter.format(d);
  };

  const accountList = useMemo(() => [...accountNames.entries()], [accountNames]);
  const months = useMemo(
    () => [...new Set((txs ?? []).map((tx) => tx.date.slice(0, 7)))].sort().reverse(),
    [txs],
  );
  const categories = useMemo(
    () => [...new Set((txs ?? []).map((tx) => tx.categoryId))].sort(),
    [txs],
  );
  const selectedTx = (txs ?? []).find((x) => x.id === selectedId) ?? null;
  const spentByDay = useMemo(() => {
    const m = new Map<string, number>();
    for (const tx of txs ?? []) {
      if (tx.type === TX_TYPES.EXPENSE && tx.date.startsWith(calMonth)) m.set(tx.date, (m.get(tx.date) ?? 0) + tx.amountPoisha);
    }
    return m;
  }, [txs, calMonth]);
  const filtering =
    dayFilter !== null || query.trim() !== "" || typeFilter !== "all" || accountFilter !== "all" || categoryFilter !== "all" || monthFilter !== "all";
  const filtered = useMemo(() => {
    if (!txs) return null;
    const q = query.trim().toLowerCase();
    const qn = normalizeAmountText(query);
    return txs.filter((tx) => {
      if (typeFilter !== "all" && tx.type !== typeFilter) return false;
      if (accountFilter !== "all" && tx.accountId !== accountFilter && tx.toAccountId !== accountFilter) return false;
      if (categoryFilter !== "all" && tx.categoryId !== categoryFilter) return false;
      if (monthFilter !== "all" && !tx.date.startsWith(monthFilter)) return false;
      if (dayFilter && tx.date !== dayFilter) return false;
      if (!q) return true;
      const hay = `${tx.merchant ?? ""} ${tx.note ?? ""} ${categoryName(tx.categoryId)} ${tx.categoryId}`.toLowerCase();
      return hay.includes(q) || (qn !== "" && String(tx.amountPoisha / 100).includes(qn));
    });
  }, [txs, query, typeFilter, accountFilter, categoryFilter, monthFilter, dayFilter, categoryName]);

  const hasMoreLocal = filtered !== null && visibleCount < filtered.length;
  const showLoadOlder = txs !== null && (hasMoreLocal || (cloudEnabled && !historyExhausted));

  async function handleLoadOlder() {
    if (hasMoreLocal) {
      setVisibleCount((c) => c + PAGE_SIZE);
      return;
    }
    if (!userId) return;
    setLoadingOlder(true);
    try {
      const res = await pullHistoricalTransactions(userId, groupId, historyBefore);
      if (res.error) {
        toast(t("loadOlderFailed"), "error");
        return;
      }
      if (!res.oldestDate) {
        setHistory({ scope: scopeKey, before: historyBefore, exhausted: true });
        toast(t("noOlderTransactions"), "info");
        return;
      }
      setHistory({ scope: scopeKey, before: res.oldestDate, exhausted: false });
      await load();
      setVisibleCount((c) => c + Math.max(res.count, PAGE_SIZE));
    } catch {
      toast(t("loadOlderFailed"), "error");
    } finally {
      setLoadingOlder(false);
    }
  }

  const shown = filtered ? filtered.slice(0, visibleCount) : null;
  const groups = useMemo(() => {
    const out: { date: string; items: Transaction[]; spent: number }[] = [];
    for (const tx of shown ?? []) {
      const last = out[out.length - 1];
      if (last && last.date === tx.date) last.items.push(tx);
      else out.push({ date: tx.date, items: [tx], spent: 0 });
    }
    for (const g of out) g.spent = g.items.filter((x) => x.type === TX_TYPES.EXPENSE).reduce((n, x) => n + x.amountPoisha, 0);
    return out;
  }, [shown]);

  const [todayYmd] = useState(() => localYmd(0));
  const [yesterdayYmd] = useState(() => localYmd(1));
  const dayLabel = (ymd: string) => (ymd === todayYmd ? t("today") : ymd === yesterdayYmd ? t("yesterday") : formatDate(ymd));
  const typeChips: { id: "all" | number; label: string }[] = [
    { id: "all", label: t("filterAll") },
    { id: TX_TYPES.EXPENSE, label: t("expense") },
    { id: TX_TYPES.INCOME, label: t("income") },
    { id: TX_TYPES.TRANSFER, label: t("transfer") },
  ];
  const selectCls =
    "h-10 min-w-0 flex-1 rounded-lg border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  const numeric = /^\d+(\.\d{1,2})?$/.test(normalizeAmountText(query)) && normalizeAmountText(query) !== "";

  return (
    <AppShell title={t("title")}>
      <div className="space-y-3">
        {txs !== null && txs.length > 0 && (
          <>
            <label className="flex min-h-11 items-center gap-2 rounded-xl border border-input bg-background px-3">
              <Search className="h-4 w-4 text-muted-foreground" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("searchPlaceholder")}
                aria-label={t("searchPlaceholder")}
                className="h-10 min-w-0 flex-1 bg-transparent text-base outline-none"
              />
            </label>
            <div className="grid grid-cols-2 rounded-xl bg-muted p-1" role="group" aria-label={t("view")}>
              {(["list", "calendar"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={cn("min-h-10 rounded-lg text-sm font-semibold", view === v ? "bg-card text-foreground shadow-sm" : "text-muted-foreground")}
                >
                  {t(v === "list" ? "viewList" : "viewCalendar")}
                </button>
              ))}
            </div>
            {view === "calendar" && (
              <MonthCalendar ym={calMonth} onMonthChange={(m) => { setCalMonth(m); setDayFilter(null); }} spentByDay={spentByDay} selected={dayFilter} onSelect={setDayFilter} />
            )}
            <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label={t("filters")}>
              {typeChips.map((c) => (
                <button
                  key={String(c.id)}
                  type="button"
                  aria-pressed={typeFilter === c.id}
                  onClick={() => setTypeFilter(c.id)}
                  className={cn(
                    "min-h-9 shrink-0 rounded-full border px-3 text-sm font-medium",
                    typeFilter === c.id ? "border-foreground bg-foreground text-background" : "border-border bg-card",
                  )}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <select className={selectCls} value={accountFilter} onChange={(e) => setAccountFilter(e.target.value)} aria-label={t("accountFilter")}>
                <option value="all">{t("allAccounts")}</option>
                {accountList.map(([id, name]) => (
                  <option key={id} value={id}>{name}</option>
                ))}
              </select>
              <select className={selectCls} value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label={t("categoryFilter")}>
                <option value="all">{t("allCategories")}</option>
                {categories.map((id) => (
                  <option key={id} value={id}>{categoryName(id)}</option>
                ))}
              </select>
              <select className={selectCls} value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} aria-label={t("monthFilter")}>
                <option value="all">{t("allMonths")}</option>
                {months.map((m) => (
                  <option key={m} value={m}>{formatDate(`${m}-01`).replace(/\s?\d{1,2}[\s,]/, " ")}</option>
                ))}
              </select>
            </div>
          </>
        )}
        {txs === null ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : txs.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title={t("emptyTitle")}
            description={t("emptyDescription")}
            action={
              <Button onClick={() => openQuickAdd()}>
                <Plus className="h-4 w-4" />
                {t("addFirst")}
              </Button>
            }
          />
        ) : filtered && filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title={t("noMatchTitle", { query })}
            description={t("noMatchDescription")}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                {numeric && (
                  <Button onClick={() => openQuickAdd({ amount: normalizeAmountText(query) })}>
                    {t("addAsExpense", { amount: normalizeAmountText(query) })}
                  </Button>
                )}
                {filtering && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setQuery("");
                      setTypeFilter("all");
                      setAccountFilter("all");
                      setCategoryFilter("all");
                      setMonthFilter("all");
                      setDayFilter(null);
                    }}
                  >
                    {t("clearFilters")}
                  </Button>
                )}
              </div>
            }
          />
        ) : (
          <div className="lg:grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start lg:gap-4">
            <div className="space-y-3">
              {groups.map((g) => (
            <section key={g.date} aria-label={dayLabel(g.date)}>
              <div className="flex items-baseline justify-between px-1 pb-1.5 pt-2 text-xs font-semibold text-muted-foreground">
                <span>{dayLabel(g.date)}</span>
                {g.spent > 0 && <span>−{format(g.spent)}</span>}
              </div>
              <Card className="px-3.5 py-1">
                {g.items.map((tx) => (
                  <TransactionRow
                    key={tx.id}
                    tx={tx}
                    accountNames={accountNames}
                    pending={pendingIds.has(tx.id)}
                    onSelect={wide ? () => setSelectedId(tx.id) : undefined}
                    selected={wide && selectedId === tx.id}
                  />
                ))}
              </Card>
            </section>
              ))}
            </div>
            <aside className="hidden lg:sticky lg:top-20 lg:block" aria-label={t("details")}>
              <TransactionDetailPane tx={selectedTx} accountNames={accountNames} onDeleted={() => setSelectedId(null)} />
            </aside>
          </div>
        )}
        {showLoadOlder && (
          <Button
            variant="outline"
            className="w-full"
            loading={loadingOlder}
            onClick={handleLoadOlder}
          >
            {t("loadOlder")}
          </Button>
        )}
      </div>
    </AppShell>
  );
}
