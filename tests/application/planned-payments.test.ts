import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { getDb, resetLocalDatabase } from "@/infrastructure/db/dexie/database";
import {
  addPlannedPayment,
  deletePlannedPayment,
  isReviewDue,
  listPlannedPayments,
  markPlannedPaymentPaid,
  skipPlannedPayment,
  snoozePlannedPayment,
  updatePlannedPayment,
  type PlannedPaymentInput,
} from "@/application/planned-payments";
import { PLANNED_PAYMENT_DIRECTION, RECURRENCE_INTERVAL } from "@/lib/constants";
import { GROUP, ME, OTHER_GROUP, TEAMMATE, lastUpsert, makeAccount } from "./helpers";

const input: PlannedPaymentInput = {
  direction: PLANNED_PAYMENT_DIRECTION.PAY,
  amountPoisha: 5_000,
  accountId: "acc-1",
  categoryId: "bills",
  nextDueDate: "2026-10-01",
  isRecurring: true,
  recurrenceInterval: RECURRENCE_INTERVAL.MONTHLY,
};

describe("planned payments group behaviour", () => {
  beforeEach(async () => {
    await resetLocalDatabase();
    await getDb().accounts.put(makeAccount({ id: "acc-1" }));
  });

  it("addPlannedPayment stores groupId and sends user_id/group_id", async () => {
    const p = await addPlannedPayment(ME, input, GROUP);
    expect(p.groupId).toBe(GROUP);
    expect(await lastUpsert("planned_payments", p.id)).toMatchObject({ user_id: ME, group_id: GROUP, next_due_date: "2026-10-01" });
  });

  it("a member can update a teammate's shared plan; author and group are kept", async () => {
    const p = await addPlannedPayment(TEAMMATE, input, GROUP);
    const updated = await updatePlannedPayment(ME, p.id, { ...input, amountPoisha: 7_000 }, GROUP);
    expect(updated).toMatchObject({ userId: TEAMMATE, groupId: GROUP, amountPoisha: 7_000 });
    expect(await lastUpsert("planned_payments", p.id)).toMatchObject({ user_id: TEAMMATE, group_id: GROUP });
  });

  it("a member can delete a teammate's shared plan but not another group's", async () => {
    const shared = await addPlannedPayment(TEAMMATE, input, GROUP);
    const foreign = await addPlannedPayment(TEAMMATE, input, OTHER_GROUP);
    await deletePlannedPayment(ME, foreign.id, GROUP);
    expect((await getDb().plannedPayments.get(foreign.id))?.deletedAt).toBeFalsy();
    await deletePlannedPayment(ME, shared.id, GROUP);
    expect((await getDb().plannedPayments.get(shared.id))?.deletedAt).toBeTruthy();
  });

  it("listPlannedPayments returns personal + current group rows", async () => {
    const mine = await addPlannedPayment(ME, input);
    const shared = await addPlannedPayment(TEAMMATE, input, GROUP);
    await addPlannedPayment(TEAMMATE, input);
    const ids = (await listPlannedPayments(ME, GROUP)).map((p) => p.id).sort();
    expect(ids).toEqual([mine.id, shared.id].sort());
  });

  it("markPlannedPaymentPaid books the transaction in the plan's group and rolls the date", async () => {
    const p = await addPlannedPayment(TEAMMATE, input, GROUP);
    const next = await markPlannedPaymentPaid(ME, p, GROUP);
    expect(next.nextDueDate).toBe("2026-11-01");
    const [tx] = await getDb().transactions.toArray();
    expect(tx.groupId).toBe(GROUP);
    expect(await lastUpsert("planned_payments", p.id)).toMatchObject({ next_due_date: "2026-11-01", user_id: TEAMMATE });
  });

  it("markPlannedPaymentPaid is a no-op for an invisible plan", async () => {
    const p = await addPlannedPayment(TEAMMATE, input, OTHER_GROUP);
    await markPlannedPaymentPaid(ME, p, GROUP);
    expect(await getDb().transactions.count()).toBe(0);
  });
});

describe("review queue: snooze and skip", () => {
  const baseInput = {
    direction: 1,
    amountPoisha: 120_000,
    accountId: "acc-1",
    categoryId: "bills",
    counterparty: "Link3",
    nextDueDate: "2026-11-28",
    isRecurring: true,
    recurrenceInterval: 2,
  };

  beforeEach(async () => {
    await resetLocalDatabase();
    await getDb().accounts.put(makeAccount({ id: "acc-1" }));
  });

  it("treats snoozed and future plans as not due", async () => {
    const plan = await addPlannedPayment(ME, baseInput);
    expect(isReviewDue(plan, "2026-11-28")).toBe(true);
    expect(isReviewDue(plan, "2026-11-27")).toBe(false);
    const snoozed = await snoozePlannedPayment(ME, plan, "2026-12-02");
    expect(isReviewDue(snoozed, "2026-11-30")).toBe(false);
    expect(isReviewDue(snoozed, "2026-12-02")).toBe(true);
  });

  it("only sends snoozed_until when it was set or cleared", async () => {
    const plan = await addPlannedPayment(ME, baseInput);
    expect(await lastUpsert("planned_payments", plan.id)).not.toHaveProperty("snoozed_until");
    await snoozePlannedPayment(ME, plan, "2026-12-02");
    expect((await lastUpsert("planned_payments", plan.id))?.snoozed_until).toBe("2026-12-02");
  });

  it("skipping a recurring plan rolls it forward without a transaction and clears the snooze", async () => {
    const plan = await addPlannedPayment(ME, baseInput);
    const snoozed = await snoozePlannedPayment(ME, plan, "2026-12-02");
    const skipped = await skipPlannedPayment(ME, snoozed);
    expect(skipped.nextDueDate).toBe("2026-12-28");
    expect(skipped.snoozedUntil).toBeNull();
    expect((await lastUpsert("planned_payments", plan.id))?.snoozed_until).toBeNull();
    expect(await getDb().transactions.count()).toBe(0);
  });

  it("skipping a one-off plan drops it", async () => {
    const plan = await addPlannedPayment(ME, { ...baseInput, isRecurring: false, recurrenceInterval: null });
    await skipPlannedPayment(ME, plan);
    expect((await getDb().plannedPayments.get(plan.id))?.deletedAt).toBeTruthy();
  });

  it("paying a snoozed recurring plan clears the snooze", async () => {
    const plan = await addPlannedPayment(ME, baseInput);
    const snoozed = await snoozePlannedPayment(ME, plan, "2026-12-02");
    const paid = await markPlannedPaymentPaid(ME, snoozed);
    expect(paid.snoozedUntil).toBeNull();
    expect(paid.nextDueDate).toBe("2026-12-28");
  });
});
