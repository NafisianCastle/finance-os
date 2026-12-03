import { getDb } from "@/infrastructure/db/dexie/database";
import { enqueueSync } from "@/infrastructure/sync/sync-queue";
import { newCustomCategoryId, toRemoteCategoryId } from "@/lib/category-id";
import type { Category } from "@/infrastructure/db/dexie/schema";

/** Full remote `categories` row (snake_case). The id is converted to a uuid at push time. */
export function toCategoryPayload(c: Category): Record<string, unknown> {
  return {
    id: toRemoteCategoryId(c.id),
    user_id: c.userId,
    name: c.name,
    parent_id: c.parentId ?? null,
    icon_key: c.iconKey,
    deleted_at: c.deletedAt ?? null,
  };
}

/** The user's own (non-system) categories, oldest first. Deleted ones are hidden. */
export async function listCustomCategories(userId: string): Promise<Category[]> {
  const rows = await getDb().categories.where("userId").equals(userId).filter((c) => !c.isSystem && !c.deletedAt).toArray();
  return rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function addCustomCategory(userId: string, data: { name: string; iconKey: string }): Promise<Category> {
  const now = new Date().toISOString();
  const cat: Category = {
    id: newCustomCategoryId(),
    userId,
    name: data.name.trim().slice(0, 40),
    iconKey: data.iconKey,
    isSystem: false,
    createdAt: now,
    updatedAt: now,
  };
  await getDb().categories.put(cat as never);
  await enqueueSync("categories", cat.id, "upsert", toCategoryPayload(cat));
  return cat;
}

export async function renameCustomCategory(categoryId: string, name: string, iconKey?: string): Promise<Category | undefined> {
  const db = getDb();
  const existing = await db.categories.get(categoryId);
  if (!existing || existing.isSystem) return undefined;
  const updated: Category = {
    ...existing,
    name: name.trim().slice(0, 40),
    iconKey: iconKey ?? existing.iconKey,
    updatedAt: new Date().toISOString(),
  };
  await db.categories.put(updated as never);
  await enqueueSync("categories", categoryId, "upsert", toCategoryPayload(updated));
  return updated;
}

/** Soft-deletes a custom category. Transactions keep its id and keep showing its name. */
export async function deleteCustomCategory(categoryId: string): Promise<void> {
  const db = getDb();
  const existing = await db.categories.get(categoryId);
  if (!existing || existing.isSystem) return;
  const now = new Date().toISOString();
  await db.categories.update(categoryId, { deletedAt: now, updatedAt: now });
  await enqueueSync("categories", categoryId, "delete", { id: categoryId });
}
