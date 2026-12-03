import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { getDb, resetLocalDatabase } from "@/infrastructure/db/dexie/database";
import { addTransaction, deleteTransaction, restoreTransaction } from "@/application/transactions";
import { collapseQueue } from "@/infrastructure/sync/sync-queue";
import { TX_TYPES } from "@/lib/constants";
import { ME, makeAccount } from "./helpers";

describe("restoreTransaction", () => {
  beforeEach(async () => {
    await resetLocalDatabase();
    await getDb().accounts.put(makeAccount({ id: "acc-1", balancePoisha: 10_000 }));
  });

  async function addExpense() {
    return addTransaction(ME, {
      type: TX_TYPES.EXPENSE,
      amountPoisha: 3_000,
      accountId: "acc-1",
      categoryId: "food",
      date: "2026-01-01",
    });
  }

  it("brings back the row and the balance after a delete", async () => {
    const tx = await addExpense();
    await deleteTransaction(ME, tx.id);
    expect((await getDb().accounts.get("acc-1"))?.balancePoisha).toBe(10_000);

    await restoreTransaction(ME, tx.id);

    const row = await getDb().transactions.get(tx.id);
    expect(row?.deletedAt ?? null).toBeNull();
    expect((await getDb().accounts.get("acc-1"))?.balancePoisha).toBe(7_000);
  });

  it("queues an upsert that clears deleted_at, and collapses with the delete", async () => {
    const tx = await addExpense();
    await deleteTransaction(ME, tx.id);
    await restoreTransaction(ME, tx.id);

    const queue = await getDb().syncQueue.orderBy("createdAt").toArray();
    const last = queue[queue.length - 1];
    expect(last.operation).toBe("upsert");
    expect(last.payload.deleted_at).toBeNull();

    const collapsed = collapseQueue(queue).filter((c) => c.recordId === tx.id);
    expect(collapsed).toHaveLength(1);
    expect(collapsed[0].operation).toBe("upsert");
    expect(collapsed[0].payload.deleted_at).toBeNull();
  });

  it("does nothing for a transaction that was not deleted", async () => {
    const tx = await addExpense();
    await restoreTransaction(ME, tx.id);
    expect((await getDb().accounts.get("acc-1"))?.balancePoisha).toBe(7_000);
  });

  it("ignores other users' rows", async () => {
    const tx = await addExpense();
    await deleteTransaction(ME, tx.id);
    await restoreTransaction("someone-else", tx.id);
    expect((await getDb().transactions.get(tx.id))?.deletedAt).toBeTruthy();
  });
});
