import { describe, expect, it } from "vitest";
import { emi, savingsGoal, zakat } from "@/lib/calculators";

describe("zakat", () => {
  it("is 2.5% of net assets at or above nisab", () => {
    // Silver nisab: 52.5 bhori × ৳2,000 = ৳105,000
    const r = zakat({ assets: 500_000, debts: 100_000, nisabMetal: "silver", pricePerBhori: 2_000 });
    expect(r.nisab).toBe(105_000);
    expect(r.due).toBe(true);
    expect(r.amount).toBe(10_000);
  });

  it("is not due below nisab", () => {
    const r = zakat({ assets: 500_000, debts: 0, nisabMetal: "gold", pricePerBhori: 100_000 });
    expect(r.nisab).toBe(750_000);
    expect(r.due).toBe(false);
    expect(r.amount).toBe(0);
  });

  it("is not due when no metal price is given", () => {
    expect(zakat({ assets: 1_000, debts: 0, nisabMetal: "gold", pricePerBhori: 0 }).due).toBe(false);
  });
});

describe("emi", () => {
  it("matches the standard reducing-balance formula", () => {
    // ৳100,000 at 12% a year over 12 months ≈ ৳8,884.88 a month
    const r = emi(100_000, 12, 12);
    expect(r.monthly).toBeCloseTo(8_884.88, 2);
    expect(r.totalInterest).toBeCloseTo(6_618.55, 1);
  });

  it("splits evenly at 0% interest", () => {
    expect(emi(120_000, 0, 12).monthly).toBe(10_000);
  });
});

describe("savingsGoal", () => {
  it("splits the gap evenly with no return", () => {
    expect(savingsGoal(100_000, 40_000, 12, 0).monthly).toBe(5_000);
  });

  it("needs less each month when savings earn a return", () => {
    expect(savingsGoal(100_000, 0, 12, 6).monthly).toBeLessThan(100_000 / 12);
  });

  it("is zero when the goal is already reached", () => {
    expect(savingsGoal(50_000, 60_000, 12, 0).monthly).toBe(0);
  });
});
