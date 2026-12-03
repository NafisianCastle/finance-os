import { describe, expect, it } from "vitest";
import { pickHint, type HintContext } from "@/application/hints";

const base: HintContext = {
  txCount: 0,
  expenseCount: 0,
  daysSinceFirstTx: null,
  budgetCount: 0,
  duePlanCount: 0,
  offline: false,
  bangla: false,
};

describe("pickHint", () => {
  it("shows nothing for a brand new user", () => {
    expect(pickHint(base, new Set())).toBeNull();
  });

  it("triggers each hint from the right condition", () => {
    expect(pickHint({ ...base, offline: true }, new Set())).toBe("offline");
    expect(pickHint({ ...base, duePlanCount: 1 }, new Set())).toBe("upcoming-due");
    expect(pickHint({ ...base, budgetCount: 1 }, new Set())).toBe("budget-pace");
    expect(pickHint({ ...base, expenseCount: 5 }, new Set())).toBe("impulse");
    expect(pickHint({ ...base, txCount: 10 }, new Set())).toBe("reports");
    expect(pickHint({ ...base, txCount: 2, daysSinceFirstTx: 7 }, new Set())).toBe("reports");
    expect(pickHint({ ...base, bangla: true }, new Set())).toBe("digits");
  });

  it("does not trigger early", () => {
    expect(pickHint({ ...base, expenseCount: 4, txCount: 9, daysSinceFirstTx: 6 }, new Set())).toBeNull();
  });

  it("skips seen hints and falls through to the next one", () => {
    const ctx = { ...base, offline: true, budgetCount: 2 };
    expect(pickHint(ctx, new Set(["offline"]))).toBe("budget-pace");
    expect(pickHint(ctx, new Set(["offline", "budget-pace"]))).toBeNull();
  });

  it("prefers the higher priority hint when several apply", () => {
    expect(pickHint({ ...base, offline: true, expenseCount: 9 }, new Set())).toBe("offline");
  });
});
