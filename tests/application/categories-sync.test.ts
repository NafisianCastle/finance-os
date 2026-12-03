import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { getDb, resetLocalDatabase } from "@/infrastructure/db/dexie/database";
import {
  addCustomCategory,
  deleteCustomCategory,
  listCustomCategories,
  renameCustomCategory,
} from "@/application/categories";
import { fromRemoteCategoryId, isCustomCategoryId, toRemoteCategoryId } from "@/lib/category-id";
import { ME, lastUpsert, queued } from "./helpers";

describe("category ids", () => {
  it("round-trips between the 32-hex local id and the remote uuid", () => {
    const id = "0123456789abcdef0123456789abcdef";
    expect(toRemoteCategoryId(id)).toBe("01234567-89ab-cdef-0123-456789abcdef");
    expect(fromRemoteCategoryId(toRemoteCategoryId(id))).toBe(id);
  });

  it("only treats 32 hex characters as custom ids (slugs are system)", () => {
    expect(isCustomCategoryId("0123456789abcdef0123456789abcdef")).toBe(true);
    expect(isCustomCategoryId("food")).toBe(false);
    expect(toRemoteCategoryId("food")).toBe("food");
  });

  it("fits the transactions.category_id varchar(32) column", () => {
    expect("0123456789abcdef0123456789abcdef".length).toBeLessThanOrEqual(32);
  });
});

describe("custom categories", () => {
  beforeEach(async () => {
    await resetLocalDatabase();
  });

  it("creates a category with a dashless id and queues a uuid-id upsert", async () => {
    const cat = await addCustomCategory(ME, { name: "  Rickshaw  ", iconKey: "car" });
    expect(isCustomCategoryId(cat.id)).toBe(true);
    expect(cat.name).toBe("Rickshaw");
    const payload = await lastUpsert("categories", cat.id);
    expect(payload).toMatchObject({ id: toRemoteCategoryId(cat.id), user_id: ME, name: "Rickshaw", icon_key: "car" });
  });

  it("lists only the user's custom categories", async () => {
    await getDb().categories.put({
      id: "food", userId: ME, name: "Food", iconKey: "utensils", isSystem: true,
      createdAt: "2026-01-01", updatedAt: "2026-01-01",
    } as never);
    const a = await addCustomCategory(ME, { name: "Bazaar", iconKey: "shopping-bag" });
    await addCustomCategory("someone-else", { name: "Theirs", iconKey: "circle" });
    expect((await listCustomCategories(ME)).map((c) => c.id)).toEqual([a.id]);
  });

  it("renames and soft-deletes, and refuses system categories", async () => {
    await getDb().categories.put({
      id: "food", userId: ME, name: "Food", iconKey: "utensils", isSystem: true,
      createdAt: "2026-01-01", updatedAt: "2026-01-01",
    } as never);
    expect(await renameCustomCategory("food", "Nope")).toBeUndefined();
    await deleteCustomCategory("food");
    expect((await getDb().categories.get("food"))?.deletedAt).toBeUndefined();

    const cat = await addCustomCategory(ME, { name: "Eid", iconKey: "gift" });
    const renamed = await renameCustomCategory(cat.id, "Eid shopping");
    expect(renamed?.name).toBe("Eid shopping");
    await deleteCustomCategory(cat.id);
    expect((await getDb().categories.get(cat.id))?.deletedAt).toBeTruthy();
    expect((await queued("categories", cat.id)).pop()?.operation).toBe("delete");
    expect(await listCustomCategories(ME)).toHaveLength(0);
  });
});
