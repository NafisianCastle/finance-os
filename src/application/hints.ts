export type HintId = "reports" | "budget-pace" | "upcoming-due" | "impulse" | "offline" | "digits";

export interface HintContext {
  txCount: number;
  expenseCount: number;
  /** Whole days since the oldest transaction, or null when there are none. */
  daysSinceFirstTx: number | null;
  budgetCount: number;
  /** Planned payments that are due today or earlier. */
  duePlanCount: number;
  offline: boolean;
  bangla: boolean;
}

/** Hints in priority order; at most one is shown per session. */
export const HINT_ORDER: HintId[] = ["offline", "upcoming-due", "budget-pace", "impulse", "reports", "digits"];

const CONDITIONS: Record<HintId, (c: HintContext) => boolean> = {
  offline: (c) => c.offline,
  "upcoming-due": (c) => c.duePlanCount >= 1,
  "budget-pace": (c) => c.budgetCount >= 1,
  impulse: (c) => c.expenseCount >= 5,
  reports: (c) => c.txCount >= 10 || (c.daysSinceFirstTx !== null && c.daysSinceFirstTx >= 7),
  digits: (c) => c.bangla,
};

/** First unseen hint whose condition holds, or null. */
export function pickHint(ctx: HintContext, seen: ReadonlySet<string>): HintId | null {
  for (const id of HINT_ORDER) {
    if (!seen.has(id) && CONDITIONS[id](ctx)) return id;
  }
  return null;
}
