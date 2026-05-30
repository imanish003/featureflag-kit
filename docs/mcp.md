# MCP servers

## Shared (project-scoped) — `.mcp.json`

The GitHub server is committed for the whole team. It reads `${GITHUB_TOKEN}` from your
environment (set it in `.env` / your shell), so no secret is committed.

## Personal (user-scoped) — `~/.claude.json`

Add experimental servers locally so they do NOT affect teammates. Example:

```json
{
  "mcpServers": {
    "scratch-fetch": { "command": "npx", "args": ["-y", "@modelcontextprotocol/server-fetch"] }
  }
}
```

Run `claude` in this repo and `/mcp` to confirm BOTH the shared `github` server and your
personal `scratch-fetch` server are connected simultaneously.

## Resources as content catalogs

Prefer exposing a read-only **resource** (e.g. a flags catalog) over an exploratory tool when
agents just need to see what data exists — it avoids round-trip tool calls. (Stub/example only;
this repo does not ship a custom MCP server.)

## Adding a server from the CLI

Instead of hand-editing JSON:

```sh
claude mcp add scratch-fetch -- npx -y @modelcontextprotocol/server-fetch
```

Defaults to **user scope** (`~/.claude.json`) — it does NOT touch the committed `.mcp.json`.
Use `claude mcp add --scope project ...` to write to `.mcp.json` (shared with the team) instead.

## Pre-approving MCP tools (permission granularity)

MCP permission rules use double underscores, at two granularities:

- `mcp__github` — approve the **whole server** (all its tools). Convenient for interactive
  sessions; put it in `.claude/settings.local.json` (see `.claude/settings.local.example.json`).
- `mcp__github__create_issue` — approve a **single tool**. This tool-level form is what a
  **GitHub Actions** `allowed_tools` list must use — CI has no interactive prompt, so every MCP
  tool has to be listed explicitly.

## `CLAUDE.local.md` (personal memory)

For project notes you do NOT want to share, add a `CLAUDE.local.md` at the repo root and
**gitignore it**. It loads alongside the committed `CLAUDE.md` hierarchy but stays personal —
distinct from the user tier (`~/.claude/CLAUDE.md`, which applies to all your projects).
