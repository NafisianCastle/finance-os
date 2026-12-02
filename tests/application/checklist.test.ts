import { describe, expect, it } from "vitest";
import { checklistProgress, computeChecklist } from "@/application/checklist";

const base = { accounts: [], expenseCount: 0, budgetCount: 0, signedIn: false, zeroBalancesConfirmed: false };

describe("computeChecklist", () => {
  it("starts with nothing done for a brand new user", () => {
    const items = computeChecklist({ ...base, accounts: [{ balancePoisha: 0, type: 1 }] });
    expect(items.map((i) => i.done)).toEqual([false, false, false, false, false]);
    expect(checklistProgress(items)).toEqual({ done: 0, total: 5 });
  });

  it("ticks balances once any account has money, or the user confirms zero", () => {
    expect(computeChecklist({ ...base, accounts: [{ balancePoisha: 5_000, type: 1 }] })[0].done).toBe(true);
    expect(computeChecklist({ ...base, accounts: [{ balancePoisha: 0, type: 1 }], zeroBalancesConfirmed: true })[0].done).toBe(true);
  });

  it("derives wallet, expense, budget and sync from data", () => {
    const items = computeChecklist({
      accounts: [{ balancePoisha: 0, type: 3 }],
      expenseCount: 2,
      budgetCount: 1,
      signedIn: true,
      zeroBalancesConfirmed: false,
    });
    expect(items.map((i) => [i.id, i.done])).toEqual([
      ["balances", false],
      ["wallet", true],
      ["expense", true],
      ["budget", true],
      ["sync", true],
    ]);
  });
});
