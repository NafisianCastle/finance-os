/** Pure money calculators behind the public /tools pages. Amounts are in taka (major units). */

/** Nisab in bhori (1 bhori = 11.664 g): 7.5 bhori of gold (87.48 g) or 52.5 bhori of silver (612.36 g). */
export const NISAB_BHORI = { gold: 7.5, silver: 52.5 } as const;
export const ZAKAT_RATE = 0.025;

export type ZakatInput = {
  /** Cash, bank and mobile wallet balances, investments, business stock and money owed to you. */
  assets: number;
  /** Debts and bills due now. */
  debts: number;
  nisabMetal: keyof typeof NISAB_BHORI;
  /** Current price of one bhori of the chosen metal. */
  pricePerBhori: number;
};

export function zakat({ assets, debts, nisabMetal, pricePerBhori }: ZakatInput) {
  const net = Math.max(0, assets - debts);
  const nisab = NISAB_BHORI[nisabMetal] * pricePerBhori;
  const due = nisab > 0 && net >= nisab;
  return { net, nisab, due, amount: due ? net * ZAKAT_RATE : 0 };
}

/** Monthly instalment of a loan with interest charged monthly on the remaining balance (reducing balance). */
export function emi(principal: number, annualRatePercent: number, months: number) {
  if (principal <= 0 || months <= 0) return { monthly: 0, totalInterest: 0, totalPayment: 0 };
  const r = annualRatePercent / 12 / 100;
  const monthly = r === 0 ? principal / months : (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1);
  const totalPayment = monthly * months;
  return { monthly, totalInterest: totalPayment - principal, totalPayment };
}

/** Amount to save each month to reach a goal, with an optional yearly return compounded monthly. */
export function savingsGoal(goal: number, saved: number, months: number, annualReturnPercent: number) {
  if (months <= 0) return { monthly: 0 };
  const r = annualReturnPercent / 12 / 100;
  const growth = (1 + r) ** months;
  const remaining = goal - saved * growth;
  if (remaining <= 0) return { monthly: 0 };
  return { monthly: r === 0 ? remaining / months : (remaining * r) / (growth - 1) };
}
