# Exercise 2 notes — mapping to exam domains

featureflag-kit is the deliverable for Claude Certified Architect — Foundations
Exercise 2 (Configure Claude Code for a Team Development Workflow), built to exceed the
exercise with a full Claude Code team-workflow config layer.

## Artifact → exam domain mapping

| Artifact | Exercise step / Domain task | Verified by |
| --- | --- | --- |
| root `CLAUDE.md` + `@import` | Step 1 / Domain 3.1 (hierarchy, @import) | `/memory` lists both files (manual) |
| `backend|webapp|shared/CLAUDE.md` | Step 1 / Domain 3.1 (directory tier) | `/memory` after editing in an area (manual) |
| `.claude/rules/{tests,generated}.md` | Step 2 / Domain 3.3 (glob path-scoping) | `/memory` after opening a test file (manual) |
| `.claude/skills/flag-audit` (`context: fork`, `allowed-tools`) | Step 3 / Domain 3.2 | invoke skill; runs isolated, cannot edit (manual) |
| `.mcp.json` (`${GITHUB_TOKEN}`) + `~/.claude.json` | Step 4 / Domain 2.4 | `/mcp` shows both servers (manual) |
| plan-mode-vs-direct drills | Step 5 / Domain 3.4 | drills below |
| `.claude/settings.json` permissions | Domain 3 (team config) | fewer prompts for safe cmds (manual) |
| hooks (block-generated, format) | Domain 1.5 (deterministic enforcement) | blocked edit + auto-format (manual; scripts unit-tested via piped JSON) |
| `.claude/commands/*` | Domain 3.2 (project commands) | `/scaffold-flag` runs (manual) |
| `claude-review.yml` (`-p`, `--json-schema`) | Domain 3.6 (CI) | YAML+schema valid locally; PR run posts findings (needs GitHub push) |

## Plan-mode-vs-direct drills (Step 5 / Domain 3.4)

- **Drill 1 — DIRECT EXECUTION (done):** add lowercase-kebab validation to `FlagCreate`.
  Single file, clear scope → direct execution. Implemented TDD; see
  `backend/app/models.py` + `backend/app/tests/test_validation.py`.
- **Drill 2 — PLAN MODE (recorded):** migrate the `enabled` boolean to a `state` enum.
  Touches `backend/app/models.py`, `backend/app/main.py`, `shared/types.ts`,
  `shared/client/index.gen.ts` (via `/sync-client`), `webapp/src/FlagToggle.tsx`.
  Multi-file, cross-area, rework risk → plan mode. Not executed — the drill illustrates
  WHEN to choose plan mode.
- **Drill 3 — PLAN MODE (recorded):** add per-environment flag overrides. Multiple valid
  designs (per-env column, override table, layered config) → explore in plan mode first.
  Not executed.

## Deferred manual verification (need an interactive `claude` session)

A subagent build cannot run an interactive Claude Code session, so these are verified by
hand from inside this repo:

- `claude` → `/memory`: root + directory CLAUDE.md tiers load by location; `.claude/rules/*`
  load when a matching file is open.
- `claude` → `/mcp`: shared `github` server connects (`${GITHUB_TOKEN}` expands) and a
  personal `~/.claude.json` server connects simultaneously.
- Ask Claude to edit `shared/client/index.gen.ts` → PreToolUse hook blocks it.
- Edit any `.ts`/`.py` file → PostToolUse hook auto-formats it.
- Run `/scaffold-flag` with no argument → it prompts for the key (argument-hint).
- Invoke the `flag-audit` skill → runs forked / read-only.
- Open a PR on GitHub (with `ANTHROPIC_API_KEY` secret) → `claude-review.yml` posts findings.

## Intentionally skipped

- External shareable onboarding link (ShareOnboardingGuide) — skipped by request; the
  in-repo `ONBOARDING.md` is the source of truth.
