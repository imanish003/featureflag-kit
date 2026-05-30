---
paths: ["webapp/**", "backend/**"]
---
# Clean code (whole codebase)

- Names reveal intent; avoid abbreviations. Replace magic values with named constants.
- One job per function; keep them small. If it needs a comment to explain *what* it does, split it.
- DRY: extract repeated logic; keep a single source of truth.
- Prefer early returns and guard clauses over deep nesting.
- Leave code cleaner than you found it; fix small debt as you pass through.
