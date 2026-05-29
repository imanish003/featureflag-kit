# featureflag-kit

A tiny, self-hostable feature-flag service — and a **reference example of using
Claude Code in a team development workflow**. Clone it to bootstrap a new project
with a batteries-included `.claude/` setup.

## What's inside

- `backend/` — FastAPI flags API (Python + uv)
- `webapp/` — React flags UI (TypeScript + Vite + pnpm)
- `shared/` — shared types + a generated client stub
- `.claude/` — the reusable config layer (CLAUDE.md hierarchy, rules, hooks,
  commands, skills, permissions)
- `.github/workflows/` — Claude Code PR review in CI

See `CONTRIBUTING.md` for how the team works with Claude Code, and `ONBOARDING.md`
for new-engineer setup.

## Quickstart

```sh
cp .env.example .env   # fill in GITHUB_TOKEN
make local             # run backend + webapp
make check             # lint/format
make test              # run all tests
```
