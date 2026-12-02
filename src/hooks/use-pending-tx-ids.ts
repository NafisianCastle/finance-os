"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { getDb } from "@/infrastructure/db/dexie/database";
import { isSupabaseConfigured } from "@/infrastructure/supabase/client";
import { LOCAL_USER_ID, useAppStore } from "@/store/app-store";

const EMPTY: ReadonlySet<string> = new Set();

/**
 * Ids of transactions with changes still waiting in the sync queue (live).
 * Empty for local-only users, whose queue never drains.
 */
export function usePendingTxIds(): ReadonlySet<string> {
  const userId = useAppStore((s) => s.userId);
  const syncs = isSupabaseConfigured() && !!userId && userId !== LOCAL_USER_ID;
  const ids = useLiveQuery(
    async () => {
      if (!syncs) return EMPTY;
      const items = await getDb().syncQueue.filter((i) => i.table === "transactions").toArray();
      return new Set(items.map((i) => i.recordId));
    },
    [syncs],
    EMPTY,
  );
  return ids;
}
