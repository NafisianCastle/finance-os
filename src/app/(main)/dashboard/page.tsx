"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { useNotificationText } from "@/components/notification-center";
import { SharedChip } from "@/components/shared-toggle";
import { GetStartedCard } from "@/components/get-started-card";
import { TourCard } from "@/components/tour/tour-card";
import { HomeCustomizer } from "@/components/home-customizer";
import type { HomeBlockId } from "@/store/app-store";
import { TransactionRow } from "@/components/transactions/transaction-row";
import { computePace, daysLeftInMonth } from "@/domain/rules-engine/pace.rules";
import { getBudgetsForMonth } from "@/infrastructure/db/dexie/helpers";
import { useUiStore } from "@/store/ui-store";
import { usePendingTxIds } from "@/hooks/use-pending-tx-ids";
import { localYmd } from "@/lib/dates";
import { localeWithDigits } from "@/lib/digits";
import { cn, ymKey } from "@/lib/utils";
import { useCategoryName } from "@/hooks/use-category-name";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppStore } from "@/store/app-store";
import { useNotificationStore } from "@/store/notification-store";
import { getDashboardMetrics } from "@/application/analytics";
import { loadNotifications } from "@/application/notifications";
import { listPlannedPayments, markPlannedPaymentPaid } from "@/application/planned-payments";
import { getDb } from "@/infrastructure/db/dexie/database";
import { scoped } from "@/infrastructure/db/dexie/helpers";
import { useCurrencyFormatter } from "@/hooks/use-currency-formatter";
import { useToast } from "@/components/ui/toast";
import dynamic from "next/dynamic";
import { AlertTriangle, CalendarClock, ChevronRight, Plus, SlidersHorizontal } from "lucide-react";
import { ACCOUNT_TYPES, DEBT_STATUS, LOAN_STATUS, PLANNED_PAYMENT_DIRECTION, PLANNED_PAYMENT_STATUS } from "@/lib/constants";
import type { Account, Budget, PlannedPayment, Transaction } from "@/infrastructure/db/dexie/schema";

type UpcomingItem = {
  key: string;
  name: string;
  amountPoisha: number;
  due: string;
  isPay: boolean;
  groupId?: string | null;
  plan?: PlannedPayment;
  href?: string;
};

const IncomeExpenseTrendChart = dynamic(
  () => import("@/components/charts/dashboard-charts").then((m) => m.IncomeExpenseTrendChart),
  { ssr: false }
);
const SpendBreakdownChart = dynamic(
  () => import("@/components/charts/dashboard-charts").then((m) => m.SpendBreakdownChart),
  { ssr: false }
);

function maturityColor(score: number) {
  if (score >= 70) return "oklch(var(--success))";
  if (score >= 40) return "oklch(var(--warning))";
  return "oklch(var(--destructive))";
}

