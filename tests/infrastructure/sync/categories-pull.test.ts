import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";

const tableData: Record<string, Record<string, unknown>[]> = {};

function chainableQuery(table: string) {
  const builder = {
    select: () => builder,
    eq: () => builder,
    is: () => builder,
    gt: () => builder,
    gte: () => builder,
    or: () => builder,
    order: () => builder,
    limit: () => builder,
    then: (resolve: (v: { data: unknown; error: null }) => void) =>
      resolve({ data: tableData[table] ?? [], error: null }),
  };
  return builder;
}

vi.mock("@/infrastructure/supabase/client", () => ({
  createClient: () => ({ from: (table: string) => chainableQuery(table) }),
}));

import { getDb, resetLocalDatabase } from "@/infrastructure/db/dexie/database";
import { pullRemoteChanges, repairAccountSync } from "@/infrastructure/sync/sync-queue";
import { addCustomCategory } from "@/application/categories";
import { toRemoteCategoryId } from "@/lib/category-id";

const USER_ID = "user-1";

describe("custom categories sync", () => {
  beforeEach(async () => {
    await resetLocalDatabase();
    for (const key of Object.keys(tableData)) delete tableData[key];
  });

  it("pulls a remote category and stores it with its dashless local id", async () => {
    const local = "0123456789abcdef0123456789abcdef";
    tableData.categories = [
      {
        id: toRemoteCategoryId(local),
        user_id: USER_ID,
        name: "Rickshaw",
        icon_key: "car",
        parent_id: null,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-02T00:00:00Z",
        deleted_at: null,
      },
    ];
    await pullRemoteChanges(USER_ID, null, null);
    const row = await getDb().categories.get(local);
    expect(row).toMatchObject({ name: "Rickshaw", iconKey: "car", isSystem: false, userId: USER_ID });
  });

  it("keeps queued custom categories when repairing, but purges slug entries", async () => {
    const cat = await addCustomCategory(USER_ID, { name: "Eid", iconKey: "gift" });
    await getDb().syncQueue.add({
      table: "categories",
      recordId: "food",
      operation: "upsert",
      payload: {},
      createdAt: new Date().toISOString(),
    });
    await repairAccountSync(USER_ID);
    const left = await getDb().syncQueue.filter((i) => i.table === "categories").toArray();
    expect(left.map((i) => i.recordId)).toEqual([cat.id]);
  });
});
