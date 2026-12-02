"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useLiveQuery } from "dexie-react-hooks";
import { Check, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { computeChecklist, checklistProgress, type ChecklistId } from "@/application/checklist";
import { getDb } from "@/infrastructure/db/dexie/database";
import { getBudgetsForMonth, scoped } from "@/infrastructure/db/dexie/helpers";
import { LOCAL_USER_ID, useAppStore } from "@/store/app-store";
import { useUiStore } from "@/store/ui-store";
import { TX_TYPES } from "@/lib/constants";
import { ymKey } from "@/lib/utils";
import { cn } from "@/lib/utils";

/** Flag key helpers (per device, per user). */
export const checklistHiddenKey = (userId: string | null) => `${userId ?? ""}:checklistHidden`;
const zeroKey = (userId: string | null) => `${userId ?? ""}:zeroBalances`;

const HREF: Partial<Record<ChecklistId, string>> = {
  balances: "/accounts",
  wallet: "/accounts",
  budget: "/plan/budgets",
  sync: "/signup",
};

/** "Get started · 2 of 5" card. Progress is derived from stored data, so it follows the user across devices. */
export function GetStartedCard() {
  const t = useTranslations("Checklist");
  const userId = useAppStore((s) => s.userId);
  const groupId = useAppStore((s) => s.groupId);
  const flags = useAppStore((s) => s.flags);
  const setFlag = useAppStore((s) => s.setFlag);
  const openQuickAdd = useUiStore((s) => s.openQuickAdd);
  const dataVersion = useUiStore((s) => s.dataVersion);

  const data = useLiveQuery(async () => {
    if (!userId) return null;
    const db = getDb();
    const [accounts, expenseCount, budgets] = await Promise.all([
      scoped(db.accounts, userId, groupId).toArray(),
      scoped(db.transactions, userId, groupId).filter((x) => x.type === TX_TYPES.EXPENSE).count(),
      getBudgetsForMonth(userId, ymKey(), groupId),
    ]);
    return { accounts, expenseCount, budgetCount: budgets.length };
  }, [userId, groupId, dataVersion]);

  if (!userId || !data || flags[checklistHiddenKey(userId)]) return null;

  const items = computeChecklist({
    accounts: data.accounts,
    expenseCount: data.expenseCount,
    budgetCount: data.budgetCount,
    signedIn: userId !== LOCAL_USER_ID,
    zeroBalancesConfirmed: !!flags[zeroKey(userId)],
  });
  const { done, total } = checklistProgress(items);
  const complete = done === total;
  const pct = (done / total) * 100;

  return (
    <Card className="p-4" data-tour="checklist">
      <div className="flex items-center gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          style={{ background: `conic-gradient(oklch(var(--primary)) ${pct}%, oklch(var(--muted)) 0)` }}
          aria-hidden
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-card text-xs font-bold">
            {done}/{total}
          </span>
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{complete ? t("complete") : t("title")}</h2>
          <p className="text-xs text-muted-foreground">{t("progress", { done, total })}</p>
        </div>
        <button
          type="button"
          onClick={() => setFlag(checklistHiddenKey(userId), true)}
          className="min-h-11 shrink-0 px-2 text-sm font-medium text-primary"
        >
          {t("hide")}
        </button>
      </div>
      <ul className="mt-2">
        {items.map((item) => {
          const label = t(item.id);
          const content = (
            <>
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2",
                  item.done ? "border-primary bg-primary text-primary-foreground" : "border-border",
                )}
                aria-hidden
              >
                {item.done && <Check className="h-3.5 w-3.5" />}
              </span>
              <span className={cn("flex-1 text-left text-sm font-medium", item.done && "text-muted-foreground line-through")}>
                {label}
              </span>
              <span className="sr-only">{item.done ? t("done") : t("todo")}</span>
              {!item.done && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
            </>
          );
          const cls = "flex min-h-11 w-full items-center gap-3 border-t border-border py-1.5 first:border-t-0";
          return (
            <li key={item.id}>
              {item.done ? (
                <div className={cls}>{content}</div>
              ) : item.id === "expense" ? (
                <button type="button" className={cls} onClick={() => openQuickAdd()}>
                  {content}
                </button>
              ) : (
                <Link href={HREF[item.id] ?? "/more"} className={cls}>
                  {content}
                </Link>
              )}
              {!item.done && item.id === "balances" && (
                <button
                  type="button"
                  className="mb-1.5 ml-9 text-xs text-muted-foreground underline"
                  onClick={() => setFlag(zeroKey(userId), true)}
                >
                  {t("balancesAreZero")}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
