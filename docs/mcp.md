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
