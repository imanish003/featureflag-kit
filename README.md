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
- `examples/flag-agent/` — opt-in Claude **Agent SDK** demo (read-only flag audit); needs an API key, excluded from `make check`/`test`

See `CONTRIBUTING.md` for how the team works with Claude Code, and `ONBOARDING.md`
for new-engineer setup.

## Quickstart

```sh
cp .env.example .env   # fill in GITHUB_TOKEN
make local             # run backend + webapp
make check             # lint/format
make test              # run all tests
```

## Portless (optional)

The default workflow above runs the backend on `:8000` and the webapp on `:5173`.
You can instead use [portless](https://github.com/vercel-labs/portless) to get stable,
named `.localhost` URLs over HTTPS — no ports to remember.

One-time setup:

```sh
npm i -g portless
portless trust         # adds the local CA to your system trust store
```

Then run each service through portless (see `make portless` for the exact commands):

```sh
# backend → https://api.featureflag.localhost
cd backend && CORS_ORIGINS=https://app.featureflag.localhost \
  portless api.featureflag sh -c 'uv run uvicorn app.main:app --reload --port $PORT'

# webapp → https://app.featureflag.localhost
cd webapp && VITE_API_BASE=https://api.featureflag.localhost \
  portless app.featureflag pnpm dev
```

Open `https://app.featureflag.localhost`. This path is fully opt-in — the `:8000`
workflow, `make check`, `make test`, and CI are unaffected. `.localhost` auto-resolves
to 127.0.0.1; Safari users run `portless hosts sync`. Clean up orphaned routes with
`portless prune`.
