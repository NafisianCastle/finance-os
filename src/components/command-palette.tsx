"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { Dialog } from "radix-ui";
import { ArrowRight, Plus, Receipt, Search, Target, User } from "lucide-react";
import { getDb } from "@/infrastructure/db/dexie/database";
import { scoped } from "@/infrastructure/db/dexie/helpers";
import { useCategoryName } from "@/hooks/use-category-name";
import { useCurrencyFormatter } from "@/hooks/use-currency-formatter";
import { normalizeAmountText } from "@/lib/digits";
import { searchRegistry, type RegistryAction } from "@/lib/feature-registry";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import { useUiStore } from "@/store/ui-store";

type GroupId = "actions" | "features" | "settings" | "transactions" | "people" | "plans";
interface Item {
  key: string;
  group: GroupId;
  label: string;
  sub?: string;
  icon: "plus" | "go" | "tx" | "person" | "plan";
  run: () => void;
}

const GROUP_ORDER: GroupId[] = ["actions", "features", "settings", "transactions", "people", "plans"];

function Glyph({ icon }: { icon: Item["icon"] }) {
  const cls = "h-4 w-4";
  if (icon === "plus") return <Plus className={cls} />;
  if (icon === "tx") return <Receipt className={cls} />;
  if (icon === "person") return <User className={cls} />;
  if (icon === "plan") return <Target className={cls} />;
  return <ArrowRight className={cls} />;
}

/**
 * Global search and feature finder (Ctrl/Cmd+K, "/" outside text fields, or
 * the header search button). Runs entirely against local data, so it works
 * offline. Full-screen on phones, a centered palette from 768px up.
 */
