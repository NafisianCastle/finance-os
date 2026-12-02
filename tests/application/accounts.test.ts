import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { getDb, resetLocalDatabase } from "@/infrastructure/db/dexie/database";
import { createAccount, listAccounts, removeAccount, setAccountBalance } from "@/application/accounts";
import { ACCOUNT_TYPES } from "@/lib/constants";
import { GROUP, ME, lastUpsert, queued } from "./helpers";

describe("accounts", () => {
  beforeEach(async () => {
    await resetLocalDatabase();
  });

  it("creates a wallet and queues the upsert", async () => {
    const acc = await createAccount(ME, { name: " bKash ", type: ACCOUNT_TYPES.WALLET, balancePoisha: 450_000 });
    expect(acc.name).toBe("bKash");
    expect(acc.groupId).toBeNull();
    const payload = await lastUpsert("accounts", acc.id);
    expect(payload).toMatchObject({ name: "bKash", type_smallint: 3, balance_poisha: 450_000, user_id: ME });
  });

  it("shares an account with the group when asked", async () => {
    const acc = await createAccount(ME, { name: "Joint", type: ACCOUNT_TYPES.BANK, balancePoisha: 0 }, GROUP);
    expect((await lastUpsert("accounts", acc.id))?.group_id).toBe(GROUP);
  });

  it("sets an absolute balance", async () => {
    const acc = await createAccount(ME, { name: "Cash", type: ACCOUNT_TYPES.CASH, balancePoisha: 0 });
    const updated = await setAccountBalance(acc.id, 320_000);
    expect(updated?.balancePoisha).toBe(320_000);
    expect((await getDb().accounts.get(acc.id))?.balancePoisha).toBe(320_000);
    expect((await lastUpsert("accounts", acc.id))?.balance_poisha).toBe(320_000);
  });

  it("returns undefined when the account does not exist", async () => {
    expect(await setAccountBalance("nope", 1)).toBeUndefined();
  });

  it("soft-deletes and hides removed accounts", async () => {
    const a = await createAccount(ME, { name: "A", type: 1, balancePoisha: 0 });
    await createAccount(ME, { name: "B", type: 2, balancePoisha: 0 });
    await removeAccount(a.id);
    expect((await listAccounts(ME)).map((x) => x.name)).toEqual(["B"]);
    expect((await queued("accounts", a.id)).pop()?.operation).toBe("delete");
  });
});
