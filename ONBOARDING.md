# Onboarding — new engineer in 15 minutes

Welcome! This repo is a reference for how we use Claude Code as a team.

## 1. Tooling

Install the versions in `.tool-versions` (`asdf install` or manually): Node 24, pnpm, Python 3.13, uv.

## 2. Clone & run

```bash
cp .env.example .env   # set GITHUB_TOKEN
cd backend && uv sync && cd ..
cd webapp && pnpm install && cd ..
make test
```

Prefer named `.localhost` URLs over ports? `make portless` prints an optional
[portless](https://github.com/vercel-labs/portless) workflow (see README). Not required.

## 3. Open in Claude Code

Run `claude` at the repo root. Try:
- `/memory` — see which CLAUDE.md / rule files are active.
- `/mcp` — see the connected GitHub MCP server.
- `/scaffold-flag my-first-flag` — scaffold a flag end-to-end.
- Invoke the `flag-audit` skill — a read-only flag report.

## 4. How we work

Read `CONTRIBUTING.md` for plan-mode-vs-direct guidance and the full command/skill/hook list.
