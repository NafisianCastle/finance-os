"use client";

import { useCallback, useMemo } from "react";
import { useTranslations } from "next-intl";
import { useLiveQuery } from "dexie-react-hooks";
import { getDb } from "@/infrastructure/db/dexie/database";
import { SYSTEM_CATEGORIES } from "@/lib/constants";
import { isCustomCategoryId } from "@/lib/category-id";

const SYSTEM_CATEGORY_IDS = new Set<string>(SYSTEM_CATEGORIES.map((c) => c.id));

export type CategoryRef = string | { id: string; name?: string | null } | null | undefined;

/**
 * Returns a function resolving a category id (or `{ id, name }` record) to its
 * display name. System categories are translated via the `Categories`
 * namespace; custom categories use their stored name (deleted ones keep
 * theirs, so old transactions stay readable), and a custom id this device has
 * not synced yet reads as "Other" instead of a raw id.
 */
export function useCategoryName() {
  const t = useTranslations("Categories");
  const customs = useLiveQuery(() => getDb().categories.filter((c) => !c.isSystem).toArray(), [], []);
  const names = useMemo(() => new Map(customs.map((c) => [c.id, c.name])), [customs]);
  return useCallback(
    (ref: CategoryRef): string => {
      if (!ref) return "";
      const id = typeof ref === "string" ? ref : ref.id;
      if (SYSTEM_CATEGORY_IDS.has(id)) return t(id);
      if (typeof ref !== "string" && ref.name) return ref.name;
      const stored = names.get(id);
      if (stored) return stored;
      return isCustomCategoryId(id) ? t("other") : id;
    },
    [t, names],
  );
}

const SYSTEM_ICONS = new Map<string, string>(SYSTEM_CATEGORIES.map((c) => [c.id, c.icon]));

/** Resolves a category id to its icon key (system or custom). */
export function useCategoryIcon() {
  const customs = useLiveQuery(() => getDb().categories.filter((c) => !c.isSystem).toArray(), [], []);
  const icons = useMemo(() => new Map(customs.map((c) => [c.id, c.iconKey])), [customs]);
  return useCallback((id: string): string | undefined => SYSTEM_ICONS.get(id) ?? icons.get(id), [icons]);
}
