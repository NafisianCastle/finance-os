"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Home, List, Plus, Target, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { activeTab, type TabId } from "@/lib/nav";
import { useUiStore } from "@/store/ui-store";

const tabs: { id: TabId; href: string; key: "home" | "activity" | "plan" | "more"; icon: typeof Home }[] = [
  { id: "home", href: "/dashboard", key: "home", icon: Home },
  { id: "tx", href: "/transactions", key: "activity", icon: List },
  { id: "plan", href: "/plan/budgets", key: "plan", icon: Target },
  { id: "more", href: "/more", key: "more", icon: Menu },
];

function Tab({ tab, current }: { tab: (typeof tabs)[number]; current: TabId }) {
  const t = useTranslations("Nav");
  const active = current === tab.id;
  const Icon = tab.icon;
  return (
    <Link
      href={tab.href}
      aria-current={active ? "page" : undefined}
      data-tour={tab.id === "plan" ? "plan" : tab.id === "more" ? "more-tab" : undefined}
      className={cn(
        "relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs transition-colors",
        active ? "font-bold text-foreground" : "font-medium text-muted-foreground hover:text-foreground",
      )}
    >
      {active && <span className="absolute -top-px h-0.5 w-8 rounded-b bg-primary" />}
      <span
        className={cn(
          "flex h-7 w-14 items-center justify-center rounded-full",
          active && "bg-primary/15 text-primary",
        )}
      >
        <Icon className="h-5 w-5" />
      </span>
      <span>{t(tab.key)}</span>
    </Link>
  );
}

/** Phone bottom navigation: Home · Transactions · + · Plan · More. Hidden from 768px up (sidebar/rail). */
export function BottomNav() {
  const pathname = usePathname();
  const t = useTranslations("Nav");
  const openQuickAdd = useUiStore((s) => s.openQuickAdd);
  const current = activeTab(pathname);

  return (
    <nav
      aria-label={t("mainNav")}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/95 pb-safe backdrop-blur supports-[backdrop-filter]:bg-card/80 md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 px-1">
        <Tab tab={tabs[0]} current={current} />
        <Tab tab={tabs[1]} current={current} />
        <div className="flex flex-col items-center justify-center gap-0.5 text-xs text-muted-foreground">
          <button
            type="button"
            data-tour="add"
            aria-label={t("add")}
            onClick={() => openQuickAdd()}
            className="-mt-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg transition-transform active:scale-95"
          >
            <Plus className="h-7 w-7" />
          </button>
          <span className="font-medium">{t("add")}</span>
        </div>
        <Tab tab={tabs[2]} current={current} />
        <Tab tab={tabs[3]} current={current} />
      </div>
    </nav>
  );
}
