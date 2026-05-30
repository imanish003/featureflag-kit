---
paths: ["webapp/**", "backend/**"]
---
# Comments & docstrings

- Prefer self-documenting code; comment *why*, not *what*.
- No commented-out code and no change-log / metadata comments — git history owns that.
- Document public APIs, non-obvious side effects, and tricky algorithms.
- Python: docstrings on public functions/classes. TypeScript: JSDoc only where it adds non-obvious context.
- Keep comments truthful and current; delete stale ones rather than letting them rot.
- `TODO`/`FIXME` must state what and why (ideally with a ticket), not just "TODO".
