# Claude skills for finance-os

Review of every skill installed in the owner's Claude account (December 2026), judged against this project: a Next.js 16 local-first PWA with Dexie, Supabase sync, Vercel hosting, en/bn i18n, and public SEO pages.

- **Use** — wired into a workflow in `.claude/commands/`.
- **On demand** — useful for a specific job; run it by hand when that job comes up.
- **Skip** — doesn't fit this project, or another skill already covers it.

Where two skills overlap, one is chosen so the workflows don't run the same check twice.

## Model and effort routing

Each command and project agent sets `model:` and `effort:` in its frontmatter, so the right model runs without anyone choosing. A command's setting applies to the main session for that turn; an agent's setting applies only to that agent. Aliases (`opus`, `sonnet`, `haiku`) are used so the setting follows the latest model of each family (today Opus 5.5, Sonnet 5.5, Haiku 5.5).

### Defaults by task type

| Task type | Where it runs | Model | Effort | Skills used |
|---|---|---|---|---|
| Research / lookup | `researcher` agent | haiku | low | — (web + repo search) |
| Planning | `architect` agent; `/arch-change` | opus | high | `superpowers:brainstorming`, `superpowers:writing-plans`, `engineering:architecture` (ADR), `grill:architecture` |
| Implementation | `/feature` main session | sonnet | high | `superpowers:test-driven-development`, `superpowers:subagent-driven-development`, domain skills (`supabase:*`, `ui-ux-pro-max:ui-styling`, `design:ux-copy`, `dataviz`) |
| Bug fix | `/bugfix` main session | opus | high | `superpowers:systematic-debugging`, `superpowers:test-driven-development`, `grill:edge-cases`, `engineering:incident-response` (outage only) |
| Deploy change | `/deploy-change` main session; `deploy-checker` agent | sonnet | medium | `engineering:deploy-checklist`, `claude-seo:seo-technical` (after merge) |
| Review | `reviewer` agent | opus | medium | `superpowers:receiving-code-review`, `/simplify`, `/security-review` (auth, sync, API, CSP) |
| Docs | `docs-keeper` agent | sonnet | low | — (Documentation rule in `CLAUDE.md`) |
| Before every PR | main session | (inherits) | (inherits) | `superpowers:verification-before-completion`, `superpowers:finishing-a-development-branch` |
| SEO work on public pages only | main session | sonnet | medium | the `claude-seo` skills marked Use below |

### Difficulty tiers: when to move up or down

The defaults fit a normal task. Override per dispatch with the Agent tool's `model` / `effort` parameters, or `/model` and `/effort` in the main session.

| Tier | Signs | Change |
|---|---|---|
| Easy | One file, copy or config tweak, known cause, docs-only | Drop one step: opus → sonnet, or high → medium. Research stays haiku/low. |
| Normal | One layer, clear request, existing pattern to follow | Use the defaults. |
| Hard | Crosses layers, touches synced data or a Dexie/Supabase migration, cause still unknown after one pass, auth/RLS, a sync race | Planning and debugging: opus at `xhigh`. Implementation: opus at high. Research with several conflicting sources: sonnet at medium. |

Example: "the budget total is wrong after editing a transfer" starts as `/bugfix` on opus/high. If the first root-cause pass shows the bug is in how `sync-queue.ts` replays edits from two devices, it is Hard: re-dispatch `architect` with `effort: xhigh` before writing the fix. A typo in `messages/bn.json` is Easy: run `/bugfix` but switch to sonnet/medium.

