# flag-agent — opt-in Agent SDK example

A tiny, **opt-in** demo of the **Claude Agent SDK** (`@anthropic-ai/claude-agent-sdk`):
it runs a **read-only feature-flag audit** from code, using the *same agent loop* the
Claude Code CLI uses. It is the SDK analog of this repo's read-only
[`flag-audit`](../../.claude/skills/flag-audit/SKILL.md) skill (same least-privilege tool gate).

> **Not part of `make check` / `make test` / CI** — it needs network + an `ANTHROPIC_API_KEY`,
> so it's intentionally excluded. Run it by hand.

## Run

```sh
cp .env.example .env        # add your ANTHROPIC_API_KEY
pnpm install
pnpm run audit              # = node --env-file-if-exists=.env index.ts
```

Node 24 runs `index.ts` directly (native TypeScript type-stripping — no build step).

## What it shows (Domain 1 — Agentic Architecture, 27% of the exam)

- **`query({ prompt, options })`** is the SDK entry point — the CLI's agent loop, callable from code.
- **`allowedTools: ["Read", "Grep", "Glob"]`** is least privilege: the agent can investigate but
  **cannot** Edit/Write/Bash, and (by omitting `"Task"`) **cannot spawn subagents**.
- `query()` **streams structured messages** (the programmatic form of `claude --output-format json`);
  the run ends on a terminal `result` message — the SDK's equivalent of `stop_reason: "end_turn"`.

## Python equivalent (not shipped)

```python
from claude_agent_sdk import query, ClaudeAgentOptions

async for message in query(
    prompt="Audit this repo's feature flags (read-only).",
    options=ClaudeAgentOptions(allowed_tools=["Read", "Grep", "Glob"]),
):
    print(message)
```

> Package note: **`@anthropic-ai/claude-agent-sdk`** is the importable SDK.
> **`@anthropic-ai/claude-code`** is the CLI (what [`claude-review.yml`](../../.github/workflows/claude-review.yml.disabled)
> installs) and **cannot** be imported. Pin a version in `package.json` for reproducibility.
