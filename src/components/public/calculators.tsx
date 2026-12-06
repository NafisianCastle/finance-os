"use client";

import { AmountInput } from "@/components/ui/amount-input";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import type { ToolSlug } from "@/content/tools";
import { emi, savingsGoal, zakat } from "@/lib/calculators";
import { formatMoney, majorToMinorUnits } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useId, useState } from "react";

type Labels = Record<string, string>;

/** Interactive calculator for a /tools page. Starts with the worked example from the page's summary. */
export function Calculator({ slug, labels, locale }: { slug: ToolSlug; labels: Labels; locale: string }) {
  // Whole taka: paisa adds noise to estimates like these.
  const money = (amount: number) => formatMoney(majorToMinorUnits(Math.round(amount), "BDT"), "BDT", locale);
  if (slug === "zakat-calculator") return <ZakatCalculator labels={labels} money={money} />;
  if (slug === "emi-calculator") return <EmiCalculator labels={labels} money={money} />;
  return <SavingsGoalCalculator labels={labels} money={money} />;
}

type Props = { labels: Labels; money: (amount: number) => string };

const num = (value: string) => Number(value) || 0;

function Field({
  label,
  value,
  onChange,
  max,
  prefix = "৳",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max?: number;
  prefix?: string;
}) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        {prefix && <span className="text-muted-foreground">{prefix}</span>}
        <AmountInput id={id} value={value} onChange={onChange} max={max} />
      </div>
    </div>
  );
}

function Result({ rows }: { rows: { label: string; value: string; strong?: boolean }[] }) {
  return (
    <dl className="space-y-2 rounded-xl bg-muted/50 p-4" aria-live="polite">
      {rows.map((row) => (
        <div key={row.label} className="flex items-baseline justify-between gap-4">
          <dt className="text-sm text-muted-foreground">{row.label}</dt>
          <dd className={cn("tabular-nums", row.strong && "text-xl font-semibold text-primary")}>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <Card className="mt-8">
      <CardContent className="grid gap-6 p-4 sm:grid-cols-2 sm:p-6">{children}</CardContent>
    </Card>
  );
}

function ZakatCalculator({ labels, money }: Props) {
  const [cash, setCash] = useState("500000");
  const [metals, setMetals] = useState("");
  const [investments, setInvestments] = useState("");
  const [business, setBusiness] = useState("");
  const [debts, setDebts] = useState("");
  const [metal, setMetal] = useState<"silver" | "gold">("silver");
  const [price, setPrice] = useState("");

  const r = zakat({
    assets: num(cash) + num(metals) + num(investments) + num(business),
    debts: num(debts),
    nisabMetal: metal,
    pricePerBhori: num(price),
  });

  return (
    <Shell>
      <div className="space-y-4">
        <Field label={labels.cash} value={cash} onChange={setCash} />
        <Field label={labels.metals} value={metals} onChange={setMetals} />
        <Field label={labels.investments} value={investments} onChange={setInvestments} />
        <Field label={labels.business} value={business} onChange={setBusiness} />
        <Field label={labels.debts} value={debts} onChange={setDebts} />
      </div>
      <div className="space-y-4">
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{labels.nisabMetal}</legend>
          {(["silver", "gold"] as const).map((m) => (
            <label key={m} className="flex items-center gap-2 text-sm">
              <input type="radio" name="nisab" checked={metal === m} onChange={() => setMetal(m)} />
              {labels[m]}
            </label>
          ))}
        </fieldset>
        <Field label={labels.pricePerBhori} value={price} onChange={setPrice} />
        <Result
          rows={[
            { label: labels.net, value: money(r.net) },
            { label: labels.nisab, value: r.nisab > 0 ? money(r.nisab) : "–" },
            r.nisab === 0
              ? { label: labels.zakat, value: labels.enterPrice }
              : r.due
                ? { label: labels.zakat, value: money(r.amount), strong: true }
                : { label: labels.zakat, value: labels.notDue },
          ]}
        />
      </div>
    </Shell>
  );
}

function EmiCalculator({ labels, money }: Props) {
  const [principal, setPrincipal] = useState("100000");
  const [rate, setRate] = useState("12");
  const [months, setMonths] = useState("12");
  const r = emi(num(principal), num(rate), Math.round(num(months)));

  return (
    <Shell>
      <div className="space-y-4">
        <Field label={labels.principal} value={principal} onChange={setPrincipal} />
        <Field label={labels.rate} value={rate} onChange={setRate} max={100} prefix="" />
        <Field label={labels.months} value={months} onChange={setMonths} max={600} prefix="" />
      </div>
      <Result
        rows={[
          { label: labels.monthly, value: money(r.monthly), strong: true },
          { label: labels.totalInterest, value: money(r.totalInterest) },
          { label: labels.totalPayment, value: money(r.totalPayment) },
        ]}
      />
    </Shell>
  );
}

function SavingsGoalCalculator({ labels, money }: Props) {
  const [goal, setGoal] = useState("100000");
  const [saved, setSaved] = useState("40000");
  const [months, setMonths] = useState("12");
  const [rate, setRate] = useState("0");
  const r = savingsGoal(num(goal), num(saved), Math.round(num(months)), num(rate));
  const reached = num(goal) > 0 && num(saved) >= num(goal);

  return (
    <Shell>
      <div className="space-y-4">
        <Field label={labels.goal} value={goal} onChange={setGoal} />
        <Field label={labels.saved} value={saved} onChange={setSaved} />
        <Field label={labels.months} value={months} onChange={setMonths} max={600} prefix="" />
        <Field label={labels.rate} value={rate} onChange={setRate} max={100} prefix="" />
      </div>
      <Result
        rows={[
          reached
            ? { label: labels.monthly, value: labels.reached }
            : { label: labels.monthly, value: money(r.monthly), strong: true },
        ]}
      />
    </Shell>
  );
}
