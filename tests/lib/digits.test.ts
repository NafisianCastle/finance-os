import { describe, expect, it } from "vitest";
import { isPartialAmount, normalizeAmountText, toBanglaDigits, toLatinDigits } from "@/lib/digits";

describe("digits", () => {
  it("maps between digit systems", () => {
    expect(toLatinDigits("১২,৩৪৫")).toBe("12,345");
    expect(toBanglaDigits(1230.5)).toBe("১২৩০.৫");
  });

  it("normalizes typed and pasted amounts", () => {
    expect(normalizeAmountText("৳১,২০০")).toBe("1200");
    expect(normalizeAmountText("1,23,456.50")).toBe("123456.50");
    expect(normalizeAmountText("৪৫০.৫০")).toBe("450.50");
    expect(normalizeAmountText("12 Tk")).toBe("12");
    expect(normalizeAmountText("abc")).toBe("");
    expect(normalizeAmountText("1.2.3")).toBe("1.23");
  });

  it("accepts partial amounts with up to two decimals", () => {
    expect(isPartialAmount("")).toBe(true);
    expect(isPartialAmount("12.")).toBe(true);
    expect(isPartialAmount("12.5")).toBe(true);
    expect(isPartialAmount("12.555")).toBe(false);
  });
});
