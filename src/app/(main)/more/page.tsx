"use client";

import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { useUiStore } from "@/store/ui-store";
import { useWhatsNewUnseen } from "@/hooks/use-whats-new";
import {
  Brain,
  CreditCard,
  HandCoins,
  LineChart,
  Settings,
  FileText,
  Wallet,
  ShoppingCart,
  Landmark,
  Lock,
  Search,
  CircleHelp,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";

type Tile = { href: string; key: string; icon: LucideIcon };

const GROUPS: { key: string; tiles: Tile[] }[] = [
  {
    key: "groupMoney",
    tiles: [
      { href: "/accounts", key: "accounts", icon: Landmark },
      { href: "/reports", key: "reports", icon: FileText },
    ],
  },
  {
    key: "groupBorrow",
    tiles: [
      { href: "/debt", key: "debtManager", icon: CreditCard },
      { href: "/loans-given", key: "loansGiven", icon: HandCoins },
      { href: "/liabilities", key: "heldMoney", icon: Lock },
    ],
  },
  { key: "groupWealth", tiles: [{ href: "/investments", key: "investments", icon: LineChart }] },
  {
    key: "groupTools",
    tiles: [
      { href: "/smart-buy", key: "smartBuy", icon: Brain },
      { href: "/shopping-lists", key: "shoppingLists", icon: ShoppingCart },
    ],
  },
  {
    key: "groupApp",
    tiles: [
      { href: "/settings", key: "settings", icon: Settings },
      { href: "/help", key: "help", icon: CircleHelp },
    ],
  },
];

export default function MorePage() {
  const t = useTranslations("More");
  const setPaletteOpen = useUiStore((s) => s.setPaletteOpen);
  const whatsNew = useWhatsNewUnseen();

  return (
    <AppShell title={t("title")}>
      <button
        type="button"
        onClick={() => setPaletteOpen(true)}
        className="mb-2 flex min-h-11 w-full items-center gap-2 rounded-xl border border-border bg-card px-3 text-left text-sm text-muted-foreground"
      >
        <Search className="h-4 w-4" />
        {t("searchPlaceholder")}
      </button>
      {GROUPS.map((group) => (
        <section key={group.key} aria-labelledby={`more-${group.key}`}>
          <h2 id={`more-${group.key}`} className="mb-2 mt-5 text-xs font-semibold text-muted-foreground">
            {t(group.key as "groupMoney")}
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {group.tiles.map(({ href, key, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-start gap-3 rounded-xl border border-border bg-card p-3.5 transition-colors hover:border-primary/60"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2 font-semibold">
                    {t(key as "reports")}
                    {key === "help" && whatsNew && (
                      <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">{t("new")}</span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {t(`${key}Desc` as "reportsDesc")}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </AppShell>
  );
}
