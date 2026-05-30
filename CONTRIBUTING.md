# Contributing — how we use Claude Code

## Setup

1. `cp .env.example .env` and set `GITHUB_TOKEN`.
2. `cd backend && uv sync` · `cd webapp && pnpm install`.
3. `make test` should pass.

`make local` runs the services on fixed ports; `make portless` is an optional
named-`.localhost` workflow (see README). Portless is never required for `make check`,
`make test`, or CI.

## When to use plan mode vs direct execution

- **Direct execution:** single-file, clear scope (e.g. add one validation check).
- **Plan mode:** multi-file changes, migrations, or anything with multiple valid designs.

## The Claude Code config layer

- **CLAUDE.md hierarchy:** root (universal) + per-area (`backend|webapp|shared/CLAUDE.md`).
- **Rules** (`.claude/rules/`): path-scoped conventions loaded when a matching file is open —
  React, TypeScript, accessibility, performance, frontend testing, Python/FastAPI, clean code,
  comments, security, scope discipline, plus tests and generated files.
- **Permissions** (`.claude/settings.json`): safe commands are pre-approved; `git push` is denied.
- **Hooks:** edits auto-format; edits to generated files are blocked. Run `/sync-client` instead.
- **Commands:** `/review`, `/pr-desc`, `/scaffold-flag <key>`, `/sync-client`.
- **Skill:** `flag-audit` (read-only flag staleness report).
- **MCP:** see `docs/mcp.md`.

## Before pushing

`make check && make test`, then `/review` on your diff.

## Code review

- Open a PR; GitHub auto-requests reviewers from `CODEOWNERS`, and
  `.github/auto_assign.yml` round-robins from the reviewer pool as the team grows.
- CI (`ci.yml`) and CodeQL must be green before merge.
- Fill in the PR template; use `/pr-desc` to draft the summary.
