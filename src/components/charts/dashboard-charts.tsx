"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Cell,
  LabelList,
} from "recharts";

const CATEGORY_COLORS = [
  "oklch(var(--chart-1))",
  "oklch(var(--chart-2))",
  "oklch(var(--chart-3))",
  "oklch(var(--chart-4))",
  "oklch(var(--chart-5))",
];

export function IncomeExpenseTrendChart({
  data,
  format,
  formatCompact,
  incomeLabel,
  expenseLabel,
}: {
  data: { month: string; income: number; expense: number }[];
  format: (minorUnits: number) => string;
  formatCompact: (minorUnits: number) => string;
  incomeLabel?: string;
  expenseLabel?: string;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <XAxis dataKey="month" tick={{ fontSize: 10 }} />
        <YAxis tickFormatter={(v) => formatCompact(v as number)} tick={{ fontSize: 10 }} />
        <Tooltip formatter={(v) => format(Number(v ?? 0))} />
        <Bar dataKey="income" name={incomeLabel} fill="oklch(var(--success))" radius={[4, 4, 0, 0]} />
        <Bar dataKey="expense" name={expenseLabel} fill="oklch(var(--destructive))" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SpendBreakdownChart({
  data,
  format,
  otherLabel,
}: {
  data: { name: string; value: number }[];
  format: (minorUnits: number) => string;
  otherLabel: string;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="name"
          width={90}
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip formatter={(v) => format(Number(v ?? 0))} />
        <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={16}>
          {data.map((entry, i) => (
            <Cell
              key={entry.name}
              fill={
                entry.name === otherLabel
                  ? "oklch(var(--muted-foreground))"
                  : CATEGORY_COLORS[i % CATEGORY_COLORS.length]
              }
            />
          ))}
          <LabelList
            dataKey="value"
            position="right"
            formatter={(v) => format(Number(v ?? 0))}
            style={{ fontSize: 11, fill: "oklch(var(--foreground))" }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
