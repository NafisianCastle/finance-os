export interface PaceInput {
  /** Money in cash, wallets and bank accounts right now (credit cards excluded). */
  liquidPoisha: number;
  /** Payments you are due to make before the end of the month. */
  billsDuePoisha: number;
  /** Money set aside for goals this month (0 when not tracked). */
  goalReservePoisha?: number;
  /** Days left in the month including today (>= 1). */
  daysLeft: number;
}

export interface PaceResult {
  /** What is free to spend after bills and goals (never below 0). */
  freePoisha: number;
  /** Free money divided by the days left. */
  dailyPoisha: number;
  /** True when bills and goals already exceed what you have. */
  shortfall: boolean;
}

/**
 * "Safe to spend per day": (liquid - bills due - goal reserve) / days left.
 * Shown as a pace rather than a countdown so it reads as guidance.
 */
export function computePace(input: PaceInput): PaceResult {
  const days = Math.max(1, Math.floor(input.daysLeft));
  const raw = input.liquidPoisha - input.billsDuePoisha - (input.goalReservePoisha ?? 0);
  const free = Math.max(0, raw);
  return { freePoisha: free, dailyPoisha: Math.floor(free / days), shortfall: raw < 0 };
}

/** Days left in the month for `now`, including today. */
export function daysLeftInMonth(now: Date): number {
  const last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return last - now.getDate() + 1;
}