export default function DashboardPage() {
  const t = useTranslations("Dashboard");
  const locale = useLocale();
  const categoryName = useCategoryName();
  const { format, formatCompact, digits } = useCurrencyFormatter();
  const MATURITY_LABELS: Record<string, string> = {
    budget: t("maturityBudget"),
    savings: t("maturitySavings"),
    debt: t("maturityDebt"),
    smartBuy: t("maturitySmartBuy"),
    goals: t("maturityGoals"),
    impulse: t("maturityImpulse"),
  };
  const MATURITY_DESCRIPTIONS: Record<string, string> = {
    budget: t("maturityBudgetDesc"),
    savings: t("maturitySavingsDesc"),
    debt: t("maturityDebtDesc"),
    smartBuy: t("maturitySmartBuyDesc"),
    goals: t("maturityGoalsDesc"),
    impulse: t("maturityImpulseDesc"),
  };
  const userId = useAppStore((s) => s.userId);
  const groupId = useAppStore((s) => s.groupId);
  const setNotifications = useNotificationStore((s) => s.setNotifications);
  const pendingIds = usePendingTxIds();
  const dataVersion = useUiStore((s) => s.dataVersion);
  const openQuickAdd = useUiStore((s) => s.openQuickAdd);
  const { toast } = useToast();
  const [metrics, setMetrics] = useState<Awaited<ReturnType<typeof getDashboardMetrics>> | null>(null);
  const [plans, setPlans] = useState<PlannedPayment[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [recent, setRecent] = useState<Transaction[]>([]);
  const [debtItems, setDebtItems] = useState<UpcomingItem[]>([]);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [showCalc, setShowCalc] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const layout = useAppStore((st) => st.homeLayout);
  const [today] = useState(() => localYmd(0));
  const [now] = useState(() => new Date());

  const loadAll = useCallback(async () => {
    if (!userId) return;
    const db = getDb();
    const txs = await scoped(db.transactions, userId, groupId).toArray();
    const [m, notifs, allPlans, accs, buds, debts, loans] = await Promise.all([
      getDashboardMetrics(userId, txs, groupId),
      loadNotifications(userId, txs, groupId),
      listPlannedPayments(userId, groupId),
      scoped(db.accounts, userId, groupId).toArray(),
      getBudgetsForMonth(userId, ymKey(), groupId),
      scoped(db.debts, userId, groupId).and((d) => d.status === DEBT_STATUS.ACTIVE && !!d.dueDate).toArray(),
      scoped(db.loansGiven, userId, groupId).and((l) => l.status !== LOAN_STATUS.RECOVERED && !!l.dueDate).toArray(),
    ]);
    setMetrics(m);
    setNotifications(notifs);
    setPlans(allPlans.filter((p) => p.status === PLANNED_PAYMENT_STATUS.ACTIVE));
    setAccounts(accs);
    setBudgets(buds);
    setRecent(
      txs
        .sort((a, b) => (a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date)))
        .slice(0, 5),
    );
    setDebtItems([
      ...debts.map((d) => ({ key: `debt-${d.id}`, name: d.lender, amountPoisha: d.remainingPoisha, due: d.dueDate as string, isPay: true, groupId: d.groupId, href: "/debt" })),
      ...loans.map((l) => ({ key: `loan-${l.id}`, name: l.borrower, amountPoisha: l.remainingPoisha, due: l.dueDate as string, isPay: false, groupId: l.groupId, href: "/loans-given" })),
    ]);
  }, [userId, groupId, setNotifications]);

  async function confirmPaid(plan: PlannedPayment) {
    if (!userId) return;
    setPayingId(plan.id);
    try {
      await markPlannedPaymentPaid(userId, plan, groupId);
      toast(t("plannedPaymentRecorded"), "success");
      // Paying moves balances and clears the "due" notification — refresh all.
      await loadAll();
    } finally {
      setPayingId(null);
    }
  }

  const dueDateFormatter = useMemo(
    () => new Intl.DateTimeFormat(localeWithDigits(locale, digits), { month: "short", day: "numeric" }),
    [locale, digits]
  );
  const formatDueDate = (ymd: string) => {
    const d = new Date(`${ymd.slice(0, 10)}T00:00:00`);
    return Number.isNaN(d.getTime()) ? ymd : dueDateFormatter.format(d);
  };
  const dueLabel = (ymd: string) => {
    const days = Math.round((new Date(`${ymd}T00:00:00`).getTime() - new Date(`${today}T00:00:00`).getTime()) / 864e5);
    if (days < 0) return t("daysLate", { count: -days });
    if (days === 0) return t("dueToday");
    if (days === 1) return t("dueTomorrow");
    return t("inDays", { count: days });
  };

  const accountNames = useMemo(() => new Map(accounts.map((a) => [a.id, a.name])), [accounts]);

  const upcoming = useMemo<UpcomingItem[]>(() => {
    const planItems: UpcomingItem[] = plans.map((p) => ({
      key: `plan-${p.id}`,
      name: p.counterparty || (p.direction === PLANNED_PAYMENT_DIRECTION.PAY ? t("iPay") : t("iReceive")),
      amountPoisha: p.amountPoisha,
      due: p.nextDueDate,
      isPay: p.direction === PLANNED_PAYMENT_DIRECTION.PAY,
      groupId: p.groupId,
      plan: p,
    }));
    return [...planItems, ...debtItems].sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3);
  }, [plans, debtItems, t]);

  const spendBreakdown = useMemo(() => {
    if (!metrics) return [];
    const categoryEntries = Object.entries(metrics.byCategory).sort((a, b) => b[1] - a[1]);
    const topCategories = categoryEntries.slice(0, 4);
    const otherTotal = categoryEntries.slice(4).reduce((s, [, v]) => s + v, 0);
    return [
      ...topCategories.map(([id, value]) => ({ name: categoryName(id), value })),
      ...(otherTotal > 0 ? [{ name: t("other"), value: otherTotal }] : []),
    ];
  }, [metrics, t, categoryName]);

  const maturityBreakdown = useMemo(() => {
    if (!metrics) return [];
    return Object.entries(metrics.maturity.components).map(([key, value]) => ({
      key,
      name: MATURITY_LABELS[key] ?? key,
      description: MATURITY_DESCRIPTIONS[key] ?? "",
      value,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- MATURITY_LABELS/MATURITY_DESCRIPTIONS are fresh object literals every render; t is their real dependency
  }, [metrics, t]);

  useEffect(() => {
    const timer = setTimeout(() => void loadAll(), 0);
    return () => clearTimeout(timer);
  }, [loadAll, dataVersion]);

  if (!metrics) {
    return (
      <AppShell title={t("title")}>
        <div className="space-y-4">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </AppShell>
    );
  }

  const { maturity, cashflow, income, expense, trend, netWorth } = metrics;
  // analytics labels trend months in English; the series always ends at the
  // current month, so relabel each point with the locale's month name.
  const monthFormatter = new Intl.DateTimeFormat(localeWithDigits(locale, digits), { month: "short" });
  const localizedTrend = trend.map((point, i) => ({
    ...point,
    month: monthFormatter.format(new Date(now.getFullYear(), now.getMonth() - (trend.length - 1 - i), 1)),
  }));

  const monthEnd = localYmd(-(daysLeftInMonth(now) - 1), now);
  const liquid = accounts.filter((a) => a.type !== ACCOUNT_TYPES.CREDIT_CARD).reduce((n, a) => n + a.balancePoisha, 0);
  const billsDue = plans
    .filter((p) => p.direction === PLANNED_PAYMENT_DIRECTION.PAY && p.nextDueDate <= monthEnd)
    .reduce((n, p) => n + p.amountPoisha, 0);
  const pace = computePace({ liquidPoisha: liquid, billsDuePoisha: billsDue, daysLeft: daysLeftInMonth(now) });
  const hasActivity = recent.length > 0;

  const budgetRows = budgets
    .map((b) => {
      const total = b.allocatedPoisha + b.carryPoisha;
      const spent = metrics.byCategory[b.categoryId] ?? 0;
      return { id: b.id, categoryId: b.categoryId, total, spent };
    })
    .filter((b) => b.total > 0)
    .sort((a, b) => b.spent / b.total - a.spent / a.total)
    .slice(0, 3);

  const blocks: Record<HomeBlockId, React.ReactNode> = {
    month: (
      <>
          <section className="rounded-2xl bg-primary p-5 text-primary-foreground" aria-label={t("monthSoFar")}>
            <div className="flex items-center gap-2">
              <h2 className="font-semibold">{t("monthSoFar")}</h2>
              {hasActivity && (
                <span className="ml-auto rounded-full bg-primary-foreground/15 px-2.5 py-0.5 text-xs font-semibold">
                  {pace.shortfall ? t("tight") : t("onTrack")}
                </span>
              )}
            </div>
            {hasActivity || liquid > 0 ? (
              <>
                <p className="mt-2 text-4xl font-bold">~{format(Math.round(pace.dailyPoisha / 1000) * 1000)}</p>
                <p className="text-sm opacity-90">{t("paceLine", { days: daysLeftInMonth(now) })}</p>
                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-primary-foreground/20 pt-3 text-sm">
                  <div>
                    <p className="text-xs opacity-80">{t("in")}</p>
                    <p className="font-semibold">{format(income)}</p>
                  </div>
                  <div>
                    <p className="text-xs opacity-80">{t("out")}</p>
                    <p className="font-semibold">{format(expense)}</p>
                  </div>
                  <div>
                    <p className="text-xs opacity-80">{t("net")}</p>
                    <p className="font-semibold">{income - expense >= 0 ? "+" : ""}{format(income - expense)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-expanded={showCalc}
                  onClick={() => setShowCalc((v) => !v)}
                  className="mt-2 min-h-11 text-sm font-medium underline"
                >
                  {t("howWorkedOut")}
                </button>
                {showCalc && (
                  <dl className="space-y-1 text-sm">
                    <div className="flex justify-between gap-3"><dt>{t("calcHave")}</dt><dd>{format(liquid)}</dd></div>
                    <div className="flex justify-between gap-3"><dt>− {t("calcBills")}</dt><dd>{format(billsDue)}</dd></div>
                    <div className="flex justify-between gap-3 border-t border-primary-foreground/20 pt-1 font-semibold"><dt>{t("calcFree")}</dt><dd>{format(pace.freePoisha)}</dd></div>
                    <div className="flex justify-between gap-3"><dt>{t("calcDays", { days: daysLeftInMonth(now) })}</dt><dd>~{format(Math.round(pace.dailyPoisha / 1000) * 1000)}</dd></div>
                  </dl>
                )}
              </>
            ) : (
              <p className="mt-2 text-sm opacity-90">{t("emptyMonth")}</p>
            )}
          </section>

      </>
    ),
    accounts: (
      <>
          <Card className="p-4" data-tour="accounts">
            <div className="flex items-center gap-2">
              <h2 className="font-semibold">{t("yourMoney")}</h2>
              <Link href="/accounts" className="ml-auto flex min-h-11 items-center text-sm font-medium text-primary">
                {t("viewAll")}
              </Link>
            </div>
            <div className="-mx-1 flex snap-x gap-2.5 overflow-x-auto px-1 pb-1">
              {accounts.map((a) => (
                <Link
                  key={a.id}
                  href="/accounts"
                  className="min-w-36 shrink-0 snap-start rounded-xl border border-border p-3"
                >
                  <p className="truncate text-sm font-medium text-muted-foreground">{a.name}</p>
                  <p className="mt-1 text-lg font-bold">{format(a.balancePoisha)}</p>
                </Link>
              ))}
              <Link
                href="/accounts"
                className="flex min-w-36 shrink-0 snap-start items-center gap-2 rounded-xl border border-dashed border-border p-3 text-sm font-medium text-primary"
              >
                <Plus className="h-4 w-4" />
                {t("addWallet")}
              </Link>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {t("netWorth")} {format(netWorth.netWorthPoisha)}
              {netWorth.heldLiabilitiesPoisha > 0 && ` · ${t("heldForOthers")} ${format(netWorth.heldLiabilitiesPoisha)}`}
            </p>
          </Card>

      </>
    ),
    recent: (
      <>
          <Card className="p-4">
            <div className="flex items-center gap-2">
              <h2 className="font-semibold">{t("recent")}</h2>
              <Link href="/transactions" className="ml-auto flex min-h-11 items-center text-sm font-medium text-primary">
                {t("viewAll")}
              </Link>
            </div>
            {recent.length === 0 ? (
              <div className="space-y-3 py-2 text-center">
                <p className="text-sm text-muted-foreground">{t("noTransactions")}</p>
                <Button onClick={() => openQuickAdd()}>
                  <Plus className="h-4 w-4" />
                  {t("addFirst")}
                </Button>
              </div>
            ) : (
              <div>
                {recent.map((tx) => (
                  <TransactionRow key={tx.id} tx={tx} accountNames={accountNames} pending={pendingIds.has(tx.id)} />
                ))}
              </div>
            )}
          </Card>

      </>
    ),
    spending: (
      <>
          {spendBreakdown.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t("topSpending")}</CardTitle>
              </CardHeader>
              <CardContent style={{ height: spendBreakdown.length * 36 + 8 }}>
                <SpendBreakdownChart data={spendBreakdown} format={format} otherLabel={t("other")} />
              </CardContent>
            </Card>
          )}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("incomeVsExpense")}</CardTitle>
            </CardHeader>
            <CardContent className="h-40">
              <IncomeExpenseTrendChart
                data={localizedTrend}
                format={format}
                formatCompact={formatCompact}
                incomeLabel={t("income")}
                expenseLabel={t("expenses")}
              />
            </CardContent>
          </Card>
      </>
    ),
    upcoming: (
      <>
          <Card className="p-4">
            <div className="flex items-center gap-2">
              <h2 className="flex items-center gap-2 font-semibold">
                <CalendarClock className="h-4 w-4 text-primary" />
                {t("upcomingPayments")}
              </h2>
              <Link href="/plan/upcoming" className="ml-auto flex min-h-11 items-center text-sm font-medium text-primary">
                {t("viewAll")}
              </Link>
            </div>
            {upcoming.length === 0 ? (
              <div className="space-y-3 py-1">
                <p className="text-sm text-muted-foreground">{t("nothingUpcoming")}</p>
                <Link href="/plan/upcoming" className="inline-flex min-h-10 items-center text-sm font-medium text-primary">
                  {t("addBill")}
                </Link>
              </div>
            ) : (
              <div>
                {upcoming.map((u) => {
                  const isDue = u.due <= today;
                  return (
                    <div key={u.key} className="flex items-center gap-3 border-t border-border py-2.5 first:border-t-0">
                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 items-center gap-2">
                          <p className="truncate text-sm font-medium">{u.name}</p>
                          <SharedChip groupId={u.groupId} />
                        </div>
                        <p className={cn("text-xs", u.due < today ? "text-destructive" : "text-muted-foreground")}>
                          {formatDueDate(u.due)} · {dueLabel(u.due)}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold">{format(u.amountPoisha)}</p>
                        {u.plan && isDue ? (
                          <Button size="sm" variant="ghost" className="h-9 px-1 text-primary" loading={payingId === u.plan.id} onClick={() => confirmPaid(u.plan as PlannedPayment)}>
                            {u.isPay ? t("confirmPaid") : t("confirmReceived")}
                          </Button>
                        ) : (
                          <Link href={u.href ?? "/plan/upcoming"} className="inline-flex min-h-9 items-center text-xs text-muted-foreground">
                            {u.isPay ? t("iPay") : t("iReceive")}
                            <ChevronRight className="h-3 w-3" />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

      </>
    ),
    budgets: (
      <>
          <Card className="p-4">
            <div className="flex items-center gap-2">
              <h2 className="font-semibold">{t("budgetsTitle")}</h2>
              <Link href="/plan/budgets" className="ml-auto flex min-h-11 items-center text-sm font-medium text-primary">
                {t("viewAll")}
              </Link>
            </div>
            {budgetRows.length === 0 ? (
              <div className="space-y-2 py-1">
                <p className="text-sm text-muted-foreground">{t("noBudgets")}</p>
                <Link href="/plan/budgets" className="inline-flex min-h-10 items-center text-sm font-medium text-primary">
                  {t("setBudgets")}
                </Link>
              </div>
            ) : (
              <div className="space-y-3.5 pt-1">
                {budgetRows.map((b) => {
                  const over = b.spent > b.total;
                  return (
                    <div key={b.id}>
                      <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
                        <span className="font-medium">{categoryName(b.categoryId)}</span>
                        <span className={cn("text-xs", over ? "font-semibold text-destructive" : "text-muted-foreground")}>
                          {over
                            ? t("abovePlan", { amount: format(b.spent - b.total) })
                            : t("budgetLeft", { amount: format(b.total - b.spent) })}
                        </span>
                      </div>
                      <Progress value={Math.min(100, (b.spent / b.total) * 100)} color={over ? "oklch(var(--destructive))" : undefined} />
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

      </>
    ),
    health: (
      <>
          <Card className="p-4">
            <details>
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold">
                {t("financialMaturity")}
                {maturity.measuredCount >= 2 && (
                  <Badge variant="secondary" className="ml-auto">
                    {maturity.score} · {t(`maturityLevel_${maturity.level}` as "maturityLevel_Poor")}
                  </Badge>
                )}
              </summary>
              <div className="space-y-3 pt-2">
                {maturity.measuredCount < 2 ? (
                  <p className="text-sm text-muted-foreground">{t("healthLocked")}</p>
                ) : (
                  <>
                    <Progress value={maturity.score} color={maturityColor(maturity.score)} />
                    <p className="text-xs text-muted-foreground">
                      {t(`maturityLevelDesc_${maturity.level}` as "maturityLevelDesc_Poor")}
                    </p>
                    <p className="text-sm">{t("monthEndForecast")}: <strong>{format(cashflow.projectedMonthEndPoisha)}</strong></p>
                    {maturityBreakdown.map((item) => (
                      <div key={item.key} className="space-y-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-medium">{item.name}</span>
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {item.value === null ? t("noDataYet") : `${Math.round(item.value)} / 100`}
                          </span>
                        </div>
                        <Progress value={item.value ?? 0} color={item.value === null ? "oklch(var(--muted-foreground))" : maturityColor(item.value)} />
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </details>
          </Card>
      </>
    ),
  };

  return (
    <AppShell title={t("title")}>
      <div className="space-y-4">
        <div className="space-y-4">
          <TourCard />
          <GetStartedCard />
          {cashflow.lowCashWarning && (
            <div className="flex items-center gap-2 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">
              <AlertTriangle className="h-4 w-4 text-warning shrink-0" />
              <span>{t("lowCashWarning")}</span>
            </div>
          )}
        </div>
        <div className="lg:columns-2 lg:gap-4">
          {layout.order
            .filter((id) => !layout.hidden.includes(id))
            .map((id) => (
              <div key={id} className="mb-4 space-y-4 break-inside-avoid">
                {blocks[id]}
              </div>
            ))}
        </div>
        <div className="flex justify-center">
          <Button variant="ghost" onClick={() => setCustomizing(true)}>
            <SlidersHorizontal className="h-4 w-4" />
            {t("customizeHome")}
          </Button>
        </div>
      </div>
      <HomeCustomizer open={customizing} onOpenChange={setCustomizing} />
    </AppShell>
  );
}
