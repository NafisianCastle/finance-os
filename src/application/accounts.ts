import { v4 as uuid } from "uuid";
import { getDb } from "@/infrastructure/db/dexie/database";
import { scoped } from "@/infrastructure/db/dexie/helpers";
import { enqueueSync } from "@/infrastructure/sync/sync-queue";
import type { Account } from "@/infrastructure/db/dexie/schema";

/** Full remote `accounts` row (snake_case) incl. user_id + group_id. */
export function toAccountPayload(a: Account): Record<string, unknown> {
  return {
    id: a.id,
    user_id: a.userId,
    group_id: a.groupId ?? null,
    type_smallint: a.type,
    name: a.name,
    balance_poisha: a.balancePoisha,
    deleted_at: a.deletedAt ?? null,
  };
}

/** Visible accounts, oldest first. */
export async function listAccounts(userId: string, groupId: string | null = null): Promise<Account[]> {
  const rows = await scoped(getDb().accounts, userId, groupId).toArray();
  return rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export interface NewAccount {
  name: string;
  type: number;
  balancePoisha: number;
}

/** Creates an account (shared with `groupId` when given, else personal). */
export async function createAccount(
  userId: string,
  data: NewAccount,
  groupId: string | null = null,
): Promise<Account> {
  const now = new Date().toISOString();
  const acc: Account = {
    id: uuid(),
    userId,
    groupId,
    type: data.type,
    name: data.name.trim(),
    balancePoisha: data.balancePoisha,
    createdAt: now,
    updatedAt: now,
  };
  await getDb().accounts.put(acc as never);
  await enqueueSync("accounts", acc.id, "upsert", toAccountPayload(acc));
  return acc;
}

/** Sets an account's balance to an absolute value (what the user actually has). */
export async function setAccountBalance(accountId: string, balancePoisha: number): Promise<Account | undefined> {
  const db = getDb();
  const acc = await db.accounts.get(accountId);
  if (!acc) return undefined;
  const updated: Account = { ...acc, balancePoisha, updatedAt: new Date().toISOString() };
  await db.accounts.update(accountId, { balancePoisha, updatedAt: updated.updatedAt });
  await enqueueSync("accounts", accountId, "upsert", toAccountPayload(updated));
  return updated;
}

/** Soft-deletes an account; past transactions are kept. */
export async function removeAccount(accountId: string): Promise<void> {
  const now = new Date().toISOString();
  await getDb().accounts.update(accountId, { deletedAt: now, updatedAt: now });
  await enqueueSync("accounts", accountId, "delete", { id: accountId });
}
