import { describe, expect, it } from "vitest";
import { buildMonthGrid, localYmd } from "@/lib/dates";

describe("buildMonthGrid", () => {
  it("pads with nulls and keeps whole weeks (Nov 2026 starts on a Sunday)", () => {
    const weeks = buildMonthGrid(2026, 11);
    expect(weeks[0][0]).toBe("2026-11-01");
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks.flat().filter(Boolean)).toHaveLength(30);
    expect(weeks[weeks.length - 1].filter(Boolean).pop()).toBe("2026-11-30");
  });

  it("leaves leading blanks when the month starts mid-week (Dec 2026 starts on a Tuesday)", () => {
    const weeks = buildMonthGrid(2026, 12);
    expect(weeks[0].slice(0, 2)).toEqual([null, null]);
    expect(weeks[0][2]).toBe("2026-12-01");
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
  });

  it("handles leap-year February", () => {
    expect(buildMonthGrid(2028, 2).flat().filter(Boolean)).toHaveLength(29);
  });
});

describe("localYmd", () => {
  it("steps back and forward by whole days", () => {
    const from = new Date(2026, 11, 2);
    expect(localYmd(0, from)).toBe("2026-12-02");
    expect(localYmd(2, from)).toBe("2026-11-30");
    expect(localYmd(-30, from)).toBe("2027-01-01");
  });
});
