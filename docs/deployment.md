# Deployment

## Hosting

- **App:** Vercel, deployed from `main`. Live at https://finance-operating-system.vercel.app/ (`SITE_URL` in `src/lib/constants.ts`).
- **Database/auth (optional sync):** Supabase, free tier. Schema is `supabase/migrations/NNN_*.sql`, applied in order with the SQL editor or `supabase db push`.
- **CI:** `.github/workflows/ci.yml` runs `tsc --noEmit`, lint, tests and the build on every PR to `main`.

## Build

`npm run build` is `next build --webpack`. Keep `--webpack`: `@serwist/next` (configured in `next.config.ts`) only writes `public/sw.js` under webpack, and without it the installed PWA has no offline support. A successful build must leave `public/sw.js` behind.

## Environment variables

Set in Vercel → Project → Settings → Environment Variables (Production and Preview). Placeholders live in `.env.example`.

| Variable | Used by | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `src/infrastructure/supabase/client.ts`, `src/lib/server.ts` | Public. Build needs a value (CI uses a placeholder). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | same | Public anon/publishable key. Never put the service-role key in a `NEXT_PUBLIC_` var. |
| `CRON_SECRET` | `src/app/api/keep-alive/route.ts` | Vercel sends it as `Authorization: Bearer …` to cron routes. Missing → the cron gets 401. |

## Cron

`vercel.json` calls `/api/keep-alive` daily at 03:00 UTC so the free-tier Supabase project isn't paused after 7 idle days.

## Headers

`next.config.ts` sets security headers and the Content-Security-Policy for every route. `connect-src` allows only `'self'` and `https://*.supabase.co`; any new external origin must be added there.

## Search engines

- `verification.google` in `src/app/layout.tsx` keeps the Google Search Console property verified. Don't remove it.
- `src/app/robots.ts` and `src/app/sitemap.ts` generate `/robots.txt` and `/sitemap.xml`. App screens are `noindex`; public pages (landing, FAQ, guides, tools, in `en` and under `/bn`) are indexable.

## Rollout order and rollback

1. Apply new Supabase migrations first (they must be backward compatible, see `CLAUDE.md`).
2. Merge to `main`; Vercel deploys.
3. Roll back with Vercel's Instant Rollback to the previous deployment. A migration stays applied after a rollback, which is why migrations must only add lax columns.
