import { getDb } from "@/infrastructure/db/dexie/database";
import { scoped } from "@/infrastructure/db/dexie/helpers";
import { EXPENSE_CATEGORY_IDS, TX_TYPES } from "@/lib/constants";
import { isCustomCategoryId } from "@/lib/category-id";
import type { Transaction } from "@/infrastructure/db/dexie/schema";

async function expenses(userId: string, groupId: string | null): Promise<Transaction[]> {
  const txs = await scoped(getDb().transactions, userId, groupId)
    .filter((t) => t.type === TX_TYPES.EXPENSE)
    .toArray();
  // newest first; tie-break on createdAt so same-day entries keep entry order
  return txs.sort((a, b) => (a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date)));
}

/** Most frequently used merchants within one category (top `limit`). */
export async function topMerchants(
  userId: string,
  groupId: string | null,
  categoryId: string,
  limit = 5,
): Promise<string[]> {
  const counts: Record<string, number> = {};
  for (const tx of await expenses(userId, groupId)) {
    if (tx.categoryId === categoryId && tx.merchant) counts[tx.merchant] = (counts[tx.merchant] ?? 0) + 1;
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name]) => name);
}

/**
 * Category last used for a title that starts with `prefix` (case-insensitive),
 * so typing "Shwapno" can pre-select Food. Needs at least 3 characters.
 */
export async function categoryForTitle(
  userId: string,
  groupId: string | null,
  prefix: string,
): Promise<string | null> {
  const p = prefix.trim().toLowerCase();
  if (p.length < 3) return null;
  for (const tx of await expenses(userId, groupId)) {
    const title = (tx.merchant || tx.note || "").toLowerCase();
    if (title.startsWith(p)) return tx.categoryId;
  }
  return null;
}

/** Recently used expense categories (newest first), padded with the remaining defaults. */
export async function recentExpenseCategories(userId: string, groupId: string | null): Promise<string[]> {
  const allowed = new Set<string>(EXPENSE_CATEGORY_IDS);
  const out: string[] = [];
  for (const tx of await expenses(userId, groupId)) {
    if ((allowed.has(tx.categoryId) || isCustomCategoryId(tx.categoryId)) && !out.includes(tx.categoryId)) {
      out.push(tx.categoryId);
    }
  }
  for (const id of EXPENSE_CATEGORY_IDS) if (!out.includes(id)) out.push(id);
  return out;
}

/** Account used by the newest transaction, or null. */
export async function lastUsedAccountId(userId: string, groupId: string | null): Promise<string | null> {
  const txs = await scoped(getDb().transactions, userId, groupId).toArray();
  if (!txs.length) return null;
  txs.sort((a, b) => (a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date)));
  return txs[0].accountId;
}
