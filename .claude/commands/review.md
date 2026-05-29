---
description: Run the team code-review checklist on the current diff
---
Review the current git diff (`git diff` and `git diff --staged`) against this checklist:

1. Correctness: logic bugs, off-by-one, error paths.
2. Conventions: matches the area's CLAUDE.md (functional components, uv/pnpm, soft delete).
3. Tests: new behavior has a test; tests assert behavior not internals.
4. No edits to generated files.

Report findings grouped by severity. Do not change files.
