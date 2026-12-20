# Changelog

User-visible changes to Finance OS. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Add entries under `[Unreleased]` in the same PR as the change.

## [Unreleased]

### Added
- Development: Claude Code workflows (`/feature`, `/bugfix`, `/arch-change`, `/deploy-change`), project agents, and a `docs/` folder with deployment notes and an ADR template.
- Development: each Claude Code workflow and agent now picks its model and effort by task type, with a `researcher` agent for docs and version lookups (see `docs/claude-skills.md`).
