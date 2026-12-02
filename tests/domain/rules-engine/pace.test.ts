import { describe, expect, it } from "vitest";
import { computePace, daysLeftInMonth } from "@/domain/rules-engine/pace.rules";

describe("computePace", () => {
  it("divides free money by the days left", () => {
    const r = computePace({ liquidPoisha: 1_000_000, billsDuePoisha: 200_000, goalReservePoisha: 100_000, daysLeft: 10 });
    expect(r.freePoisha).toBe(700_000);
    expect(r.dailyPoisha).toBe(70_000);
    expect(r.shortfall).toBe(false);
  });

  it("flags a shortfall and never goes negative", () => {
    const r = computePace({ liquidPoisha: 100_000, billsDuePoisha: 300_000, daysLeft: 5 });
    expect(r).toEqual({ freePoisha: 0, dailyPoisha: 0, shortfall: true });
  });

  it("treats zero or fractional days as one day", () => {
    expect(computePace({ liquidPoisha: 5_000, billsDuePoisha: 0, daysLeft: 0 }).dailyPoisha).toBe(5_000);
    expect(computePace({ liquidPoisha: 5_000, billsDuePoisha: 0, daysLeft: 2.9 }).dailyPoisha).toBe(2_500);
  });

  it("counts days left including today", () => {
    expect(daysLeftInMonth(new Date(2026, 10, 24))).toBe(7);
    expect(daysLeftInMonth(new Date(2026, 10, 30))).toBe(1);
    expect(daysLeftInMonth(new Date(2028, 1, 1))).toBe(29);
  });
});
