---
description: Change how finance-os is built or deployed (Vercel, env vars, cron, headers/CSP, service worker, Supabase project)
argument-hint: <the deployment change>
model: sonnet
effort: medium
---

Deployment change: $ARGUMENTS

Follow these steps in order. Skills in `backticks` are installed plugins; if one is missing, do the step by hand and say so. Models and effort per step follow `docs/claude-skills.md` → "Model and effort routing".

1. **Read the current setup.** `docs/deployment.md`, `vercel.json`, `next.config.ts`, `package.json` scripts, `src/sw.ts`, `.github/workflows/ci.yml`. For live state, read (never write) with the Vercel MCP (`get_project`, `list_deployments`) and Supabase MCP (`list_migrations`).
2. **Plan with a checklist.** Use `engineering:deploy-checklist` to list pre-deploy checks, the rollout order, and rollback triggers. Dispatch the `researcher` agent (or use Vercel MCP `search_vercel_documentation`) for current Vercel/Next docs rather than relying on memory.
3. **Change.** Smallest diff. Keep the hard rules: build stays `next build --webpack`, `verification.google` stays, CSP keeps `https://*.supabase.co`, new env vars go in `.env.example`.
4. **Check.** Dispatch the `deploy-checker` agent, then the `reviewer` agent. Run `/security-review` if headers, CSP, cron auth or secrets changed.
5. **Verify locally.** Build with placeholder Supabase env and confirm `public/sw.js` is produced; `npm run start` and `curl -I` an affected route to check headers or status codes.
6. **Docs.** Dispatch the `docs-keeper` agent; `docs/deployment.md` must describe the new setup.
7. **Ship.** Commit, push, open a PR. The PR body lists the manual steps the owner must do (Vercel env vars, Supabase SQL, Search Console) in order, and how to roll back. Never change production settings, env vars or the database yourself without the owner's explicit go-ahead.
8. **After merge**, if the owner asks: watch the Vercel deployment and check the live site (https://finance-operating-system.vercel.app/) with `curl` or `claude-seo:seo-technical` for public pages.
