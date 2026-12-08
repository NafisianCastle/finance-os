import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Records every upserted row; any row whose user_id isn't a uuid fails the
// batch the way Postgres does ("invalid input syntax for type uuid").
const upserts: { table: string; rows: Record<string, unknown>[] }[] = [];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

vi.mock("@/infrastructure/supabase/client", () => ({
  createClient: () => ({
    from: (table: string) => ({
      upsert: (rows: Record<string, unknown>[]) => {
        upserts.push({ table, rows });
        const bad = rows.find((r) => !UUID_RE.test(String(r.user_id)));
        return Promise.resolve({
          data: null,
          error: bad ? { message: `invalid input syntax for type uuid: "${bad.user_id}"`, code: "22P02" } : null,
        });
      },
    }),
  }),
  isSupabaseConfigured: () => true,
}));

import { getDb, resetLocalDatabase } from "@/infrastructure/db/dexie/database";
import { adoptLocalUserData, enqueueSync, processSyncQueue } from "@/infrastructure/sync/sync-queue";
import { LOCAL_USER_ID } from "@/store/app-store";

const REAL = "11111111-2222-4333-8444-555555555555";
const now = new Date().toISOString();

async function seedLocalUserData() {
  const db = getDb();
  await db.userProfiles.put({
    id: "p-local", userId: LOCAL_USER_ID, monthlyIncomePoisha: 0, currencyCode: "BDT",
    locale: "en", emergencyMonths: 3, onboardingComplete: true, createdAt: now, updatedAt: now,
  } as never);
  await db.accounts.put({ id: "a-local", userId: LOCAL_USER_ID, type: 1, name: "Cash", balancePoisha: 500, createdAt: now, updatedAt: now } as never);
  await db.transactions.put({ id: "t-local", userId: LOCAL_USER_ID, accountId: "a-local", type: 1, amountPoisha: 100, date: now, categoryId: "food", createdAt: now, updatedAt: now } as never);
  await enqueueSync("user_profiles", "p-local", "upsert", { id: "p-local", user_id: LOCAL_USER_ID, onboarding_complete: true });
  await enqueueSync("accounts", "a-local", "upsert", { id: "a-local", user_id: LOCAL_USER_ID, name: "Cash" });
  // Partial writer: no user_id in the payload, falls back to the Dexie row.
  await enqueueSync("transactions", "t-local", "upsert", { id: "t-local", amount_poisha: 100 });
}

beforeEach(async () => {
  await resetLocalDatabase();
  upserts.length = 0;
});

describe("local-user data after sign-in", () => {
  it("pushes local-user rows under the signed-in user's id instead of failing", async () => {
    await seedLocalUserData();

    const result = await processSyncQueue(REAL);

    expect(result.errors).toBe(0);
    expect(result.pushed).toBe(3);
    expect(await getDb().syncQueue.count()).toBe(0);
    for (const { rows } of upserts) for (const r of rows) expect(r.user_id).toBe(REAL);
  });

  it("re-owns local rows so the signed-in user sees them, keeping all data", async () => {
    await seedLocalUserData();
    await adoptLocalUserData(REAL);
    const db = getDb();

    expect(await db.accounts.where("userId").equals(LOCAL_USER_ID).count()).toBe(0);
    expect((await db.accounts.get("a-local"))?.userId).toBe(REAL);
    expect((await db.transactions.get("t-local"))?.userId).toBe(REAL);
    expect((await db.userProfiles.get("p-local"))?.userId).toBe(REAL);
    expect(await db.syncQueue.count()).toBe(3);
  });

  it("keeps the signed-in user's own profile when they already re-onboarded", async () => {
    await seedLocalUserData();
    const db = getDb();
    await db.userProfiles.put({
      id: "p-real", userId: REAL, monthlyIncomePoisha: 0, currencyCode: "BDT",
      locale: "en", emergencyMonths: 3, onboardingComplete: true, createdAt: now, updatedAt: now,
    } as never);

    await adoptLocalUserData(REAL);

    expect(await db.userProfiles.where("userId").equals(REAL).count()).toBe(1);
    expect((await db.userProfiles.get("p-real"))?.userId).toBe(REAL);
    expect(await db.userProfiles.get("p-local")).toBeUndefined();
    const queued = await db.syncQueue.toArray();
    expect(queued.some((q) => q.recordId === "p-local")).toBe(false);
    // Financial data is still adopted.
    expect((await db.accounts.get("a-local"))?.userId).toBe(REAL);
  });

  it("does nothing for the local user itself", async () => {
    await seedLocalUserData();
    await adoptLocalUserData(LOCAL_USER_ID);
    expect((await getDb().accounts.get("a-local"))?.userId).toBe(LOCAL_USER_ID);
  });
});
