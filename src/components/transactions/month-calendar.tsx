"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buildMonthGrid } from "@/lib/dates";
import { localeWithDigits } from "@/lib/digits";
import { useCurrencyFormatter } from "@/hooks/use-currency-formatter";
import { cn } from "@/lib/utils";

/**
 * Month grid showing daily spending as shaded cells. Tapping a day selects it
 * (tap again to clear); the shade scales with that day's spend relative to the
 * month's biggest day, and every cell also carries its amount for screen readers.
 */
export function MonthCalendar({
  ym,
  onMonthChange,
  spentByDay,
  selected,
  onSelect,
}: {
  ym: string;
  onMonthChange: (ym: string) => void;
  spentByDay: Map<string, number>;
  selected: string | null;
  onSelect: (ymd: string | null) => void;
}) {
  const t = useTranslations("Transactions");
  const locale = useLocale();
  const { format, formatCompact, digits } = useCurrencyFormatter();
  const [year, month] = ym.split("-").map(Number);
  const weeks = useMemo(() => buildMonthGrid(year, month), [year, month]);
  const loc = localeWithDigits(locale, digits);
  const max = Math.max(1, ...weeks.flat().map((d) => (d ? (spentByDay.get(d) ?? 0) : 0)));
  const monthLabel = new Intl.DateTimeFormat(loc, { month: "long", year: "numeric" }).format(new Date(year, month - 1, 1));
  const weekdayFmt = new Intl.DateTimeFormat(loc, { weekday: "short" });
  const weekdays = Array.from({ length: 7 }, (_, i) => weekdayFmt.format(new Date(2026, 10, 1 + i)));
  const dayFmt = new Intl.NumberFormat(loc);
  const shift = (delta: number) => {
    const d = new Date(year, month - 1 + delta, 1);
    onMonthChange(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  };

  return (
    <section aria-label={t("calendar")} className="rounded-2xl border border-border bg-card p-3">
      <div className="mb-2 flex items-center gap-1">
        <button type="button" aria-label={t("previousMonth")} onClick={() => shift(-1)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p className="flex-1 text-center font-semibold" aria-live="polite">{monthLabel}</p>
        <button type="button" aria-label={t("nextMonth")} onClick={() => shift(1)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
        {weekdays.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {weeks.flat().map((d, i) => {
          if (!d) return <span key={i} />;
          const spent = spentByDay.get(d) ?? 0;
          const level = spent > 0 ? 0.12 + (spent / max) * 0.6 : 0;
          const isSel = selected === d;
          return (
            <button
              key={d}
              type="button"
              aria-pressed={isSel}
              aria-label={`${dayFmt.format(Number(d.slice(8)))}: ${spent > 0 ? format(spent) : t("noSpending")}`}
              onClick={() => onSelect(isSel ? null : d)}
              className={cn(
                "flex min-h-12 flex-col items-center justify-center rounded-lg border text-xs",
                isSel ? "border-primary ring-2 ring-primary" : "border-transparent",
              )}
              style={{ backgroundColor: level ? `oklch(var(--primary) / ${level})` : "oklch(var(--muted))" }}
            >
              <span className="font-semibold">{dayFmt.format(Number(d.slice(8)))}</span>
              {spent > 0 && <span className="hidden text-[10px] sm:block">{formatCompact(spent)}</span>}
            </button>
          );
        })}
      </div>
    </section>
  );
}
