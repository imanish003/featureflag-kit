---
allowed-tools: Bash(git *), Read, Edit, Glob
description: Sync the current branch with the latest main — fetch, merge, resolve conflicts, verify, push
---

Bring the current branch up to date with the default branch (`main`, or `master` if that's the repo default).

## Steps

1. `git fetch origin` and confirm the working tree is clean. If it's dirty, stash or stop and report — don't merge over uncommitted work.
2. Merge the latest base into the current branch: `git merge origin/main`.
3. If there are conflicts, resolve them:
   - Preserve both sides' intent where the changes are independent.
   - For lockfiles and generated files, regenerate them rather than hand-merging.
4. Run the project's checks and tests (e.g. `make check && make test`, or the project's equivalent) and confirm they pass.
5. Push: `git push`. Never force-push.

Finish with a short summary: what was merged, any conflicts resolved and how, and the test result.
