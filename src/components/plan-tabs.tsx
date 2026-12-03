"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { PLAN_TABS } from "@/lib/nav";

/** Budgets · Goals · Upcoming switcher shown at the top of every Plan page. */
export function PlanTabs() {
  const pathname = usePathname();
  const t = useTranslations("Nav");
  return (
    <nav aria-label={t("plan")} className="mb-4 flex max-w-md rounded-xl bg-muted p-1">
      {PLAN_TABS.map((tab) => {
        const active = pathname === tab.href || pathname.startsWith(tab.href + "/");
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-10 flex-1 items-center justify-center rounded-lg px-2 text-sm font-semibold transition-colors",
              active ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t(tab.key)}
          </Link>
        );
      })}
    </nav>
  );
}
