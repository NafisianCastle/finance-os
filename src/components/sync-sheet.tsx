"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCurrencyFormatter } from "@/hooks/use-currency-formatter";
import { getDb } from "@/infrastructure/db/dexie/database";
import { TX_TYPES } from "@/lib/constants";
import { LOCAL_USER_ID, useAppStore } from "@/store/app-store";
import { isSupabaseConfigured } from "@/infrastructure/supabase/client";

export type SyncState = "local" | "offline" | "syncing" | "failed" | "pending" | "synced";

/** Derives the one state shown in the header badge and sheet. */
export function useSyncState(): { state: SyncState; pending: number } {
  const userId = useAppStore((s) => s.userId);
  const isOnline = useAppStore((s) => s.isOnline);
  const isSyncing = useAppStore((s) => s.isSyncing);
  const lastSyncError = useAppStore((s) => s.lastSyncError);
  const pendingSyncCount = useAppStore((s) => s.pendingSyncCount);
  const [localPending, setLocalPending] = useState(0);

  useEffect(() => {
    getDb().syncQueue.count().then(setLocalPending);
  }, [pendingSyncCount]);

  const pending = Math.max(pendingSyncCount, localPending);
  const local = !isSupabaseConfigured() || !userId || userId === LOCAL_USER_ID;
  const state: SyncState = local
    ? "local"
    : !isOnline
      ? "offline"
      : isSyncing
        ? "syncing"
        : lastSyncError && pending > 0
          ? "failed"
          : pending > 0
            ? "pending"
            : "synced";
  return { state, pending };
}

/** Plain-words description of the oldest waiting change, e.g. "Expense ৳450 · 2 Dec". */
function useOldestChange(open: boolean): string | null {
  const t = useTranslations("Sync");
  const { format } = useCurrencyFormatter();
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      const db = getDb();
      const item = await db.syncQueue.orderBy("createdAt").first();
      if (!item) return void (!cancelled && setText(null));
      if (item.table === "transactions") {
        const tx = await db.transactions.get(item.recordId);
        if (tx && !cancelled) {
          const kind = tx.type === TX_TYPES.INCOME ? t("income") : tx.type === TX_TYPES.TRANSFER ? t("transfer") : t("expense");
          return setText(`${kind} ${format(tx.amountPoisha)} · ${tx.date}`);
        }
      }
      if (!cancelled) setText(item.table.replace(/_/g, " "));
    })();
    return () => {
      cancelled = true;
    };
  }, [open, format, t]);

  return text;
}

export function SyncSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const t = useTranslations("Sync");
  const { state, pending } = useSyncState();
  const lastSyncedAt = useAppStore((s) => s.lastSyncedAt);
  const lastSyncError = useAppStore((s) => s.lastSyncError);
  const oldest = useOldestChange(open);

  const retry = () => {
    // SyncOnFocus listens for "online" and runs a cycle.
    window.dispatchEvent(new Event("online"));
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={t("title")}>
      <div className="space-y-3 pt-1">
        <p className="rounded-xl bg-muted p-3 text-sm">
          {state === "local" && t("localBody")}
          {state === "synced" && t("syncedBody", { time: lastSyncedAt ? new Date(lastSyncedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—" })}
          {state === "syncing" && t("syncingBody")}
          {state === "offline" && t("offlineBody")}
          {state === "pending" && t("pendingBody", { count: pending })}
          {state === "failed" && t("failedBody", { count: pending })}
        </p>
        {(state === "pending" || state === "failed" || state === "offline") && oldest && (
          <p className="text-sm text-muted-foreground">
            {t("oldest")}: <span className="font-medium text-foreground">{oldest}</span>
          </p>
        )}
        {state === "failed" && lastSyncError && (
          <p className="text-xs text-muted-foreground">{t("reason", { reason: lastSyncError })}</p>
        )}
        <div className="flex flex-wrap gap-2">
          {state === "local" && (
            <Link
              href="/signup"
              className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
              onClick={() => onOpenChange(false)}
            >
              {t("backUp")}
            </Link>
          )}
          {(state === "failed" || state === "pending" || state === "synced") && (
            <Button onClick={retry}>{state === "failed" ? t("retry") : t("syncNow")}</Button>
          )}
          {state === "failed" && (
            <Link
              href="/settings/sync"
              className="inline-flex min-h-11 items-center rounded-xl border border-border px-4 text-sm font-semibold"
              onClick={() => onOpenChange(false)}
            >
              {t("tools")}
            </Link>
          )}
        </div>
      </div>
    </Sheet>
  );
}
