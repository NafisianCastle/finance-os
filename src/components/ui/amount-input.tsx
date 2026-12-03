"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { isPartialAmount, normalizeAmountText } from "@/lib/digits";

/** Upper bound for a single money amount (BDT). Keeps totals/displays from overflowing the UI. */
export const MAX_AMOUNT = 999_999_999_999.99;

function sanitizeAmount(raw: string, max: number): string | null {
  const text = normalizeAmountText(raw);
  if (text === "") return "";
  if (!isPartialAmount(text)) return null;
  const num = Number(text);
  if (Number.isNaN(num)) return "";
  if (num > max) return String(max);
  return text;
}

type AmountInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange" | "value"> & {
  value: string;
  onChange: (value: string) => void;
  max?: number;
};

/**
 * Text input (not type=number) so Bangla digits, pasted "৳1,200" and grouping
 * commas are accepted. Emits a clean Latin-digit string with at most two
 * decimals.
 */
export const AmountInput = React.forwardRef<HTMLInputElement, AmountInputProps>(
  ({ value, onChange, max = MAX_AMOUNT, ...props }, ref) => (
    <Input
      ref={ref}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={value}
      onChange={(e) => {
        const next = sanitizeAmount(e.target.value, max);
        if (next !== null) onChange(next);
      }}
      {...props}
    />
  )
);
AmountInput.displayName = "AmountInput";
