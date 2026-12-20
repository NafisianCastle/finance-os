---
description: Build a new feature or behavior change in finance-os (plan → TDD → review → docs → PR)
argument-hint: <what the feature should do>
model: sonnet
effort: high
---

Feature request: $ARGUMENTS

Follow these steps in order. Skills in `backticks` are installed plugins; if one is missing, do the step by hand and say so. Models and effort per step follow `docs/claude-skills.md` → "Model and effort routing".

1. **Clarify.** Use `superpowers:brainstorming` to pin down what the feature does, for whom, and what is out of scope. Write down assumptions. If the request has two readings, pick the likelier and say which.
2. **Explore and plan.** Dispatch the `architect` agent with the clarified request. For large or unfamiliar areas, first dispatch `feature-dev:code-explorer` to trace the existing flow. Turn the architect's output into a plan with `superpowers:writing-plans`.
   - Depends on a library API, browser feature or service behavior you haven't checked for the installed version → dispatch the `researcher` agent first.
   - Touches Supabase schema, RLS or the sync queue → also load `supabase:supabase-postgres-best-practices` (and `supabase:supabase` for auth/RLS).
   - New screen or component → load `ui-ux-pro-max:ui-styling` (shadcn/Radix/Tailwind) and keep to the existing components in `src/components/ui/`.
   - New UI copy → `design:ux-copy`, then write both `messages/en.json` and `messages/bn.json`.
   - New chart → `dataviz` (charts use Recharts).
   - New public page → `claude-seo:seo-hreflang` and `claude-seo:seo-schema` for the head tags.
3. **Implement with tests first.** Use `superpowers:test-driven-development`: a failing test in the matching `tests/<layer>/` folder, then the code. For a plan with several independent tasks, use `superpowers:subagent-driven-development`.
4. **Review.** Dispatch the `reviewer` agent. If the diff touches auth, sync, API routes or user data, also run `/security-review`. If it touches deploy files (see `deploy-checker` description), dispatch `deploy-checker`. Fix every blocker and should-fix with `superpowers:receiving-code-review` (verify each finding before acting on it).
5. **Simplify.** Run `/simplify` on the diff; keep only changes that make it smaller or clearer.
6. **Docs.** Dispatch the `docs-keeper` agent.
7. **Verify.** Use `superpowers:verification-before-completion`: run `npx tsc --noEmit && npm run lint && npm run test` and the build with placeholder Supabase env. Paste the result.
8. **Ship.** Commit, push, open a PR (`superpowers:finishing-a-development-branch`). PR body: what changed, how it was verified, docs touched, manual steps for the owner.
