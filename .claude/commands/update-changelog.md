---
allowed-tools: Bash(git show:*), Bash(git tag:*), Bash(git log:*), Read, Edit
description: Add a changelog entry summarizing changes since the last release
---

Add a new entry to this project's changelog.

## Steps

1. Find the changelog file — commonly `CHANGELOG.md`, `docs/changelog.md`, or `docs/changelog.mdx`. If none exists, ask where it should live or propose creating `CHANGELOG.md` at the repo root.
2. Read the most recent entries and match their style, headings, and version/date format.
3. Determine what changed since the last entry: `git log <last-version-tag>..HEAD` (or since the date of the latest entry).
4. Write a concise, user-facing entry — group changes under Added / Changed / Fixed; summarize impact rather than pasting raw commit messages.
5. Show the proposed diff for review before saving.
