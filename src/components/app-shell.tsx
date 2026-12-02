"use client";

import { useTranslations } from "next-intl";
import { Plus, Search } from "lucide-react";
import { BackButton } from "./back-button";
import { BottomNav } from "./bottom-nav";
import { Sidebar } from "./sidebar";
import { SyncBadge } from "./sync-badge";
import { NotificationCenter } from "./notification-center";
import { HideAmountsToggle } from "./hide-amounts-toggle";
import { GroupBadge } from "./group-badge";
import { UnsyncedWarningBanner } from "./unsynced-warning-banner";
import { useUiStore } from "@/store/ui-store";

export function AppShell({ children, title }: { children: React.ReactNode; title?: string }) {
  const t = useTranslations("Common");
  const tNav = useTranslations("Nav");
  const openQuickAdd = useUiStore((s) => s.openQuickAdd);
  const setPaletteOpen = useUiStore((s) => s.setPaletteOpen);
  return (
    <div className="min-h-screen md:grid md:grid-cols-[4.75rem_minmax(0,1fr)] lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <Sidebar />
      <div className="min-w-0 pb-24 md:pb-8">
        <header className="sticky top-0 z-40 border-b border-border bg-background/95 px-4 py-2 backdrop-blur lg:px-6">
          <div className="mx-auto flex max-w-[75rem] items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <BackButton />
              <h1 className="truncate text-lg font-bold tracking-tight">{title ?? t("appName")}</h1>
              <GroupBadge />
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                data-tour="search"
                onClick={() => setPaletteOpen(true)}
                aria-label={tNav("searchPlaceholder")}
                className="flex h-11 items-center gap-2 rounded-xl text-muted-foreground hover:text-foreground max-md:w-11 max-md:justify-center md:w-72 md:border md:border-border md:bg-card md:px-3"
              >
                <Search className="h-5 w-5 shrink-0 md:h-4 md:w-4" />
                <span className="hidden text-sm md:inline">{tNav("searchPlaceholder")}</span>
                <kbd className="ml-auto hidden rounded border border-border px-1.5 text-xs lg:inline">Ctrl K</kbd>
              </button>
              <button
                type="button"
                data-tour="add"
                onClick={() => openQuickAdd()}
                className="hidden h-11 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground md:flex"
              >
                <Plus className="h-4 w-4" />
                {tNav("addTransaction")}
              </button>
              <HideAmountsToggle />
              <NotificationCenter />
              <SyncBadge />
            </div>
          </div>
        </header>
        <UnsyncedWarningBanner />
        <main className="mx-auto w-full max-w-[75rem] px-4 py-4 lg:px-6">{children}</main>
        <BottomNav />
      </div>
    </div>
  );
}
