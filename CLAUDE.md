# featureflag-kit

Reference monorepo for using Claude Code in team workflows. Be concise.

@.claude/standards/coding-standards.md

## Monorepo map

| Dir | Stack | Conventions |
| --- | --- | --- |
| `backend/` | FastAPI + uv | see `backend/CLAUDE.md` |
| `webapp/` | React + Vite + pnpm | see `webapp/CLAUDE.md` |
| `shared/` | TS types + generated client | see `shared/CLAUDE.md` |

## Workflow

- `make check` / `make test` before pushing.
- Plan mode for multi-file or architectural changes; direct execution for single-file fixes.
