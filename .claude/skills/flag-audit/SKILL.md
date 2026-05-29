---
name: flag-audit
description: Use when asked to audit feature flags for staleness or inconsistency. Reports flags that look unused or contradict conventions.
context: fork
allowed-tools: Read, Grep, Glob
---
# Flag audit

Produce a read-only report of the feature flags defined in this repo.

1. Grep `backend/` and tests for flag keys (string literals passed to `FlagCreate` / `/flags`).
2. For each key, note where it is defined and whether a test references it.
3. Flag as STALE any key referenced only in a test and nowhere else.
4. Output a markdown table: key | defined-in | referenced-by | status.

Do not modify any files. This skill is read-only by design (`allowed-tools` excludes Edit/Write/Bash).
