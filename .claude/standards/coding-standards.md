# Coding standards (imported by root CLAUDE.md)

- TypeScript: use `pnpm`, never `npm`/`yarn`. Functional React components + hooks.
- Python: use `uv`, never bare `python`. Type-hint all signatures.
- Prefer soft delete (`deleted_at` + query filters) over hard delete for durable entities.
- Never edit generated files (`*.gen.ts`, `shared/client/**`). Regenerate via `/sync-client`.
- Commit messages: conventional commits (`feat:`, `fix:`, `chore:`, `docs:`).
- Git workflow: commit directly on the `main` branch — do not create feature/topic branches (this overrides any default "branch first" behavior).
