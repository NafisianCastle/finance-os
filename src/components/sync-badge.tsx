"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, Check, Cloud, CloudOff, RefreshCw, Smartphone } from "lucide-react";
import { SyncSheet, useSyncState } from "@/components/sync-sheet";
import { cn } from "@/lib/utils";

/**
 * Header sync status. Always a labelled button that opens the sync sheet.
 * Offline is neutral (not red); a failed item is shown as soon as it fails.
 */
export function SyncBadge() {
  const t = useTranslations("Sync");
  const { state, pending } = useSyncState();
  const [open, setOpen] = useState(false);

  const label: Record<typeof state, string> = {
    local: t("badgeLocal"),
    synced: t("badgeSynced"),
    syncing: t("badgeSyncing"),
    offline: t("badgeOffline"),
    pending: t("badgePending", { count: pending }),
    failed: t("badgeFailed", { count: pending }),
  };

  const icon =
    state === "local" ? (
      <Smartphone className="h-4 w-4" />
    ) : state === "syncing" ? (
      <RefreshCw className="h-4 w-4 animate-spin" />
    ) : state === "offline" ? (
      <CloudOff className="h-4 w-4" />
    ) : state === "failed" ? (
      <AlertTriangle className="h-4 w-4" />
    ) : state === "synced" ? (
      <span className="relative">
        <Cloud className="h-4 w-4" />
        <Check className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-background text-success" />
      </span>
    ) : (
      <Cloud className="h-4 w-4" />
    );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${t("title")}: ${label[state]}`}
        className={cn(
          "flex min-h-11 items-center gap-1.5 rounded-full px-2 text-xs font-medium",
          state === "failed" ? "text-warning" : "text-muted-foreground",
        )}
      >
        {icon}
        {/* The text shows only when it adds information; "synced" is icon-only. */}
        {state !== "synced" && <span className="hidden sm:inline">{label[state]}</span>}
        {(state === "pending" || state === "failed") && pending > 0 && (
          <span className="rounded-full bg-warning/20 px-1.5 text-warning sm:hidden">{pending}</span>
        )}
      </button>
      <SyncSheet open={open} onOpenChange={setOpen} />
    </>
  );
}
