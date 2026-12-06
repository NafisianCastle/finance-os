import { describe, expect, it } from "vitest";
import { resolveLocale } from "@/i18n/config";

describe("resolveLocale", () => {
  it("prefers the URL locale over the cookie", () => {
    expect(resolveLocale("bn", "en")).toBe("bn");
  });

  it("uses the cookie when the URL has no locale", () => {
    expect(resolveLocale(null, "bn")).toBe("bn");
  });

  it("ignores unknown values and falls back to English", () => {
    expect(resolveLocale("fr", "de")).toBe("en");
    expect(resolveLocale(undefined, undefined)).toBe("en");
  });
});
