"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useLiveQuery } from "dexie-react-hooks";
import { Lightbulb, X } from "lucide-react";
import { pickHint, type HintContext, type HintId } from "@/application/hints";
import { getDb } from "@/infrastructure/db/dexie/database";
import { getBudgetsForMonth, scoped } from "@/infrastructure/db/dexie/helpers";
import { PLANNED_PAYMENT_STATUS, TX_TYPES } from "@/lib/constants";
import { localYmd } from "@/lib/dates";
import { ymKey } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import { useUiStore } from "@/store/ui-store";

const LINK: Partial<Record<HintId, string>> = {
  reports: "/reports",
  "budget-pace": "/plan/budgets",
  "upcoming-due": "/plan/upcoming",
  digits: "/settings/language",
};

/**
 * One contextual hint per session, shown only when the user's own data makes it
 * relevant (e.g. "reports" after 10 transactions). Non-modal, announced politely,
 * and remembered per device so it never repeats.
 */
export function HintHost() {
  const t = useTranslations("Hints");
  const locale = useLocale();
  const userId = useAppStore((s) => s.userId);
  const groupId = useAppStore((s) => s.groupId);
  const flags = useAppStore((s) => s.flags);
  const setFlag = useAppStore((s) => s.setFlag);
  const isOnline = useAppStore((s) => s.isOnline);
  const busy = useUiStore((s) => s.tourOpen || s.quickAddOpen || s.paletteOpen);
  const dataVersion = useUiStore((s) => s.dataVersion);
  const shownThisSession = useRef(false);
  const [current, setCurrent] = useState<HintId | null>(null);

  const ctx = useLiveQuery(async (): Promise<HintContext | null> => {
    if (!userId) return null;
    const db = getDb();
    const [txs, budgets, plans] = await Promise.all([
      scoped(db.transactions, userId, groupId).toArray(),
      getBudgetsForMonth(userId, ymKey(), groupId),
      scoped(db.plannedPayments, userId, groupId).and((p) => p.status === PLANNED_PAYMENT_STATUS.ACTIVE).toArray(),
    ]);
    const first = txs.map((x) => x.date).sort()[0];
    const today = localYmd(0);
    return {
      txCount: txs.length,
      expenseCount: txs.filter((x) => x.type === TX_TYPES.EXPENSE).length,
      daysSinceFirstTx: first ? Math.round((new Date(`${today}T00:00:00`).getTime() - new Date(`${first}T00:00:00`).getTime()) / 864e5) : null,
      budgetCount: budgets.length,
      duePlanCount: plans.filter((p) => p.nextDueDate <= today).length,
      offline: false,
      bangla: false,
    };
  }, [userId, groupId, dataVersion]);

  useEffect(() => {
    if (!userId || !ctx || busy || shownThisSession.current || current) return;
    const seen = new Set(
      Object.keys(flags)
        .filter((k) => k.startsWith(`${userId}:hint:`) && flags[k])
        .map((k) => k.slice(`${userId}:hint:`.length)),
    );
    const timer = window.setTimeout(() => {
      const id = pickHint({ ...ctx, offline: !isOnline, bangla: locale.startsWith("bn") }, seen);
      if (!id) return;
      shownThisSession.current = true;
      setFlag(`${userId}:hint:${id}`, true);
      setCurrent(id);
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [userId, ctx, busy, flags, isOnline, locale, current, setFlag]);

  if (!current) return null;
  const href = LINK[current];

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-[90] mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-border bg-card p-3 text-sm shadow-lg md:bottom-6 md:left-auto md:right-6 md:mx-0"
    >
      <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
      <div className="min-w-0 flex-1">
        <p>{t(current)}</p>
        {href && (
          <Link href={href} onClick={() => setCurrent(null)} className="mt-1 inline-flex min-h-9 items-center font-semibold text-primary">
            {t("open")}
          </Link>
        )}
      </div>
      <button
        type="button"
        onClick={() => setCurrent(null)}
        aria-label={t("dismiss")}
        className="-mr-1 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
