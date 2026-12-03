-- Snooze for planned payments (review queue: Pay / Skip / Snooze).
--
-- Nullable on purpose (CLAUDE.md schema rule 1): older clients never send this
-- column and must keep syncing. New clients only include `snoozed_until` in
-- their payload when they set or clear it, so deploying the client before this
-- migration cannot stall the queue for users who never snooze. Apply this
-- migration before relying on the feature.

alter table planned_payments
  add column if not exists snoozed_until date;
