"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import {
  isReviewDue,
  listPlannedPayments,
  markPlannedPaymentPaid,
  skipPlannedPayment,
  snoozePlannedPayment,
} from "@/application/planned-payments";
import { useCurrencyFormatter } from "@/hooks/use-currency-formatter";
import type { PlannedPayment } from "@/infrastructure/db/dexie/schema";
import { PLANNED_PAYMENT_DIRECTION } from "@/lib/constants";
import { localYmd } from "@/lib/dates";
import { useAppStore } from "@/store/app-store";
import { useUiStore } from "@/store/ui-store";

/** One due item at a time: Pay, Skip or Snooze. Turns reminders into one-tap entries. */
export default function ReviewPage() {
  const t = useTranslations("Review");
  const { toast } = useToast();
  const { format } = useCurrencyFormatter();
  const userId = useAppStore((s) => s.userId);
  const groupId = useAppStore((s) => s.groupId);
  const bumpData = useUiStore((s) => s.bumpData);
  const [queue, setQueue] = useState<PlannedPayment[] | null>(null);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    const today = localYmd(0);
    const due = (await listPlannedPayments(userId, groupId))
      .filter((p) => isReviewDue(p, today))
      .sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate));
    setQueue(due);
    setTotal((n) => Math.max(n, due.length));
  }, [userId, groupId]);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 0);
    return () => clearTimeout(timer);
  }, [load]);

  const current = queue?.[0];
  const isPay = current?.direction === PLANNED_PAYMENT_DIRECTION.PAY;

  async function act(kind: "pay" | "skip" | "snooze1" | "snooze7") {
    if (!userId || !current) return;
    setBusy(true);
    try {
      if (kind === "pay") await markPlannedPaymentPaid(userId, current, groupId);
      else if (kind === "skip") await skipPlannedPayment(userId, current, groupId);
      else await snoozePlannedPayment(userId, current, localYmd(kind === "snooze1" ? -1 : -7), groupId);
      toast(t(kind === "pay" ? (isPay ? "paid" : "received2") : kind === "skip" ? "skipped" : "snoozed"), "success");
      bumpData();
      await load();
    } catch {
      toast(t("failed"), "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell title={t("title")}>
      <div className="mx-auto max-w-md space-y-4">
        {queue === null ? null : !current ? (
          <EmptyState
            icon={CheckCircle2}
            title={t("allDoneTitle")}
            description={t("allDoneBody")}
            action={
              <Link href="/plan/upcoming" className="inline-flex min-h-11 items-center font-semibold text-primary">
                {t("backToUpcoming")}
              </Link>
            }
          />
        ) : (
          <>
            <p className="text-center text-sm text-muted-foreground" aria-live="polite">
              {t("progress", { current: total - queue.length + 1, total })}
            </p>
            <Card className="space-y-1 p-6 text-center">
              <p className="text-sm text-muted-foreground">{isPay ? t("youPay") : t("youReceive")}</p>
              <h2 className="text-xl font-semibold">{current.counterparty || current.note || t("untitled")}</h2>
              <p className="text-4xl font-bold">{format(current.amountPoisha)}</p>
              <p className="text-sm text-muted-foreground">{t("due", { date: current.nextDueDate })}</p>
            </Card>
            <Button size="lg" className="w-full" loading={busy} onClick={() => void act("pay")}>
              {isPay ? t("pay") : t("received")}
            </Button>
            <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" disabled={busy} onClick={() => void act("snooze1")}>
                {t("tomorrow")}
              </Button>
              <Button variant="outline" disabled={busy} onClick={() => void act("snooze7")}>
                {t("nextWeek")}
              </Button>
              <Button variant="outline" disabled={busy} onClick={() => void act("skip")}>
                {t("skip")}
              </Button>
            </div>
            <p className="text-center text-xs text-muted-foreground">{t("hint")}</p>
          </>
        )}
      </div>
    </AppShell>
  );
}
