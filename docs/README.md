# finance-os docs

- [`deployment.md`](deployment.md) — how the app is built, hosted and configured (Vercel, Supabase, env vars, cron).
- [`adr/`](adr/) — architecture decision records. Copy [`adr/0000-template.md`](adr/0000-template.md) to `adr/NNNN-short-title.md`, numbered after the highest one.
- [`claude-skills.md`](claude-skills.md) — which installed Claude skills this project uses, and why.
- [`../CHANGELOG.md`](../CHANGELOG.md) — user-visible changes.
- [`../CLAUDE.md`](../CLAUDE.md) — project rules and the change workflows (`/feature`, `/bugfix`, `/arch-change`, `/deploy-change`).

Which doc a change must update is decided by the "Documentation rule" table in `CLAUDE.md`; the `docs-keeper` agent checks it before every PR.
