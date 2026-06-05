# featureflag-kit

A tiny, self-hostable feature-flag service — and a **reference example of using
Claude Code in a team development workflow**. Clone it to bootstrap a new project
with a batteries-included `.claude/` setup.

## 📚 Part of the Claude Certified Architect – Foundations prep series

> One hands-on project per exam exercise. (Raw Claude **API** where the agentic loop is hand-written; the Agent **SDK** where it isn't.)

| Project | Exercise · Scenario | Focus |
| --- | --- | --- |
| [support-agent-kit](https://github.com/imanish003/support-agent-kit) | Ex 1 · Customer Support | Hand-written agentic loop (raw API), structured tool errors, escalation |
| **featureflag-kit** ← _you are here_ | Ex 2 · Code Gen with Claude Code | CLAUDE.md hierarchy, `.claude/rules`, slash commands, plan mode |
| [structured-extraction-kit](https://github.com/imanish003/structured-extraction-kit) | Ex 3 · Structured Extraction | `tool_use` + JSON schema, validation-retry, Batch API |
| [multi-agent-research-kit](https://github.com/imanish003/multi-agent-research-kit) | Ex 4 · Multi-Agent Research | Agent SDK: coordinator + subagents, hooks, `fork_session`, MCP |

*Exam-prep blog post in each repo: [Ex 1](https://github.com/imanish003/support-agent-kit/blob/main/claude-certification-blog-post.md) · [Ex 2](https://github.com/imanish003/featureflag-kit/blob/main/Claude-Certification-blog-post.md) · [Ex 3](https://github.com/imanish003/structured-extraction-kit/blob/main/claude-certification-blog-post.md) · [Ex 4](https://github.com/imanish003/multi-agent-research-kit/blob/main/claude-certification-blog-post.md).*

*Code-first companion: [**HOW-IT-WORKS.md**](HOW-IT-WORKS.md) — how this project actually runs, narrated from the source instead of the exam rubric.*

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
