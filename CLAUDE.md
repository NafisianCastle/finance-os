# finance-os

Local-first PWA (Next.js + Dexie + Supabase) for personal finance tracking. BDT currency.
Live: https://finance-operating-system.vercel.app/ (Vercel). Languages: English (default) and Bangla.

## How to work in this repo

Every change goes through one of four entry points. Pick the one that matches the change and follow it:

| Change | Command | Example |
|---|---|---|
| New feature or behavior change | `/feature <what>` | "add recurring income reminders" |
| Bug fix | `/bugfix <symptom>` | "budget total wrong after editing a transfer" |
| Architecture change (layers, sync, storage, schema, dependencies) | `/arch-change <what>` | "move reports to a web worker" |
| Deployment / infra change (Vercel, env vars, cron, headers, service worker, Supabase project) | `/deploy-change <what>` | "add a second cron job" |

The commands live in `.claude/commands/`, the project agents in `.claude/agents/`, and the reasoning for which installed skills are used is in `docs/claude-skills.md`. Each command and agent sets its own `model:` and `effort:` by task type (planning, research, implementation, bugfix, review, docs); when to go up or down a tier is in `docs/claude-skills.md` → "Model and effort routing". Use the `researcher` agent for any fact that can go stale instead of answering from memory. If a change spans several types, run the heavier one (arch-change > feature > bugfix) and include the other's checks.

Working style (owner's standing preferences):
- State assumptions before coding. If a request has two readings, name both and pick one.
- Minimum code that solves the problem. No speculative options, abstractions or refactors of adjacent code.
- Every changed line traces to the request. Mention unrelated dead code; don't delete it.
- Turn the task into a check you can run (a failing test, a build, a curl) and loop until it passes.
- Explain reasoning step by step with a specific example.

## Map

- `src/domain/` — pure deterministic rules (rules-engine, investments). No I/O. Tests in `tests/domain/`.
- `src/application/` — use cases over Dexie (accounts, transactions, budgets, groups…). Tests in `tests/application/`.
- `src/infrastructure/db/dexie/` — IndexedDB schema and migrations (`database.ts`, `schema.ts`).
- `src/infrastructure/sync/sync-queue.ts` — push/pull with Supabase. `src/infrastructure/supabase/`, `src/lib/client.ts`, `src/lib/server.ts` — Supabase clients.
- `supabase/migrations/NNN_*.sql` — server schema, applied in order.
- `src/app/(main)/` — app screens (client-rendered, `noindex`). `src/app/{faq,guides,tools}` + `src/app/bn/...` — public indexable pages. `src/content/` — public page content. `src/components/public/public-metadata.ts` — canonical/hreflang/OG.
- `src/proxy.ts` — sets locale from URL on public pages. `src/i18n/` + `messages/{en,bn}.json` — translations.
- `src/sw.ts` — Serwist service worker. `next.config.ts` — security headers/CSP, redirects. `vercel.json` — cron.
- `docs/` — ADRs, deployment notes. `CHANGELOG.md` — user-visible changes.

## Commands

- `npm run dev` — dev server (Turbopack; service worker disabled in dev)
- `npm run test` — Vitest (`tests/**/*.test.ts`, node env, `fake-indexeddb`)
- `npm run lint`, `npx tsc --noEmit`
- `npm run build` — needs `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` set (any placeholder works)

**Definition of done = CI passes locally:** `npx tsc --noEmit && npm run lint && npm run test && npm run build`. Don't claim done without the output.

## Hard rules

1. **Build stays `next build --webpack`.** `@serwist/next` only emits `public/sw.js` under webpack; Turbopack builds ship no offline support.
2. **Keep `verification.google` in `src/app/layout.tsx`.** Removing it unverifies Google Search Console.
3. **i18n parity.** Every key added to `messages/en.json` gets a Bangla entry in `messages/bn.json` with the same ICU placeholders (`tests/lib/i18n-parity.test.ts` enforces it).
4. **Indexing.** App screens stay `noindex`. A new public page needs both `/path` and `/bn/path`, uses `publicMetadata()`, and is added to `src/app/sitemap.ts`.
5. **Money.** Format with `src/lib/money.ts`; don't hand-format amounts or assume 2 decimals.
6. **Domain stays pure.** No Dexie, Supabase, React or `Date.now()` side effects inside `src/domain/`.
7. **CSP.** A new external origin (API, font, image) must be added to the CSP in `next.config.ts`, or it is blocked in production.
8. **Secrets.** New env vars go in `.env.example` (placeholder value) and `docs/deployment.md`. Never commit real keys.
9. **Schema evolution** — see the next section. Applies to every change touching synced data.

## Schema Evolution & Versioning

Schema lives in two places: Supabase Postgres (server) + thousands of client browsers (Dexie, IndexedDB). Old client can't be force-upgraded — must keep working until it syncs.

Risk if broken: old client writes record missing new required field → server validation rejects → sync queue stalls forever for that user.

Rules:

1. **Supabase additions stay lax.** New columns: nullable, or `NOT NULL DEFAULT <value>`. Never add `NOT NULL` without a default to a table with existing rows. See `supabase/migrations/001-006` for the established pattern (e.g. `003_investments_relax_legacy_columns.sql` even relaxed old `NOT NULL` → nullable).

2. **Dexie migrations are non-destructive.** New `.version(N).stores()` block = additive only (new stores/indexes). If old data needs reshaping, use `.upgrade(tx => ...)` to transform in place — never `.clear()`/`.delete()` a table inside a version migration. See `src/infrastructure/db/dexie/database.ts` v1→v2 for the pattern (adds `investmentEvents` store, backfills new investment fields via `.upgrade()`).

3. `resetLocalDatabase()` (`database.ts`) calling `Dexie.delete()` is a manual recovery escape hatch, not part of the migration chain — don't reuse that pattern inside a `.version()` block.

Before adding a new field to synced data: check both sides satisfy the above.

## Documentation rule

A change is not done until its docs are. The `docs-keeper` agent checks this before every PR.

| If the change… | Update |
|---|---|
| is user-visible (feature, fix, copy) | `CHANGELOG.md` → `## [Unreleased]` |
| adds/changes a feature listed in README | `README.md` Features |
| makes an architecture decision (new dependency, layer, storage, sync behavior) | new ADR in `docs/adr/` from `0000-template.md` |
| adds a Supabase migration | README "Supabase setup" migration range |
| touches deploy, env vars, cron, headers, service worker | `docs/deployment.md` (+ `.env.example`) |
| changes a rule in this file | this file, in the same PR |
