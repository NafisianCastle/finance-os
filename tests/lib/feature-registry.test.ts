import { describe, expect, it } from "vitest";
import enMessages from "../../messages/en.json";
import bnMessages from "../../messages/bn.json";
import { REGISTRY, searchRegistry } from "@/lib/feature-registry";

const en = (id: string) => (enMessages.Search as Record<string, string>)[`l_${id}`];
const bn = (id: string) => (bnMessages.Search as Record<string, string>)[`l_${id}`];

describe("feature registry", () => {
  it("has a unique id and a label in both languages for every entry", () => {
    const ids = REGISTRY.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(en(id), `en label for ${id}`).toBeTruthy();
      expect(bn(id), `bn label for ${id}`).toBeTruthy();
    }
  });

  it("every entry either navigates or runs an action", () => {
    for (const e of REGISTRY) expect(!!e.route !== !!e.action || !!e.route, e.id).toBe(true);
  });

  it("finds features by English label, synonym and Bangla synonym", () => {
    expect(searchRegistry("budget", en)[0].entry.id).toBe("budgets");
    expect(searchRegistry("bkash", en)[0].entry.id).toBe("accounts");
    expect(searchRegistry("ঋণ", en)[0].entry.id).toBe("debts");
    expect(searchRegistry("বিকাশ", bn)[0].entry.id).toBe("accounts");
  });

  it("puts an exact label ahead of synonym matches", () => {
    const hits = searchRegistry("reports", en);
    expect(hits[0].entry.id).toBe("reports");
  });

  it("matches the translated label in Bangla", () => {
    const label = bn("goals");
    expect(searchRegistry(label, bn)[0].entry.id).toBe("goals");
  });

  it("returns actions and features for an empty query, but not settings", () => {
    const hits = searchRegistry("", en, 50);
    expect(hits.length).toBeGreaterThan(5);
    expect(hits.every((h) => h.entry.group !== "settings")).toBe(true);
  });

  it("returns nothing for gibberish and respects the limit", () => {
    expect(searchRegistry("zzzzqqq", en)).toEqual([]);
    expect(searchRegistry("e", en, 3).length).toBeLessThanOrEqual(3);
  });
});
