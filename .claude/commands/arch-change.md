---
description: Make an architecture change in finance-os (layers, storage, sync, schema, dependencies) with an ADR
argument-hint: <the change and why it's needed>
model: opus
effort: high
---

Architecture change: $ARGUMENTS

An architecture change is anything that alters how layers talk, how data is stored or synced, the Dexie/Supabase schema shape, a core dependency (Next, Dexie, Supabase, Serwist, next-intl), or the build. Follow these steps in order. Skills in `backticks` are installed plugins; if one is missing, do the step by hand and say so. Models and effort per step follow `docs/claude-skills.md` → "Model and effort routing".

1. **Understand the current shape.** Dispatch `grill:architecture` scoped to the affected folders, and the `architect` agent with the request. Name the problem the change solves with a specific example; if the problem can be solved without an architecture change, say so and stop here.
2. **Decide and record.** Dispatch the `researcher` agent for current docs, versions and known issues of each option you consider. Use `engineering:architecture` to compare at least two options (including "do nothing") and write an ADR in `docs/adr/` from `0000-template.md`, status `Proposed`. Stop and show the ADR to the owner before writing code; the decision is theirs.
3. **Data safety.** If storage, sync or schema changes:
   - load `supabase:supabase-postgres-best-practices`;
   - follow the schema rules in CLAUDE.md (lax Supabase additions, additive Dexie versions with `.upgrade()`);
   - add a migration test next to `tests/infrastructure/db/database-migration.test.ts` that opens a database at the previous version with real-looking rows and checks they survive the upgrade;
   - dispatch `grill:edge-cases` on the sync path (offline client on the old version, partial sync, two devices).
4. **Plan and implement.** `superpowers:writing-plans`, then `superpowers:test-driven-development` (or `superpowers:subagent-driven-development` for multi-task plans). Keep behavior unchanged unless the ADR says otherwise: existing tests must pass without being rewritten.
5. **Review.** Dispatch the `reviewer` agent and the `deploy-checker` agent. Run `/security-review` if auth, RLS, API routes or the CSP changed.
6. **Docs.** Set the ADR status to `Accepted`, then dispatch the `docs-keeper` agent (CLAUDE.md Map and hard rules must match the new shape).
7. **Verify and ship.** `superpowers:verification-before-completion`, then commit, push, open a PR linking the ADR, with any rollout order (e.g. migration before deploy).
