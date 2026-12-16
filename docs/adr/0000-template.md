# NNNN. Short title of the decision

- Status: Proposed | Accepted | Superseded by NNNN
- Date: YYYY-MM-DD

## Context

What problem are we solving, and what forces it now? Give one specific example (a user flow, a bug, a number).

## Options

1. **Do nothing** — what happens if we don't change anything.
2. **Option A** — how it works; pros; cons.
3. **Option B** — how it works; pros; cons.

## Decision

The option chosen and the main reason.

## Consequences

- What gets easier, what gets harder.
- Data safety: effect on old clients still running a previous Dexie version, and on Supabase rows (see "Schema Evolution" in `CLAUDE.md`).
- Rollout order and how to roll back.
