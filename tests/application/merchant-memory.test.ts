import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { getDb, resetLocalDatabase } from "@/infrastructure/db/dexie/database";
import { addTransaction } from "@/application/transactions";
import {
  categoryForTitle,
  lastUsedAccountId,
  recentExpenseCategories,
  topMerchants,
} from "@/application/merchant-memory";
import { TX_TYPES } from "@/lib/constants";
import { ME, makeAccount } from "./helpers";

async function spend(categoryId: string, date: string, merchant?: string, accountId = "acc-1") {
  await addTransaction(ME, { type: TX_TYPES.EXPENSE, amountPoisha: 100, accountId, categoryId, date, merchant });
}

describe("merchant memory", () => {
  beforeEach(async () => {
    await resetLocalDatabase();
    await getDb().accounts.put(makeAccount({ id: "acc-1" }));
    await getDb().accounts.put(makeAccount({ id: "acc-2", name: "bKash" }));
  });

  it("ranks merchants by frequency within a category", async () => {
    await spend("food", "2026-01-01", "Shwapno");
    await spend("food", "2026-01-02", "Shwapno");
    await spend("food", "2026-01-03", "Kacchi Bhai");
    await spend("transport", "2026-01-03", "Pathao");
    expect(await topMerchants(ME, null, "food")).toEqual(["Shwapno", "Kacchi Bhai"]);
  });

  it("remembers the category for a title prefix", async () => {
    await spend("food", "2026-01-01", "Shwapno groceries");
    await spend("shopping", "2026-01-05", "Shwapno gift card");
    expect(await categoryForTitle(ME, null, "shwapno")).toBe("shopping");
    expect(await categoryForTitle(ME, null, "sh")).toBeNull();
    expect(await categoryForTitle(ME, null, "unknown")).toBeNull();
  });

  it("lists recent categories first, then the remaining defaults", async () => {
    await spend("health", "2026-01-01");
    await spend("transport", "2026-01-02");
    const cats = await recentExpenseCategories(ME, null);
    expect(cats.slice(0, 2)).toEqual(["transport", "health"]);
    expect(cats).toContain("food");
    expect(new Set(cats).size).toBe(cats.length);
  });

  it("returns the account of the newest transaction", async () => {
    expect(await lastUsedAccountId(ME, null)).toBeNull();
    await spend("food", "2026-01-01", undefined, "acc-1");
    await spend("food", "2026-01-02", undefined, "acc-2");
    expect(await lastUsedAccountId(ME, null)).toBe("acc-2");
  });
});
