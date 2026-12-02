"use client";

import { useTranslations } from "next-intl";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { DEFAULT_HOME_ORDER, useAppStore, type HomeBlockId } from "@/store/app-store";

/** Show, hide and reorder the blocks on Home. Saved per device. */
export function HomeCustomizer({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const t = useTranslations("HomeLayout");
  const layout = useAppStore((s) => s.homeLayout);
  const setLayout = useAppStore((s) => s.setHomeLayout);
  // Blocks added in a later version appear at the end instead of vanishing.
  const order: HomeBlockId[] = [...layout.order.filter((id) => DEFAULT_HOME_ORDER.includes(id)), ...DEFAULT_HOME_ORDER.filter((id) => !layout.order.includes(id))];

  const move = (i: number, delta: number) => {
    const next = [...order];
    const j = i + delta;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    setLayout({ ...layout, order: next });
  };
  const toggle = (id: HomeBlockId) =>
    setLayout({
      order,
      hidden: layout.hidden.includes(id) ? layout.hidden.filter((h) => h !== id) : [...layout.hidden, id],
    });

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={t("title")} description={t("description")}>
      <ul className="pt-1">
        {order.map((id, i) => (
          <li key={id} className="flex min-h-14 items-center gap-2 border-t border-border first:border-t-0">
            <Switch checked={!layout.hidden.includes(id)} onCheckedChange={() => toggle(id)} aria-label={t(id)} />
            <span className="flex-1 font-medium">{t(id)}</span>
            <button type="button" aria-label={t("moveUp", { name: t(id) })} disabled={i === 0} onClick={() => move(i, -1)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted disabled:opacity-30">
              <ArrowUp className="h-4 w-4" />
            </button>
            <button type="button" aria-label={t("moveDown", { name: t(id) })} disabled={i === order.length - 1} onClick={() => move(i, 1)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted disabled:opacity-30">
              <ArrowDown className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
      <Button variant="outline" className="mt-3 w-full" onClick={() => setLayout({ order: DEFAULT_HOME_ORDER, hidden: [] })}>
        {t("reset")}
      </Button>
    </Sheet>
  );
}
