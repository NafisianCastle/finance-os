/**
 * Custom categories use 32-character dashless UUIDs as local ids: they fit
 * `transactions.category_id varchar(32)` and convert losslessly to the uuid the
 * remote `categories.id` column requires. System categories keep their slug ids
 * ("food", "transport", ...) and are never synced.
 */
const HEX32 = /^[0-9a-f]{32}$/;

export function newCustomCategoryId(): string {
  return crypto.randomUUID().replace(/-/g, "");
}

export function isCustomCategoryId(id: string): boolean {
  return HEX32.test(id);
}

/** 32 hex chars -> 8-4-4-4-12 uuid. Other ids are returned unchanged. */
export function toRemoteCategoryId(id: string): string {
  return isCustomCategoryId(id)
    ? `${id.slice(0, 8)}-${id.slice(8, 12)}-${id.slice(12, 16)}-${id.slice(16, 20)}-${id.slice(20)}`
    : id;
}

/** uuid -> 32 hex chars. */
export function fromRemoteCategoryId(id: string): string {
  return id.replace(/-/g, "").toLowerCase();
}
