---
description: Fix a bug in finance-os (reproduce → root cause → regression test → fix → review → docs → PR)
argument-hint: <symptom, error message, or steps to reproduce>
model: opus
effort: high
---

Bug report: $ARGUMENTS

Follow these steps in order. Skills in `backticks` are installed plugins; if one is missing, do the step by hand and say so. Models and effort per step follow `docs/claude-skills.md` → "Model and effort routing".

1. **Root cause first.** Use `superpowers:systematic-debugging`. No fix before you can explain the cause with a specific example (input → wrong output, and the line responsible).
   - Production-only symptom → check Vercel runtime errors/logs (Vercel MCP `get_runtime_errors`, then `get_runtime_logs`) before reading code.
   - Sync or data-loss symptom → trace the record through `src/infrastructure/sync/sync-queue.ts` and the Dexie version chain; load `supabase:supabase` for RLS/auth causes.
   - Production is down or users are losing data → switch to `engineering:incident-response` first, fix second.
2. **Regression test.** Write a test in the matching `tests/<layer>/` folder that fails for the reason you found (`superpowers:test-driven-development`). Run it and show it fail.
3. **Fix.** The smallest change that makes the test pass. If the fix crosses layers or changes stored data, dispatch the `architect` agent before writing it, and follow the schema rules in CLAUDE.md.
4. **Check for siblings.** Grep for the same pattern elsewhere. If the bug is a class of mistake (e.g. assuming a non-empty list), dispatch `grill:edge-cases` scoped to the affected folder. Report other instances; fix them only if they're the same bug.
5. **Review.** Dispatch the `reviewer` agent. Dispatch `deploy-checker` if deploy files changed.
6. **Docs.** Dispatch the `docs-keeper` agent (at minimum a `Fixed:` line in `CHANGELOG.md` if users could see the bug).
7. **Verify and ship.** `superpowers:verification-before-completion`, then commit, push, open a PR. PR body: symptom, root cause, fix, the regression test name.