Rules:
- Never use `max` effort by default. Use it only when the owner asks, or after `xhigh` has failed twice on the same problem; say so in the PR.
- Move up one step at a time, and only after a real miss (a wrong root cause, a review finding that was a false alarm, a failing check you can't explain). Don't start Hard tasks at `max`.
- `fable` (Fable 5.2) is not used by default; the owner can opt in per task.
- A per-dispatch override and the `CLAUDE_CODE_EFFORT_LEVEL` env var win over frontmatter; an organization effort cap still applies.

## superpowers — process backbone

| Skill | Verdict | Why |
|---|---|---|
| brainstorming | Use | Step 1 of `/feature`: pins down scope before code. |
| writing-plans | Use | Turns the `architect` agent's output into a plan in `/feature`, `/arch-change`. |
| test-driven-development | Use | Every feature and fix starts with a failing test in `tests/`. |
| systematic-debugging | Use | Step 1 of `/bugfix`: root cause before any fix. |
| verification-before-completion | Use | Final step of every workflow: CI commands must pass with output shown. |
| receiving-code-review | Use | Applying `reviewer` findings without blind agreement. |
| subagent-driven-development | Use | For plans with several independent tasks. |
| finishing-a-development-branch | Use | Commit, push, PR at the end of `/feature`. |
| executing-plans | On demand | Same job as subagent-driven-development when working inline. |
| requesting-code-review | On demand | The project `reviewer` agent does this with project rules. |
| dispatching-parallel-agents | On demand | Only for truly independent investigations. |
| using-git-worktrees | On demand | Useful locally for parallel branches; cloud sessions are already isolated. |
| writing-skills | On demand | When editing the commands/agents in `.claude/`. |
| using-superpowers | Use | Loads automatically; makes the other skills fire. |
| diagnosing-superpowers | Skip | Only for debugging the plugin itself. |

## feature-dev

| Skill / agent | Verdict | Why |
|---|---|---|
| code-explorer agent | Use | Traces an existing flow before a large feature. |
| code-architect agent | On demand | The project `architect` agent replaces it because it knows the hard rules. |
| code-reviewer agent | Skip | Overlaps the project `reviewer` agent and `/code-review`. |
| /feature-dev command | Skip | Replaced by the project `/feature` command. |

## grill

| Skill / agent | Verdict | Why |
|---|---|---|
| architecture agent | Use | Step 1 of `/arch-change`. |
| edge-cases agent | Use | Sync and migration risks (offline clients, partial sync); sibling bugs in `/bugfix`. |
| security, testing, error-handling, recon agents | On demand | For a scoped audit of one area. |
| roast | On demand | A full codebase review every few months, not per change. |
| grill-core | Skip | Internal conventions for the grill agents. |

## engineering

| Skill | Verdict | Why |
|---|---|---|
| architecture (ADR) | Use | Writes the ADR in `/arch-change`. |
| deploy-checklist | Use | Step 2 of `/deploy-change`. |
| incident-response | Use | `/bugfix` switches to it when production is down or data is at risk. |
| documentation | On demand | Larger docs (runbooks, onboarding); `docs-keeper` handles routine updates. |
| testing-strategy | On demand | Planning tests for a big feature or an untested area. |
| tech-debt | On demand | Periodic cleanup planning. |
| system-design | On demand | Overlaps `architecture`; use for a brand-new subsystem. |
| code-review | Skip | Overlaps `/code-review` and the `reviewer` agent. |
| debug | Skip | Overlaps systematic-debugging. |
| standup | Skip | Solo project. |

## supabase

| Skill | Verdict | Why |
|---|---|---|
| supabase-postgres-best-practices | Use | Any migration, column type, index or RLS policy. |
| supabase | Use | Auth, RLS, `@supabase/ssr` client issues. |

## Built-in Claude Code skills

| Skill | Verdict | Why |
|---|---|---|
| /security-review | Use | Any change to auth, sync, API routes, CSP or secrets. |
| /simplify | Use | After review in `/feature`. Matches the owner's "simplicity first" rule. |
| /code-review | On demand | Extra correctness pass on a large diff. |
| run | On demand | Launching the app to see a UI change working. |
| dataviz | Use | Any new or changed chart (Recharts). |
| update-config, fewer-permission-prompts | On demand | Adding hooks or permissions to `.claude/settings.json`. |
| session-start-hook | On demand | Only if cloud sessions need `npm ci` on start. |
| init | Skip | CLAUDE.md already exists. |
| claude-api | Skip | The app has no LLM features (rules are deterministic by design). |
| loop, keybindings-help, statusline-setup | Skip | Not project work. |

## Claude Code housekeeping

| Skill | Verdict | Why |
|---|---|---|
| claude-md-management: claude-md-improver | On demand | Periodic audit of `CLAUDE.md`. |
| claude-md-management: revise-claude-md | On demand | Capture lessons from a session into `CLAUDE.md`. |
| claude-code-setup: automation-recommender | On demand | Re-run when the stack changes. |
| andrej-karpathy-skills: karpathy-guidelines | Use | Same rules as the owner's preferences; already summarized in `CLAUDE.md`. |

## Security

| Skill | Verdict | Why |
|---|---|---|
| claude-security: claude-security | On demand | Scan a branch diff or the repo before a big release; heavier than `/security-review`. |
| claude-security: attack-surface-analysis | Skip | Long multi-stage audit; out of proportion for now. |
| claude-security: hosted | Skip | Only if hosted Claude Security is set up for this repo. |
| code-review-plugin: code-review | Skip | Duplicates `/code-review`. |

## UI and design

| Skill | Verdict | Why |
|---|---|---|
| ui-ux-pro-max: ui-styling | Use | The app is shadcn/Radix/Tailwind; used for new screens. |
| design: ux-copy | Use | Microcopy, empty states, errors, in en and bn. |
| design: accessibility-review | On demand | Before shipping a new screen or form. |
| design: design-critique | On demand | Reviewing a screenshot or mockup. |
| frontend-design | On demand | New visual direction (e.g. a landing redesign). |
| ui-ux-pro-max: ui-ux-pro-max, design-system; design: design-system | On demand | Overlapping; pick one when tokens or the design system change. |
| design: user-research, research-synthesis | On demand | There is UX research in `research_notes/`; useful for the next redesign. |
| design: design-handoff | Skip | No separate design team. |
| ui-ux-pro-max: brand, banner-design, design, slides | Skip | Marketing assets, not the app. |

## SEO (public pages: landing, FAQ, guides, tools, `/bn`)

| Skill | Verdict | Why |
|---|---|---|
| claude-seo: seo-hreflang | Use | Every new public page has en + bn versions. |
| claude-seo: seo-schema | Use | JSON-LD on new public pages (`src/components/public/json-ld.tsx`). |
| claude-seo: seo-technical | Use | Post-deploy check of public pages in `/deploy-change`. |
| seo-audit: technical-seo-code-audit | On demand | Reviews head tags, robots, sitemap, canonicals in source with `file:line`; good before merging SEO changes. |
| claude-seo: seo-page, seo-geo, seo-content, seo-sitemap | On demand | Single page, AI answer engines, guide quality, sitemap checks. |
| claude-seo: seo-drift | On demand | Baseline before a risky change, diff after. |
| claude-seo: seo-google, seo-bing | On demand | Need Search Console / Bing API access. |
| claude-seo: seo-audit, seo-plan, seo-cluster, seo-content-brief, seo-agentic | On demand | Full audits and content planning, a few times a year. |
| seo-audit: search-console-data-review, seo-fix-plan | On demand | When the owner exports Search Console data. |
| humanizer | On demand | Polish guide/FAQ copy so it doesn't read as AI-written. |
| claude-seo: seo, seo-page-audit (seo-audit), seo-audit (seo-audit plugin) | Skip | Duplicate entry points to the claude-seo skills above. |
| claude-seo: backlinks, dataforseo, local, maps, ecommerce, shopify, competitor-pages, programmatic, image-gen, publish, posthog, flow | Skip | Paid APIs, local/e-commerce focus, or not how this site works (OG images are static PNGs; guides are TS content, not MDX). |

## Not for this project

| Plugin | Verdict | Why |
|---|---|---|
| marketing (all) | Skip | Campaigns and brand reviews; its seo-audit duplicates claude-seo. |
| small-business (all) | Skip | Runs a business (QuickBooks, payroll, CRM), not app development. |
| canva (all) | Skip | Design files, not code. |
| remotion (all), remotion-motion-graphics | Skip | Video. A promo video is the only fit, and nobody asked. |
| caveman | Skip | Conflicts with the owner's "explain step by step" preference. |
| anthropic-skills: docx, pptx, xlsx, pdf, docs, canvas-design, deep-research, others | Skip | Office files and general research, not this codebase. |
