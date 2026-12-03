import { describe, it, expect } from "vitest";
import {
  getCurrencyDigits,
  majorToMinorUnits,
  minorUnitsToMajor,
  formatMoney,
  formatCompact,
} from "@/lib/money";

describe("getCurrencyDigits", () => {
  it("returns 2 for BDT/USD", () => {
    expect(getCurrencyDigits("BDT")).toBe(2);
    expect(getCurrencyDigits("USD")).toBe(2);
  });

  it("returns 0 for JPY", () => {
    expect(getCurrencyDigits("JPY")).toBe(0);
  });

  it("falls back to 2 for an invalid currency code", () => {
    expect(getCurrencyDigits("NOT_A_CURRENCY")).toBe(2);
  });
});

describe("majorToMinorUnits / minorUnitsToMajor", () => {
  it("round-trips a 2-decimal currency", () => {
    expect(majorToMinorUnits(123.45, "BDT")).toBe(12345);
    expect(minorUnitsToMajor(12345, "BDT")).toBe(123.45);
  });

  it("round-trips a 0-decimal currency", () => {
    expect(majorToMinorUnits(500, "JPY")).toBe(500);
    expect(minorUnitsToMajor(500, "JPY")).toBe(500);
  });

  it("rounds fractional minor units instead of truncating", () => {
    // 19.999 BDT -> 1999.9 poisha, must round not floor
    expect(majorToMinorUnits(19.999, "BDT")).toBe(2000);
  });

  it("handles zero and negative amounts", () => {
    expect(majorToMinorUnits(0, "BDT")).toBe(0);
    expect(majorToMinorUnits(-50, "BDT")).toBe(-5000);
    expect(minorUnitsToMajor(-5000, "BDT")).toBe(-50);
  });
});

describe("formatMoney", () => {
  it("puts the taka sign first and uses lakh grouping", () => {
    expect(formatMoney(12_345_600, "BDT", "en")).toBe("৳1,23,456");
    expect(formatMoney(-12_345_600, "BDT", "en")).toBe("-৳1,23,456");
    expect(formatMoney(150_000, "BDT", "en-US")).toBe("৳1,500");
  });

  it("hides .00 on whole amounts but keeps poisha otherwise", () => {
    expect(formatMoney(150_000, "BDT", "en")).toBe("৳1,500");
    expect(formatMoney(150_050, "BDT", "en")).toBe("৳1,500.50");
    expect(formatMoney(150_000, "BDT", "en", { fraction: "always" })).toBe("৳1,500.00");
  });

  it("formats zero", () => {
    expect(formatMoney(0, "BDT", "en")).toBe("৳0");
  });

  it("uses Bangla digits for a Bangla UI by default, and honours the digits option", () => {
    expect(formatMoney(12_345_600, "BDT", "bn")).toBe("৳১,২৩,৪৫৬");
    expect(formatMoney(12_345_600, "BDT", "bn", { digits: "latn" })).toBe("৳1,23,456");
    expect(formatMoney(12_345_600, "BDT", "en", { digits: "beng" })).toBe("৳১,২৩,৪৫৬");
  });

  it("keeps the UI locale grouping for other currencies", () => {
    expect(formatMoney(123_456_700, "USD", "en-US")).toBe("$1,234,567");
    expect(formatMoney(500, "JPY", "en-US")).toBe("¥500");
  });
});

describe("formatCompact", () => {
  it("uses crore, lakh and thousand for taka", () => {
    expect(formatCompact(majorToMinorUnits(12_000_000, "BDT"), "BDT", "en")).toBe("৳1.2Cr");
    expect(formatCompact(majorToMinorUnits(350_000, "BDT"), "BDT", "en")).toBe("৳3.5L");
    expect(formatCompact(majorToMinorUnits(4_200, "BDT"), "BDT", "en")).toBe("৳4.2k");
  });

  it("uses Bangla suffixes and digits when asked", () => {
    expect(formatCompact(majorToMinorUnits(350_000, "BDT"), "BDT", "bn")).toBe("৳৩.৫লা");
    expect(formatCompact(majorToMinorUnits(12_000_000, "BDT"), "BDT", "bn")).toBe("৳১.২কো");
  });

  it("uses millions for non-South-Asian currencies", () => {
    expect(formatCompact(majorToMinorUnits(2_500_000, "USD"), "USD", "en-US")).toBe("$2.5M");
  });

  it("falls back to full formatMoney below 1000", () => {
    const compact = formatCompact(majorToMinorUnits(500, "BDT"), "BDT", "en");
    expect(compact).toBe(formatMoney(majorToMinorUnits(500, "BDT"), "BDT", "en"));
  });

  it("compacts negative amounts by magnitude with the sign first", () => {
    expect(formatCompact(majorToMinorUnits(-3_000, "BDT"), "BDT", "en")).toBe("-৳3.0k");
  });
});
