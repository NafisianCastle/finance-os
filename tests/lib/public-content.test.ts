import { describe, expect, it } from "vitest";
import { localizedPath } from "@/content/paths";
import { FAQ } from "@/content/faq";
import { GUIDES } from "@/content/guides";

describe("localizedPath", () => {
  it("keeps English paths and prefixes Bangla ones with /bn", () => {
    expect(localizedPath("en", "/faq")).toBe("/faq");
    expect(localizedPath("bn", "/faq")).toBe("/bn/faq");
    expect(localizedPath("bn", "/")).toBe("/bn");
  });
});

describe("public content", () => {
  it("has a Bangla answer for every English FAQ question", () => {
    expect(FAQ.bn).toHaveLength(FAQ.en.length);
  });

  it("has the same shape in English and Bangla for every guide", () => {
    for (const guide of Object.values(GUIDES)) {
      expect(guide.bn.sections.map((s) => s.steps?.length ?? 0)).toEqual(
        guide.en.sections.map((s) => s.steps?.length ?? 0)
      );
    }
  });
});
