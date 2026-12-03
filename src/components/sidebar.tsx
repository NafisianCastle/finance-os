"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Brain,
  CircleHelp,
  CreditCard,
  FileText,
  HandCoins,
  Home,
  Landmark,
  LineChart,
  List,
  Lock,
  Menu,
  Settings,
  ShoppingCart,
  Target,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { activeTab } from "@/lib/nav";

type Item = {
  href: string;
  /** Translation key in `More` (features) or `Nav` (tabs). */
  ns: "Nav" | "More";
  key: string;
  icon: LucideIcon;
  /** Matches when the pathname starts with this (defaults to href). */
  match?: string;
  /** Shown only in the full (>=1024px) sidebar, not the icon rail. */
  wideOnly?: boolean;
  sub?: boolean;
};

const GROUPS: { key?: string; items: Item[] }[] = [
  {
    items: [
      { href: "/dashboard", ns: "Nav", key: "home", icon: Home },
      { href: "/transactions", ns: "Nav", key: "activity", icon: List },
      { href: "/accounts", ns: "More", key: "accounts", icon: Landmark },
      { href: "/plan/budgets", ns: "Nav", key: "plan", icon: Target, match: "/plan" },
      { href: "/plan/budgets", ns: "Nav", key: "budgets", icon: Target, wideOnly: true, sub: true },
      { href: "/plan/goals", ns: "Nav", key: "goals", icon: Target, wideOnly: true, sub: true },
      { href: "/plan/upcoming", ns: "Nav", key: "upcoming", icon: Target, wideOnly: true, sub: true },
    ],
  },
  {
    key: "groupBorrow",
    items: [
      { href: "/debt", ns: "More", key: "debtManager", icon: CreditCard, wideOnly: true },
      { href: "/loans-given", ns: "More", key: "loansGiven", icon: HandCoins, wideOnly: true },
      { href: "/liabilities", ns: "More", key: "heldMoney", icon: Lock, wideOnly: true },
    ],
  },
  {
    key: "groupWealth",
    items: [
      { href: "/investments", ns: "More", key: "investments", icon: LineChart, wideOnly: true },
      { href: "/reports", ns: "More", key: "reports", icon: FileText, wideOnly: true },
    ],
  },
  {
    key: "groupTools",
    items: [
      { href: "/smart-buy", ns: "More", key: "smartBuy", icon: Brain, wideOnly: true },
      { href: "/shopping-lists", ns: "More", key: "shoppingLists", icon: ShoppingCart, wideOnly: true },
    ],
  },
];

function NavLink({ item, current }: { item: Item; current: string }) {
  const tNav = useTranslations("Nav");
  const tMore = useTranslations("More");
  const label = item.ns === "Nav" ? tNav(item.key as "home") : tMore(item.key as "reports");
  const prefix = item.match ?? item.href;
  const isCurrent = item.sub
    ? current === item.href || current.startsWith(item.href + "/")
    : current === prefix || current.startsWith(prefix + "/");
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={isCurrent ? "page" : undefined}
      data-tour={item.key === "plan" ? "plan" : undefined}
      className={cn(
        "items-center gap-3 rounded-xl text-sm font-medium transition-colors",
        item.wideOnly ? "hidden lg:flex" : "flex",
        "min-h-11 flex-col justify-center gap-0.5 px-1 py-2 text-[11px] lg:min-h-10 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:py-1.5 lg:text-sm",
        item.sub && "lg:ml-8 lg:min-h-9 lg:pl-3 lg:text-[13px]",
        isCurrent ? "bg-primary/15 text-primary font-semibold" : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      {!item.sub && <Icon className="h-5 w-5 shrink-0" />}
      <span className={cn("text-center lg:text-left", item.sub && "lg:pl-0")}>{label}</span>
    </Link>
  );
}

/** Icon rail from 768px, full grouped sidebar from 1024px. Hidden on phones (bottom nav). */
export function Sidebar() {
  const pathname = usePathname();
  const tNav = useTranslations("Nav");
  const tMore = useTranslations("More");
  const tab = activeTab(pathname);

  return (
    <aside
      aria-label={tNav("mainNav")}
      className="sticky top-0 hidden h-screen flex-col gap-1 overflow-y-auto border-r border-sidebar-border bg-sidebar p-2 text-sidebar-foreground md:flex lg:p-3"
    >
      <div className="flex items-center justify-center gap-2 px-1 pb-3 pt-1 lg:justify-start lg:px-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">৳</span>
        <span className="hidden text-base font-bold lg:inline">Finance OS</span>
      </div>
      {GROUPS.map((group, i) => (
        <div key={i} className="flex flex-col gap-0.5">
          {group.key && (
            <p className="hidden px-3 pb-1 pt-3 text-xs font-semibold text-muted-foreground lg:block">
              {tMore(group.key as "groupBorrow")}
            </p>
          )}
          {group.items.map((item) => (
            <NavLink key={`${item.href}-${item.key}`} item={item} current={pathname} />
          ))}
        </div>
      ))}
      {/* Rail only: the grouped features live in the More hub. */}
      <Link
        href="/more"
        aria-current={tab === "more" && pathname === "/more" ? "page" : undefined}
        className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-2 text-[11px] font-medium text-muted-foreground hover:bg-muted lg:hidden"
      >
        <Menu className="h-5 w-5" />
        {tNav("more")}
      </Link>
      <div className="mt-auto flex flex-col gap-0.5 border-t border-sidebar-border pt-2">
        <NavLink item={{ href: "/settings", ns: "More", key: "settings", icon: Settings }} current={pathname} />
        <NavLink item={{ href: "/help", ns: "Nav", key: "help", icon: CircleHelp }} current={pathname} />
      </div>
    </aside>
  );
}