export function CommandPalette() {
  const t = useTranslations("Search");
  const router = useRouter();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const categoryName = useCategoryName();
  const { format } = useCurrencyFormatter();
  const open = useUiStore((s) => s.paletteOpen);
  const setOpen = useUiStore((s) => s.setPaletteOpen);
  const openQuickAdd = useUiStore((s) => s.openQuickAdd);
  const startTour = useUiStore((s) => s.startTour);
  const toggleHideAmounts = useAppStore((s) => s.toggleHideAmounts);
  const userId = useAppStore((s) => s.userId);
  const groupId = useAppStore((s) => s.groupId);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [dataItems, setDataItems] = useState<Item[]>([]);
  const listRef = useRef<HTMLDivElement>(null);

  // Global shortcuts.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = document.activeElement as HTMLElement | null;
      const typing = !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!useUiStore.getState().paletteOpen);
      } else if (e.key === "/" && !typing && !useUiStore.getState().paletteOpen) {
        e.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  function close() {
    setOpen(false);
    setQuery("");
    setActive(0);
  }

  function go(route: string) {
    close();
    router.push(route);
  }

  function runAction(action: RegistryAction) {
    close();
    if (action === "add-expense") openQuickAdd();
    else if (action === "add-income") openQuickAdd({ type: "income" });
    else if (action === "add-transfer") openQuickAdd({ type: "transfer" });
    else if (action === "replay-tour") {
      router.push("/dashboard");
      startTour();
    } else if (action === "hide-amounts") toggleHideAmounts();
    else if (action === "toggle-dark") setTheme((resolvedTheme ?? theme) === "dark" ? "light" : "dark");
  }

  // Data results (transactions, people, goals and budgets) for queries of 2+ characters.
  useEffect(() => {
    if (!open || !userId || query.trim().length < 2) return;
    let cancelled = false;
    const q = query.trim().toLowerCase();
    const qn = normalizeAmountText(query);
    (async () => {
      const db = getDb();
      const [txs, debts, loans, held, plans, goals] = await Promise.all([
        scoped(db.transactions, userId, groupId).toArray(),
        scoped(db.debts, userId, groupId).toArray(),
        scoped(db.loansGiven, userId, groupId).toArray(),
        scoped(db.heldLiabilities, userId, groupId).toArray(),
        scoped(db.plannedPayments, userId, groupId).toArray(),
        scoped(db.goals, userId, groupId).toArray(),
      ]);
      const out: Item[] = [];
      txs
        .filter((x) => `${x.merchant ?? ""} ${x.note ?? ""} ${categoryName(x.categoryId)}`.toLowerCase().includes(q) || (qn !== "" && String(x.amountPoisha / 100).includes(qn)))
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5)
        .forEach((x) =>
          out.push({ key: `tx-${x.id}`, group: "transactions", icon: "tx", label: x.merchant || categoryName(x.categoryId), sub: `${format(x.amountPoisha)} · ${x.date}`, run: () => go(`/transactions/${x.id}`) }),
        );
      const people: [string, string, string, string][] = [
        ...debts.map((d): [string, string, string, string] => [d.lender, "debtOf", "/debt", `debt-${d.id}`]),
        ...loans.map((d): [string, string, string, string] => [d.borrower, "loanOf", "/loans-given", `loan-${d.id}`]),
        ...held.map((d): [string, string, string, string] => [d.owner, "heldOf", "/liabilities", `held-${d.id}`]),
        ...plans.filter((p) => p.counterparty).map((p): [string, string, string, string] => [p.counterparty as string, "upcomingOf", "/plan/upcoming", `plan-${p.id}`]),
      ];
      people
        .filter(([name]) => name.toLowerCase().includes(q))
        .slice(0, 5)
        .forEach(([name, kind, route, key]) => out.push({ key, group: "people", icon: "person", label: name, sub: t(kind as "debtOf"), run: () => go(route) }));
      goals
        .filter((g) => g.name.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((g) => out.push({ key: `goal-${g.id}`, group: "plans", icon: "plan", label: g.name, run: () => go("/plan/goals") }));
      if (!cancelled) setDataItems(out);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- go/close are stable enough; re-running per render would refetch
  }, [open, query, userId, groupId]);

  const items = useMemo<Item[]>(() => {
    const hits = searchRegistry(query, (id) => t(`l_${id}` as "l_home"));
    const reg: Item[] = hits.map(({ entry, label }) => ({
      key: `reg-${entry.id}`,
      group: entry.group,
      label,
      icon: entry.action?.startsWith("add") ? "plus" : "go",
      run: () => (entry.action ? runAction(entry.action) : go(entry.route as string)),
    }));
    const data = query.trim().length >= 2 ? dataItems : [];
    return [...reg, ...data].sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runAction/go close over stable setters
  }, [query, dataItems, t]);

  const amountOnly = /^\d+(\.\d{1,2})?$/.test(normalizeAmountText(query)) && normalizeAmountText(query) !== "";
  const safeActive = Math.min(active, Math.max(0, items.length - 1));

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${safeActive}"]`)?.scrollIntoView({ block: "nearest" });
  }, [safeActive]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive(Math.min(items.length - 1, safeActive + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(Math.max(0, safeActive - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (items[safeActive]) items[safeActive].run();
      else if (amountOnly) {
        close();
        openQuickAdd({ amount: normalizeAmountText(query) });
      }
    }
  }

  let lastGroup: GroupId | null = null;
  return (
    <Dialog.Root open={open} onOpenChange={(o) => (o ? setOpen(true) : close())}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[110] bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content
          className="fixed inset-0 z-[120] flex flex-col bg-card outline-none md:inset-auto md:left-1/2 md:top-[8vh] md:max-h-[70vh] md:w-full md:max-w-xl md:-translate-x-1/2 md:rounded-2xl md:border md:border-border md:shadow-2xl"
        >
          <Dialog.Title className="sr-only">{t("title")}</Dialog.Title>
          <Dialog.Description className="sr-only">{t("hint")}</Dialog.Description>
          <div className="flex items-center gap-2 border-b border-border px-3">
            <Search className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
            <input
              autoFocus
              role="combobox"
              aria-expanded
              aria-controls="palette-list"
              aria-activedescendant={items[safeActive] ? `palette-opt-${safeActive}` : undefined}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              placeholder={t("placeholder")}
              className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none"
            />
            <Dialog.Close className="min-h-11 shrink-0 px-2 text-sm font-medium text-primary md:hidden">{t("close")}</Dialog.Close>
          </div>
          <div ref={listRef} id="palette-list" role="listbox" aria-label={t("title")} className="flex-1 overflow-y-auto p-2">
            {items.length === 0 ? (
              <div className="px-3 py-8 text-center">
                <p className="font-medium">{t("noMatchTitle", { query })}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t("noMatchBody")}</p>
                {amountOnly && (
                  <button
                    type="button"
                    className="mt-4 min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                    onClick={() => {
                      close();
                      openQuickAdd({ amount: normalizeAmountText(query) });
                    }}
                  >
                    {t("addAsExpense", { amount: normalizeAmountText(query) })}
                  </button>
                )}
              </div>
            ) : (
              items.map((item, idx) => {
                const header = item.group !== lastGroup;
                lastGroup = item.group;
                return (
                  <div key={item.key} role="presentation">
                    {header && (
                      <p className="px-2 pb-1 pt-3 text-xs font-semibold text-muted-foreground">{t(`g_${item.group}` as "g_actions")}</p>
                    )}
                    <button
                      type="button"
                      role="option"
                      id={`palette-opt-${idx}`}
                      data-idx={idx}
                      aria-selected={idx === safeActive}
                      onMouseMove={() => setActive(idx)}
                      onClick={item.run}
                      className={cn(
                        "flex min-h-11 w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left",
                        idx === safeActive && "bg-muted outline outline-2 -outline-offset-2 outline-primary",
                      )}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Glyph icon={item.icon} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{item.label}</span>
                        {item.sub && <span className="block truncate text-xs text-muted-foreground">{item.sub}</span>}
                      </span>
                    </button>
                  </div>
                );
              })
            )}
          </div>
          <p className="hidden border-t border-border px-4 py-2 text-xs text-muted-foreground md:block">{t("hint")}</p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
