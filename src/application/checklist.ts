export type ChecklistId = "balances" | "wallet" | "expense" | "budget" | "sync";

export interface ChecklistInput {
  accounts: { balancePoisha: number; type: number }[];
  expenseCount: number;
  /** Budgets set for the current month. */
  budgetCount: number;
  signedIn: boolean;
  /** User tapped "My balances are 0". */
  zeroBalancesConfirmed: boolean;
}

export interface ChecklistItem {
  id: ChecklistId;
  done: boolean;
}

/** The get-started checklist, derived from data the app already stores (nothing extra is synced). */
export function computeChecklist(input: ChecklistInput): ChecklistItem[] {
  return [
    {
      id: "balances",
      done: input.zeroBalancesConfirmed || input.accounts.some((a) => a.balancePoisha !== 0),
    },
    { id: "wallet", done: input.accounts.some((a) => a.type === 3) },
    { id: "expense", done: input.expenseCount > 0 },
    { id: "budget", done: input.budgetCount > 0 },
    { id: "sync", done: input.signedIn },
  ];
}

export function checklistProgress(items: ChecklistItem[]): { done: number; total: number } {
  return { done: items.filter((i) => i.done).length, total: items.length };
}
