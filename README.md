# featureflag-kit

A tiny, self-hostable feature-flag service — and a **reference example of using
Claude Code in a team development workflow**. Clone it to bootstrap a new project
with a batteries-included `.claude/` setup.

## 📚 Part of the Claude Certified Architect – Foundations prep series

> One hands-on project per exam exercise. (Raw Claude **API** where the agentic loop is hand-written; the Agent **SDK** where it isn't.)

| Project | Exercise · Scenario | Focus |
| --- | --- | --- |
| [support-agent-kit](https://github.com/imanish003/support-agent-kit) | Ex 1 · Customer Support | Hand-written agentic loop (raw API), structured tool errors, escalation |
| **featureflag-kit** ← _you are here_ | Ex 2 · Code Gen with Claude Code | CLAUDE.md hierarchy, `.claude/rules`, slash commands, plan mode |
| [structured-extraction-kit](https://github.com/imanish003/structured-extraction-kit) | Ex 3 · Structured Extraction | `tool_use` + JSON schema, validation-retry, Batch API |
| [multi-agent-research-kit](https://github.com/imanish003/multi-agent-research-kit) | Ex 4 · Multi-Agent Research | Agent SDK: coordinator + subagents, hooks, `fork_session`, MCP |

*Exam-prep blog post in each repo: [Ex 1](https://github.com/imanish003/support-agent-kit/blob/main/claude-certification-blog-post.md) · [Ex 2](https://github.com/imanish003/featureflag-kit/blob/main/Claude-Certification-blog-post.md) · [Ex 3](https://github.com/imanish003/structured-extraction-kit/blob/main/claude-certification-blog-post.md) · [Ex 4](https://github.com/imanish003/multi-agent-research-kit/blob/main/claude-certification-blog-post.md).*

## What's inside

- `backend/` — FastAPI flags API (Python + uv)
- `webapp/` — React flags UI (TypeScript + Vite + pnpm)
- `shared/` — shared types + a generated client stub
- `.claude/` — the reusable config layer (CLAUDE.md hierarchy, rules, hooks,
  commands, skills, permissions)
- `.github/workflows/` — Claude Code PR review in CI
- `examples/flag-agent/` — opt-in Claude **Agent SDK** demo (read-only flag audit); needs an API key, excluded from `make check`/`test`

See `CONTRIBUTING.md` for how the team works with Claude Code, and `ONBOARDING.md`
for new-engineer setup.

## Quickstart

```sh
cp .env.example .env   # fill in GITHUB_TOKEN
make local             # run backend + webapp
make check             # lint/format
make test              # run all tests
```

## Portless (optional)

The default workflow above runs the backend on `:8000` and the webapp on `:5173`.
You can instead use [portless](https://github.com/vercel-labs/portless) to get stable,
named `.localhost` URLs over HTTPS — no ports to remember.

One-time setup:

```sh
npm i -g portless
portless trust         # adds the local CA to your system trust store
```

Then run each service through portless (see `make portless` for the exact commands):

```sh
# backend → https://api.featureflag.localhost
cd backend && CORS_ORIGINS=https://app.featureflag.localhost \
  portless api.featureflag sh -c 'uv run uvicorn app.main:app --reload --port $PORT'

# webapp → https://app.featureflag.localhost
cd webapp && VITE_API_BASE=https://api.featureflag.localhost \
  portless app.featureflag pnpm dev
```

Open `https://app.featureflag.localhost`. This path is fully opt-in — the `:8000`
workflow, `make check`, `make test`, and CI are unaffected. `.localhost` auto-resolves
to 127.0.0.1; Safari users run `portless hosts sync`. Clean up orphaned routes with
`portless prune`.

---

## How it works (code-first walkthrough)

A code-first walkthrough of this repo — what the **Claude Code config layer** does, what the **feature-flag app** does, and *why* both are built the way they are. This is the companion to the exam-oriented [blog post](Claude-Certification-blog-post.md): that one is organized by exam task; this one is organized by **the running system** — the config that governs how Claude generates code here, and the app that config produces and guards.

> **Audience:** an engineer comfortable with TypeScript/Node and Python who wants to understand this codebase end to end — to extend it, clone its `.claude/` setup into a new project, or learn the Claude Code configuration mechanics it demonstrates. No exam knowledge assumed.

---

## Cheatsheet

**What it is:** two things welded together. (1) A tiny, real, full-stack **feature-flag service** — FastAPI backend + React/Vite webapp + shared types + a generated client. (2) A batteries-included **`.claude/` configuration layer** that turns an ordinary monorepo into a *governed, agent-ready team workflow*: a CLAUDE.md hierarchy, path-scoped rules, slash commands, skills, hooks, permissions, and CI review. **The app is deliberately small so the config layer is the star** — the app is the realistic codebase the config governs.

**The config/codegen layer at a glance** (all under [.claude/](.claude/) + root files):

| Mechanism | Where | What it does | Always-on? |
| --- | --- | --- | --- |
| **CLAUDE.md hierarchy** | [CLAUDE.md](CLAUDE.md) (project) → [backend/CLAUDE.md](backend/CLAUDE.md) · [webapp/CLAUDE.md](webapp/CLAUDE.md) · [shared/CLAUDE.md](shared/CLAUDE.md) (directory) | Layered standing instructions; root `@import`s [coding-standards.md](.claude/standards/coding-standards.md) | Project tier always; directory tier when you work in that dir |
| **Path-scoped rules** | [.claude/rules/](.claude/rules/) (13 files) | Conventions that load **only when an open file matches a `paths:` glob** | On glob match (some rules are global — no `paths:`) |
| **Commands / Skills** | [.claude/commands/](.claude/commands/) · [.claude/skills/](.claude/skills/) | **Merged system** — both create the same slash command; `commands/` is the legacy location. Invocation control via frontmatter: default = user + Claude; `disable-model-invocation: true` = user-only; `user-invocable: false` = Claude-only. Skills add `context: fork`, `allowed-tools`, and can bundle supporting files — e.g. [flag-audit](.claude/skills/flag-audit/SKILL.md). Skills are recommended. | Invoked on demand; skills can run isolated |
| **Hooks** | [.claude/settings.json](.claude/settings.json) + [.claude/hooks/](.claude/hooks/) | **Deterministic** interception: `PreToolUse` blocks generated-file edits; `PostToolUse` auto-formats + type-checks | Fire automatically on `Edit`/`Write` |
| **Permissions** | [.claude/settings.json](.claude/settings.json) | `allow` safe commands, `deny` destructive/secret-reading ones | Always |
| **MCP** | [.mcp.json](.mcp.json) | Project-scoped GitHub server via `${GITHUB_TOKEN}` env expansion | On connect |
| **CI review** | [.github/workflows/](.github/) (`*.yml.disabled`) | Headless `claude -p … --json-schema` PR review | On PR (disabled in study repo) |

**The feature-flag app's core concepts:**

| Concept | One-liner |
| --- | --- |
| **Flag** | A named toggle that turns behavior on/off **without a deploy**. Identified by `key`. See [CONTEXT.md](CONTEXT.md). |
| **Key** | Stable identity, **lowercase-kebab-case**, validated at the API boundary (`FlagCreate`, [backend/app/models.py](backend/app/models.py)). |
| **Enabled** | On/off. **Defaults to `False` on creation** — fail safe, not fail open. |
| **Soft delete** | Delete sets `deleted_at`; reads filter deleted rows. Never hard-deleted. ([backend/app/store.py](backend/app/store.py)) |
| **Generated client** | [shared/client/index.gen.ts](shared/client/index.gen.ts) — **never hand-edited**; regenerated via `/sync-client`, manual edits hook-blocked. |
| **Optimistic toggle** | The webapp flips the switch in cache instantly, rolls back on failure ([webapp/src/api/flags.ts](webapp/src/api/flags.ts)). |

**Key terms / glossary (Claude Code mechanics):**

- **CLAUDE.md tier** — *user* (`~/.claude/CLAUDE.md`, personal, not in git) → *project* (root `CLAUDE.md`, shared) → *directory* (subdir `CLAUDE.md`). Layered by **location**.
- **`@import`** — `@path/to/file.md` on its own line pulls another markdown file into a CLAUDE.md (root here imports the standards file). Modular, not a monolith.
- **Path-scoped rule** — a `.claude/rules/*.md` with `paths:` YAML frontmatter; loads **only** when an open file matches the glob. **Orthogonal to the three tiers** — not a fourth child tier.
- **Command / skill** — **merged system**: `commands/*.md` and `skills/<name>/SKILL.md` both create the same slash command (`commands/` is a legacy location). By default user + Claude can both invoke. Invocation control via frontmatter: `disable-model-invocation: true` → user-only; `user-invocable: false` → Claude-only. Skills additionally support `context: fork` (isolated subagent), `allowed-tools` (hard tool restriction), `argument-hint` (display hint), and bundled supporting files. Skills are the recommended approach.
- **Hook** — a shell command Claude runs on a lifecycle event. **`PreToolUse` can block (exit 2); `PostToolUse` transforms/advises (always exit 0 here).** Deterministic, unlike prompt instructions.
- **`tool_choice`** — `"auto"` (text or tool) · `"any"` (some tool) · forced `{type:"tool",name:…}` (that tool).
- **Plan mode vs direct execution** — plan = multi-file/architectural/multiple valid designs; direct = single-file, clear scope.

**Key commands** (from [Makefile](Makefile) + package manifests):

```sh
make local        # backend (:8000) + webapp (:5173) in parallel
make check        # ruff (backend) + prettier (webapp), no writes
make check-fix    # same, but auto-fix/format
make test         # uv run pytest -v  +  pnpm test --run
# inside `claude`:  /scaffold-flag <key> · /sync-client · /review · /memory · /mcp
```

**The biggest gotchas:**

- **Some `.claude/rules/*.md` files carry a `paths:` glob and some don't.** Glob-bearing ones (`tests.md`, `generated.md`, `python-fastapi.md`, `react.md`, …) load only when a matching file is open; the global ones (`clean-code.md`, `comments.md`, `security.md`, `anti-overengineering.md`) apply everywhere. **Use a rule's glob — not a directory `CLAUDE.md` — when a convention follows files scattered across the tree** (e.g. `*.test.tsx` next to each component).
- **`allowed-tools` (skill frontmatter) is a hard gate; `argument-hint` is not.** The [flag-audit](.claude/skills/flag-audit/SKILL.md) skill *physically cannot* Edit/Write because it lists only `Read, Grep, Glob`. The "ask for the key if empty" in [scaffold-flag](.claude/commands/scaffold-flag.md) is a **prompt-body instruction (probabilistic)**, not enforcement.
- **The generated client is protected by a hook, not just a comment.** [block-generated.sh](.claude/hooks/block-generated.sh) exits 2 on any `Edit`/`Write` to `*.gen.ts` or `shared/client/*`. The prompt-level rule in [coding-standards.md](.claude/standards/coding-standards.md) is the soft layer; the hook is the deterministic backstop.
- **Hook paths use `$CLAUDE_PROJECT_DIR`, not `$PWD`.** Hooks run with an unpredictable CWD; resolving from the project dir is what makes them portable.
- **This repo commits directly to `main`** — [coding-standards.md](.claude/standards/coding-standards.md) explicitly overrides any default "branch first" behavior. And `git push` is in the **`deny`** list, so Claude can commit but never push.
- **CI workflows ship as `*.yml.disabled`** so they don't fire in a study repo. The config is real; it's just parked.

---

## 1. The 30-second mental model

This repo answers one question: **how do you configure Claude Code so an *agent* generates and maintains code the way your *team* wants — reliably, not just usually?**

The trick is that **prompts are probabilistic and config is deterministic**, so the project layers them. Soft guidance (CLAUDE.md, rules, command prompts) shapes *most* of what Claude does. Hard guarantees (hooks, permissions, `allowed-tools`) catch the cases where "most" isn't good enough. The feature-flag app exists only to give that config a small-but-complete codebase to govern: it has a typed backend, a React frontend, **shared types**, a **generated artifact**, **input validation**, and **soft delete** — exactly the surfaces that make each config mechanism worth demonstrating.

```mermaid
flowchart TD
  subgraph CFG["Claude Code config layer (.claude/ + root)"]
    CM["CLAUDE.md hierarchy<br/>(standing instructions)"]
    RL[".claude/rules/*<br/>(path-scoped conventions)"]
    CMD["commands / skills<br/>(reusable prompts)"]
    HK["hooks<br/>(deterministic gates)"]
    PERM["settings.json<br/>(permissions)"]
  end
  DEV["engineer + Claude Code"] --> CFG
  CFG -->|"shapes what gets generated"| APP
  subgraph APP["feature-flag app"]
    BE["backend/ FastAPI"]
    SH["shared/ types + index.gen.ts"]
    WA["webapp/ React"]
  end
  HK -. "blocks edits to" .-> SH
  BE -- "/sync-client regenerates" --> SH
  SH -- "imported by" --> WA
```

Everything below expands a box. We start with the config layer (it's the point), then the app it governs, then the trade-offs.

---

## 2. The config layer: how Claude Code is told what to do here

### 2.1 The CLAUDE.md hierarchy — layered by location

There are three tiers, loaded by *where the file sits*:

- **User tier** — `~/.claude/CLAUDE.md`: personal, applies to every project, **not in git**. (Not in this repo by design — team conventions must not live here.)
- **Project tier** — the root [CLAUDE.md](CLAUDE.md): shared via git, loaded for the whole repo.
- **Directory tier** — [backend/CLAUDE.md](backend/CLAUDE.md), [webapp/CLAUDE.md](webapp/CLAUDE.md), [shared/CLAUDE.md](shared/CLAUDE.md): loaded when you're working in that area.

The root file stays deliberately lean and delegates. **It `@import`s the standards file and points to the directory tiers** rather than inlining everything:

```markdown
# featureflag-kit
Reference monorepo for using Claude Code in team workflows. Be concise.

@.claude/standards/coding-standards.md   <!-- @import: modular, not a monolith -->

## Monorepo map
| Dir | Stack | Conventions |
| backend/ | FastAPI + uv | see backend/CLAUDE.md |   <!-- defer detail to the directory tier -->
| webapp/  | React + Vite + pnpm | see webapp/CLAUDE.md |
```

**Why this shape:** a single giant CLAUDE.md is always loaded and burns context on conventions irrelevant to the file you're touching. By keeping the root *thin* (a map + an `@import`) and pushing area detail into directory-tier files, Claude only carries the backend conventions when it's in `backend/`. The `@import` keeps the *universal* rules (pnpm-not-npm, uv-not-python, soft-delete, commit-on-main) in one editable place ([coding-standards.md](.claude/standards/coding-standards.md)) instead of duplicated per area.

The directory files are tiny and concrete — [backend/CLAUDE.md](backend/CLAUDE.md) is four bullets:

```markdown
# backend conventions
- FastAPI + uv. Run: `uv run uvicorn app.main:app --reload`.
- Soft delete via `deleted_at`; `list()` filters deleted rows.
- Tests: pytest with `TestClient`, named `test_*.py` under `app/tests/`.
```

> One subtlety worth bolding: [coding-standards.md](.claude/standards/coding-standards.md) says **"commit directly on the `main` branch — do not create feature/topic branches (this overrides any default 'branch first' behavior)."** That's a CLAUDE.md instruction *deliberately countermanding* Claude Code's built-in default — a clean example of project config beating baked-in behavior.

```mermaid
flowchart TD
  U["USER tier — ~/.claude/CLAUDE.md<br/>personal, NOT in git (absent here)"]
  P["PROJECT tier — root CLAUDE.md<br/>@import coding-standards.md (shared via git)"]
  D["DIRECTORY tier — backend|webapp|shared/CLAUDE.md"]
  R[".claude/rules/*.md<br/>path-scoped: load only on a matching open file"]
  U --> P --> D
  P -. "orthogonal, loads on glob match" .-> R
```

### 2.2 Path-scoped rules — conventions that follow files, not directories

[.claude/rules/](.claude/rules/) holds 13 markdown files. The important distinction: **some carry a `paths:` glob in YAML frontmatter and load *only* when an open file matches; others have no frontmatter and apply globally.**

Path-scoped example — [.claude/rules/tests.md](.claude/rules/tests.md):

```markdown
---
paths: ["**/*.test.tsx", "**/test_*.py"]   # test files live ALL OVER the tree
---
# Test conventions (apply to test files anywhere)
- One behavior per test; name tests for the behavior, not the function.
- No mocking of the system under test; mock only external boundaries.
```

The full breakdown (verified against the files):

| Rule file | `paths:` glob | Loads when |
| --- | --- | --- |
| [tests.md](.claude/rules/tests.md) | `**/*.test.tsx`, `**/test_*.py` | any test file open |
| [generated.md](.claude/rules/generated.md) | `**/*.gen.ts`, `shared/client/**/*` | a generated file open |
| [python-fastapi.md](.claude/rules/python-fastapi.md) | `backend/**/*.py` | backend Python open |
| [react.md](.claude/rules/react.md) | `webapp/**/*.tsx`, `webapp/**/*.jsx` | a React component open |
| react-performance, accessibility, styling, frontend-testing, typescript | webapp/TS globs | matching frontend file open |
| **clean-code, comments, security, anti-overengineering** | **(none)** | **always** |

> **The killer distinction this demonstrates:** when a convention applies to files **spread across many directories** (`*.test.tsx` sitting next to each component, `*.gen.ts` anywhere), a directory `CLAUDE.md` *can't* follow them — it's directory-bound. **A `paths:` glob can.** And the genuinely universal stuff (clean-code, security) is left frontmatter-less so it's always in context. The rules dir is *orthogonal* to the three CLAUDE.md tiers, not a fourth child of them.

### 2.3 Commands — reusable, parameterized prompts

> **Note:** commands and skills are a merged system. A file in `.claude/commands/` and one in `.claude/skills/<name>/SKILL.md` create the same slash command and behave identically — `commands/` is the legacy single-file location. See §2.4 for the structural difference and invocation-control frontmatter.

[.claude/commands/](.claude/commands/) holds project-scoped prompts (shared via git; the `~/.claude/commands/` equivalent would be personal). Each is a markdown file; YAML frontmatter can declare `description` and `argument-hint`. The codegen-relevant ones:

**[/scaffold-flag](.claude/commands/scaffold-flag.md)** — the most "codegen" of the commands. It encodes the cross-area knowledge a human would otherwise have to remember:

```markdown
---
argument-hint: <flag-key>
description: Scaffold a new feature flag across backend, shared, and webapp
---
Create a new feature flag with key "$ARGUMENTS". Follow each area's CLAUDE.md:
- backend: add a test in `app/tests/` asserting the flag can be created and listed.
- shared: no type change needed (Flag is generic) — confirm.
- webapp: no code change needed (FlagsRoute renders all flags) — confirm.
If "$ARGUMENTS" is empty, ask for the flag key before doing anything.
```

Note **why** this is interesting: the command *knows the architecture* — that `Flag` is generic so adding a flag needs no type change, and the UI renders all flags so no component change. It turns tribal knowledge into an executable prompt. And the "ask if empty" line is a **prompt-body check (probabilistic)** — `argument-hint` only supplies the autocomplete display string; it does not enforce a required argument.

**[/sync-client](.claude/commands/sync-client.md)** — the *only* sanctioned way to change the generated client (everything else is hook-blocked):

```markdown
---
description: Regenerate the shared generated client from the backend API
---
Regenerate `shared/client/index.gen.ts` to match `backend/app/main.py` routes.
This is the ONLY sanctioned way to change that file (it is hook-blocked for manual edits).
Keep the GENERATED header comment at the top.
... const BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8000";
```

**[/review](.claude/commands/review.md)** is the local twin of the CI reviewer — a categorical checklist (correctness / conventions / tests / no-generated-edits) that's reused headlessly in CI (§2.6). **[/new-spec](.claude/commands/new-spec.md)** is the interview-before-you-build pattern: it tells Claude to interrogate you with the `AskUserQuestionTool` until a spec is complete, *then* write it — the manual cousin of plan mode.

### 2.4 Skills — recommended approach, with invocation control and a hard tool gate

Skills live at `.claude/skills/<name>/SKILL.md`. They are functionally identical to `commands/*.md` files for slash-command purposes, but skills live in their own directory so they can bundle supporting files and scripts — and they support two additional frontmatter properties for invocation control:

- **`disable-model-invocation: true`** — user-only invocation. Use for side-effecting commands like `/commit`, `/deploy`, `/send-slack-message` that should never fire automatically.
- **`user-invocable: false`** — Claude-only. Use for background knowledge that isn't a meaningful user command.

By default (no frontmatter) both user and Claude can invoke any skill or command. The load-bearing skill for this repo is [flag-audit](.claude/skills/flag-audit/SKILL.md):

```markdown
---
name: flag-audit
description: Use when asked to audit feature flags for staleness or inconsistency...
context: fork                    # run in an ISOLATED subagent — its output won't pollute the main chat
allowed-tools: Read, Grep, Glob  # HARD gate: it physically cannot Edit/Write/Bash
---
# Flag audit
Produce a read-only report of the feature flags defined in this repo.
1. Grep backend/ and tests for flag keys ...
Do not modify any files. This skill is read-only by design (`allowed-tools` excludes Edit/Write/Bash).
```

Two frontmatter keys do real work here. **`context: fork`** runs the skill in an isolated subagent so a verbose audit doesn't bloat your main session's context. **`allowed-tools: Read, Grep, Glob`** is a *hard* capability restriction — even if the prompt tried to write a file, the tool simply isn't available. That's the difference between a skill and a command: **the skill can enforce least-privilege at the tool layer**, not just ask nicely. (The repo ships many more skills — `tdd`, `make-tests`, `handoff`, `soft-delete-pattern`, `grill-me`, … — but `flag-audit` is the one that demonstrates the frontmatter mechanics.)

### 2.5 Hooks — the deterministic layer

This is where "config beats prompts" becomes literal. [.claude/settings.json](.claude/settings.json) wires shell scripts to tool lifecycle events:

```jsonc
"hooks": {
  "PreToolUse":  [{ "matcher": "Edit|Write", "hooks": [{ "type": "command",
      "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/block-generated.sh" }] }],
  "PostToolUse": [{ "matcher": "Edit|Write", "hooks": [
      { "type": "command", "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/format.sh" },
      { "type": "command", "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/typecheck.sh" }] }]
}
```

**`PreToolUse` can block. `PostToolUse` only reacts.** That asymmetry is the whole design.

[block-generated.sh](.claude/hooks/block-generated.sh) is the blocker — **exit 2 = veto the tool call and show stderr to Claude**:

```bash
input=$(cat)                                              # hook stdin is JSON; shape varies by event
file=$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty')
case "$file" in
  *shared/client/*|*.gen.ts)
    echo "Refusing to edit generated file: $file. Run /sync-client to regenerate." >&2
    exit 2 ;;                                             # BLOCK + the message becomes Claude's feedback
esac
exit 0
```

The rule "never hand-edit the generated client" is *also* written in prose ([coding-standards.md](.claude/standards/coding-standards.md), [generated.md](.claude/rules/generated.md)) — but **prose has a non-zero failure rate, and the hook does not.** The hook is the deterministic backstop; the prompt is the polite first layer.

The two `PostToolUse` hooks **always exit 0** (they never block — they react after the edit lands):

- [format.sh](.claude/hooks/format.sh): runs `prettier --write` on `.ts/.tsx`, `ruff format` on `.py`. Silent, best-effort.
- [typecheck.sh](.claude/hooks/typecheck.sh): runs `tsc --noEmit` (webapp) / `ruff check` (backend) and **prints diagnostics to stderr so Claude sees and fixes them**. It's *advisory*; the script's own comment tells you how to harden it: *"To turn this into a hard gate, replace the relevant `>&2` line with `… >&2; exit 2`."*

```mermaid
flowchart TD
  E["Claude requests Edit/Write"] --> PRE["PreToolUse: block-generated.sh"]
  PRE -->|"path is *.gen.ts / shared/client/*"| BLOCK["exit 2 → BLOCKED<br/>'run /sync-client' fed back to Claude"]
  PRE -->|"any other path"| DO["edit applies"]
  DO --> FMT["PostToolUse: format.sh<br/>prettier / ruff format (exit 0)"]
  FMT --> TC["PostToolUse: typecheck.sh<br/>tsc --noEmit / ruff check"]
  TC -->|"errors found"| ADV["print to stderr (exit 0)<br/>advisory → Claude fixes next turn"]
  TC -->|"clean"| OK["done"]
```

> Two details that make these portable and correct: hook commands resolve from **`$CLAUDE_PROJECT_DIR`** (not `$PWD`, which is unpredictable inside a hook), and they **parse stdin with `jq`** rather than assuming field positions, because *the JSON shape differs per event and per tool*.

### 2.6 Permissions, MCP, and CI — the rest of the team config

**Permissions** ([.claude/settings.json](.claude/settings.json)) pre-approve the safe, high-frequency commands so Claude doesn't prompt on every `make`/`pnpm`/`uv`, and **deny** the dangerous ones:

```jsonc
"allow": ["Bash(make:*)","Bash(pnpm:*)","Bash(uv:*)","Bash(git status)","Bash(git diff:*)",
          "Bash(git add:*)","Bash(git commit:*)","Read(./build/**)","Read(./dist/**)"],
"deny":  ["Bash(git push:*)","Bash(rm -rf:*)",                       // never auto-push / recursive-delete
          "Read(./.env)","Read(./**/.env)","Read(./**/.env.*)","Read(./secrets/**)",
          "Read(./**/*.key)","Read(./**/*.pem)","Read(./**/credentials.json)"]  // never read secrets
```

**Note the shape:** `git commit` is allowed but `git push` is denied (Claude can stage and commit on `main`, never push); secret reads live in **`deny`** so they're impossible, not merely discouraged; only build *artifacts* are pre-approved reads. Personal overrides go in a gitignored `settings.local.json` — see the template [settings.local.example.json](.claude/settings.local.example.json), which approves `gh pr view` and the `mcp__github` server for an individual.

**MCP** ([.mcp.json](.mcp.json)) is project-scoped (committed, shared) and uses **env expansion to keep the secret out of git**:

```json
{ "mcpServers": { "github": {
  "command": "npx", "args": ["-y","@modelcontextprotocol/server-github"],
  "env": { "GITHUB_PERSONAL_ACCESS_TOKEN": "${GITHUB_TOKEN}" } } } }
```

[docs/mcp.md](docs/mcp.md) spells out the distinctions: `.mcp.json` (project, shared) vs `~/.claude.json` (user, personal); both connect simultaneously; `mcp__github` approves a *whole server* while `mcp__github__create_issue` approves a *single tool* (the form CI's `allowed_tools` must use, since CI has no interactive prompt).

**CI review** lives in [.github/workflows/](.github/) as `*.yml.disabled` (parked so it doesn't fire in a study repo). The pattern is two steps: diff the PR and run the [/review](.claude/commands/review.md) checklist headlessly, then post each finding back as an inline comment.

```sh
git diff origin/"$BASE_REF"...HEAD > pr.diff
claude -p "Review the diff in pr.diff against our CLAUDE.md conventions. Report only
  correctness, security, and convention violations — skip style nits. On re-runs, report
  only new or still-unaddressed issues." \
  --output-format json --json-schema .claude/review-schema.json > findings.json
```

The findings are validated against [.claude/review-schema.json](.claude/review-schema.json), whose `severity` is an `enum: [info, warning, error]`. A second step walks them with `jq` and posts one PR comment per finding:

```sh
jq -c '.findings[]' findings.json | while read -r f; do
  sev=$(jq -r .severity <<<"$f"); file=$(jq -r .file <<<"$f")
  line=$(jq -r .line <<<"$f");     issue=$(jq -r .issue <<<"$f")
  gh pr comment "$PR" --body "**[$sev]** \`$file:$line\` — $issue"   # one inline comment per finding
done
```

Three things make this work in CI: **`-p`** runs non-interactively (no hanging on stdin); the **`--json-schema`** contract guarantees `findings.json` has the shape the `jq` step assumes, so the posting loop can't choke on malformed output; and **"report only new issues on re-run"** stops repeated runs (every push re-triggers the workflow) from re-posting the same comments. It's also an *independent* review instance — a fresh `claude -p` carrying none of the generating session's reasoning, which catches more than asking the author session to grade its own code.

### 2.7 Plan mode vs direct execution — recorded as drills

The repo doesn't *ship* a plan-mode artifact (plan mode is interactive), so it **records the decision** in [EXERCISE-NOTES.md](EXERCISE-NOTES.md):

- **Direct (done):** add lowercase-kebab validation to `FlagCreate`. **Single file, clear scope** → just do it, TDD. Artifact: [test_validation.py](backend/app/tests/test_validation.py) + [models.py](backend/app/models.py).
- **Plan (recorded):** migrate `enabled: bool` → a `state` enum. Ripples across `models.py`, `main.py`, `shared/types.ts`, the generated client (via `/sync-client`), and `FlagToggle.tsx`. **Multi-file, cross-area, rework risk** → plan first.
- **Plan (recorded):** add per-environment overrides. **Multiple valid designs** (per-env column / override table / layered config) → explore before committing.

The heuristic: **multi-file, architectural, or several plausible designs ⇒ plan mode; single-file with clear scope ⇒ direct.**

---

## 3. The feature-flag app: what the config governs

The app is intentionally minimal — but it's real and it runs. Three areas, one data shape.

### 3.1 The data model and the API boundary

[backend/app/models.py](backend/app/models.py) defines the flag. Two decisions carry weight:

```python
_KEBAB = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")

class FlagCreate(BaseModel):
    key: str
    enabled: bool = False              # flags default to OFF — a new flag can't accidentally turn something on

    @field_validator("key")
    @classmethod
    def key_is_kebab(cls, v: str) -> str:
        if not _KEBAB.fullmatch(v):
            raise ValueError("key must be lowercase-kebab-case")   # → 422 at the API edge
        return v
```

**`key` is the stable identity** (it's how a flag is referenced everywhere), so it's constrained to a predictable format and validated *at the boundary* with Pydantic — the [security.md](.claude/rules/security.md) rule's "validate all external input at the boundary" made concrete. **`enabled` defaults to `False`** — fail safe.

### 3.2 The store — soft delete in 40 lines

[backend/app/store.py](backend/app/store.py) is an in-memory dict with a soft-delete discipline. The two methods that matter:

```python
def list(self) -> list[Flag]:
    return [f for f in self._flags.values() if f.deleted_at is None]   # hide soft-deleted by default

def soft_delete(self, key: str) -> None:
    flag = self._flags.get(key)
    if flag is not None:
        # mark, don't remove — the record (and its history) survives
        self._flags[key] = flag.model_copy(update={"deleted_at": datetime.now(timezone.utc)})
```

**Why soft delete:** auditability and accidental-delete recovery, at the cost of unbounded growth. There's a real subtlety here worth knowing: `create_flag` ([main.py](backend/app/main.py)) checks existence with `store.get(key)`, which *also* hides soft-deleted rows — so re-creating a deleted key **isn't blocked by the 409**, and `store.create()` overwrites it with a fresh record. **The key is reusable, but the old history isn't resurrected.** True revival would need `get(key, include_deleted=True)` + clearing `deleted_at`. The store *has* the `include_deleted` switch; the create path just doesn't use it. The repo even encodes this stance as a [soft-delete-pattern](.claude/skills/soft-delete-pattern/SKILL.md) skill.

> **Storage caveat:** the in-memory dict is perfect for a reference app and useless for production (state dies on restart, no horizontal scale). Real systems push flags to a config service / DB / platform (LaunchDarkly, Unleash, Flagsmith) with SDK-side caching so evaluation is a local lookup.

### 3.3 The API and the flag-evaluation flow

[backend/app/main.py](backend/app/main.py) is four thin handlers (`GET /flags`, `POST /flags` → 201/409, `PATCH /flags/{key}` → 404, `DELETE /flags/{key}` → 204 soft delete) over `FlagStore`, plus explicit allow-listed CORS (`CORS_ORIGINS`, defaulting to the Vite dev origin — never `*` with credentials). Handlers stay thin; logic lives in the store ([python-fastapi.md](.claude/rules/python-fastapi.md): "keep route handlers thin").

The end-to-end evaluation/usage flow — and where each protected boundary sits:

```mermaid
flowchart LR
  UI["webapp<br/>FlagsTable / FlagToggle"] -->|"useUpdateFlag (TanStack)"| GC["shared/client/index.gen.ts<br/>(GENERATED — hook-blocked)"]
  GC -->|"PATCH /flags/{key}"| API["FastAPI main.py<br/>(thin handlers)"]
  API --> ST["FlagStore<br/>(soft delete, list filters deleted)"]
  ST -->|"Flag"| API --> GC --> UI
  BE["backend models/routes change"] -.->|"/sync-client regenerates"| GC
```

### 3.4 The frontend — typed end to end, optimistic toggling

[shared/types.ts](shared/types.ts) is the cross-area source of truth (`Flag`, `FlagCreate`, `FlagUpdate`). [shared/client/index.gen.ts](shared/client/index.gen.ts) is the **generated** fetch client — env-driven base URL, never hand-edited:

```ts
// GENERATED FILE — do not edit by hand. Regenerate with /sync-client.
const BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8000";  // env-driven so portless can override
export async function listFlags(): Promise<Flag[]> { ... }
```

The interesting app code is the **optimistic toggle** in [webapp/src/api/flags.ts](webapp/src/api/flags.ts) — a TanStack Query mutation that flips the UI instantly and rolls back on failure:

```ts
onMutate: async ({ key, enabled }) => {
  await qc.cancelQueries({ queryKey: flagsKey });
  const previous = qc.getQueryData<Flag[]>(flagsKey);
  // Optimistically flip the switch in cache — UI feels instant…
  qc.setQueryData<Flag[]>(flagsKey, (old) => old?.map((f) => (f.key === key ? { ...f, enabled } : f)));
  return { previous };
},
onError: (_e, _v, ctx) => { if (ctx?.previous) qc.setQueryData(flagsKey, ctx.previous); }, // …roll back on failure
onSettled: () => qc.invalidateQueries({ queryKey: flagsKey }),                              // reconcile with server truth
```

The UI is shadcn/ui primitives over TanStack Router (file-based routes under [webapp/src/routes/](webapp/src/routes/)) + TanStack Table ([flags-table.tsx](webapp/src/components/flags-table.tsx)). Accessibility is enforced by rule: [FlagToggle.tsx](webapp/src/FlagToggle.tsx) gives its switch an `aria-label` and a `<Label htmlFor>`, exactly as [accessibility.md](.claude/rules/accessibility.md) demands.

### 3.5 The opt-in Agent SDK example

[examples/flag-agent/index.ts](examples/flag-agent/index.ts) is the one piece that runs the agent loop *from code* — the SDK analog of the `flag-audit` skill, with the same least-privilege gate:

```ts
import { query } from "@anthropic-ai/claude-agent-sdk";
const response = query({
  prompt: "Audit this repo's feature flags... Change nothing.",
  options: { allowedTools: ["Read", "Grep", "Glob"], cwd: repoRoot },  // read-only; no Edit/Write/Bash, no Task
});
for await (const message of response) {
  if (message.type === "result") { /* terminal — SDK equivalent of stop_reason "end_turn" */ }
}
```

It's excluded from `make check`/`make test` (needs a key + network) and run via its own `pnpm run audit`. It demonstrates that **the same `allowed-tools` discipline the skill enforces declaratively, the SDK enforces via `options.allowedTools`.** And those three tools aren't arbitrary: `Grep` to find where flag keys are referenced, `Glob` to enumerate files, `Read` to follow a definition — the read-only investigation set you'd reach for to explore an unfamiliar corner of this repo by hand (§3.6).

### 3.6 Exploring this codebase with Claude Code

The read-only toolset the [flag-audit](.claude/skills/flag-audit/SKILL.md) skill and the [flag-agent](examples/flag-agent/index.ts) demo are gated to — `Read`, `Grep`, `Glob` — is also how you'd explore this repo by hand. The reliable shape is **incremental**, not "read everything first":

- **`Grep` for contents, `Glob` for paths.** `Grep` searches file *contents* — find every place a flag `key` is referenced, or who calls `soft_delete`; `Glob` matches file *names* — `**/*.test.tsx`, `backend/**/test_*.py`. Start at an entry point with `Grep`, then **`Read` to follow imports** and trace a flow end to end — a toggle from [FlagToggle.tsx](webapp/src/FlagToggle.tsx) → the generated client → [main.py](backend/app/main.py) → [store.py](backend/app/store.py) (the §3.3 path) — rather than opening every file up front.
- **`Edit` needs a unique anchor; fall back to `Read` + `Write`.** `Edit` replaces a unique snippet of text. When the anchor isn't unique — easy to hit in the near-identical handlers in [main.py](backend/app/main.py) or repeated `TestClient` blocks — `Edit` can't place the change; `Read` the file and `Write` it back whole instead.
- **Isolate verbose discovery.** A broad "map every flag reference" sweep emits a lot of tool output. Run it where it won't crowd the main thread: [flag-audit](.claude/skills/flag-audit/SKILL.md) does exactly this with **`context: fork`** — an isolated subagent that returns only its report. A one-off question ("which files touch `deleted_at`?") is a good fit for a forked subagent or the built-in **Explore** agent for the same reason: you keep the *summary*, not the file dumps.
- **`/compact` and a scratchpad for long sessions.** When a long trace fills the context with tool output, **`/compact`** summarizes the thread while keeping continuity. For specifics a later summary might vaporize — exact paths, the flow you just traced — jot them into a scratchpad note and re-read it; that's the same "persist key facts outside the summary" move the [handoff](.claude/skills/handoff/SKILL.md) skill formalizes.

---

## 4. Trade-offs and alternatives — why this and not that

| Decision | The alternative | Why this repo chose what it did |
| --- | --- | --- |
| **Hook to block generated-file edits** | A prompt rule alone ("don't edit `*.gen.ts`") | Prompts have a non-zero failure rate. A `PreToolUse` exit-2 hook is a *guarantee*. The prose rule still exists as the soft first layer. |
| **`allowed-tools` on the audit skill** | Tell it "be read-only" in the prompt | A capability gate can't be talked around; a prompt can. Least privilege at the tool layer. |
| **Thin root CLAUDE.md + `@import` + directory tiers** | One big monolithic CLAUDE.md | The monolith is always loaded and wastes context. Tiering scopes conventions to where they apply; `@import` keeps universal rules single-source. |
| **`paths:` glob rules** | A `CLAUDE.md` per directory for everything | Directory files can't follow files scattered across the tree (`*.test.tsx`, `*.gen.ts`). Globs can; they also stay out of context until relevant. |
| **`PostToolUse` type-check is advisory (exit 0)** | A hard gate (exit 2) on any type error | Advisory keeps Claude moving and self-correcting; the script documents the one-line change to harden it when you want a real gate. |
| **Soft delete** | Hard delete | Auditability + recovery for a durable domain entity. (Ephemeral rows would hard-delete.) The cost is unbounded growth + "why is this here?" confusion. |
| **Secrets in `deny`, not absent** | Just don't list them | Absence relies on the default prompt; an explicit `deny` makes reading `.env`/`*.key`/`secrets/**` *impossible* across all tools. |
| **Commit on `main`, push denied** | Branch-per-change + allow push | This is a single-author study repo; branching is overhead. Denying push keeps the human in the loop for the one irreversible step. |
| **In-memory store** | A DB | It's a reference app; the *config* is the lesson, not persistence. |

---

## 5. Design decisions, collected

The recurring "house style" across the config layer:

| Decision | Where | Why |
| --- | --- | --- |
| **Deterministic gate for must-hold rules; prompt for the rest** | hooks vs CLAUDE.md/rules | Prompts shape *most* behavior; hooks/permissions guarantee the cases that must not fail. |
| **Least privilege at the tool layer** | `allowed-tools` ([flag-audit](.claude/skills/flag-audit/SKILL.md)), `allowedTools` ([flag-agent](examples/flag-agent/index.ts)), `deny` ([settings.json](.claude/settings.json)) | A read-only task gets read-only tools — enforced, not requested. |
| **Single source of truth, regenerate don't duplicate** | [shared/types.ts](shared/types.ts) + `/sync-client` → [index.gen.ts](shared/client/index.gen.ts) | Hand-written + generated artifacts must never drift; the generator (and the hook guarding it) prevents it. |
| **Scope context to relevance** | thin root CLAUDE.md, `@import`, `paths:` globs, `context: fork` | Too much irrelevant context degrades the agent — load conventions only where they apply, isolate verbose work. |
| **Config can override built-in defaults** | "commit on main" in [coding-standards.md](.claude/standards/coding-standards.md) | Team conventions beat baked-in behavior, and the repo says so explicitly. |
| **Hooks: resolve from `$CLAUDE_PROJECT_DIR`, parse stdin with `jq`** | [.claude/hooks/](.claude/hooks/) | CWD is unpredictable in a hook; JSON shape varies per event. Portable + robust. |
| **Disabled-by-default heavy automation** | `*.yml.disabled` in [.github/workflows/](.github/) | Ship the real CI config without it firing in a study/clone context. |

---

## 6. Pitfalls when working in this codebase

- **Don't hand-edit `shared/client/index.gen.ts` (or any `*.gen.ts`).** The `PreToolUse` hook will block you with exit 2. Run **`/sync-client`** instead — it's the only sanctioned path, and it keeps the `// GENERATED` header.
- **Put scattered-file conventions in a `paths:` rule, not a directory CLAUDE.md.** A `CLAUDE.md` can't follow `*.test.tsx` files sitting next to components across the tree; a `.claude/rules/*.md` with a glob can.
- **Don't expect `argument-hint` to enforce anything.** It's a display/autocomplete hint. If a command needs a required argument, put a check *in the prompt body* (as [scaffold-flag](.claude/commands/scaffold-flag.md) does) — and even that is probabilistic.
- **Don't reach for the user tier (`~/.claude/CLAUDE.md`) for team conventions** — it's personal and not in git. Use the project tier; verify what's loaded with `/memory`.
- **The type-check hook is advisory, not a gate.** A type error after an edit prints to stderr (Claude sees it) but does *not* block. Don't assume an edit that "passed" was type-checked clean — read the hook output. Flip the `>&2` line to `exit 2` if you want a real gate.
- **Hooks fire only on `Edit`/`Write` (the `matcher`).** A change made by some other path won't trigger format/typecheck/block. Keep the matcher in mind when adding tooling.
- **Re-creating a soft-deleted key starts fresh history.** It's not blocked and it doesn't revive the old record — see §3.2 if you actually need revival semantics.
- **CI workflows are `*.yml.disabled`.** They won't run until renamed; don't expect PR review to fire in a clone.

---

## 7. Where everything lives

```
CLAUDE.md                         # PROJECT tier — thin map + @import (§2.1)
AGENTS.md                         # human mirror of the CLAUDE.md map
CONTEXT.md                        # domain ubiquitous language (Flag/Key/Enabled/Soft delete)
Claude-Certification-blog-post.md # the exam-organized companion (this doc is the inverse)
EXERCISE-NOTES.md                 # artifact→domain map + the plan-vs-direct drills (§2.7)
Makefile                          # make local / check / test / portless (§8)

.claude/
  standards/coding-standards.md   # @import'd universal rules (pnpm/uv/soft-delete/commit-on-main)
  rules/                          # 13 conventions; some path-scoped, some global (§2.2)
    tests.md generated.md python-fastapi.md react.md ...   # paths: globs
    clean-code.md security.md comments.md anti-overengineering.md  # always-on (no frontmatter)
  commands/                       # slash commands (§2.3): scaffold-flag, sync-client, review, new-spec, ...
  skills/                         # forked/least-privilege skills (§2.4): flag-audit, tdd, handoff, ...
  hooks/                          # block-generated.sh (Pre) · format.sh / typecheck.sh (Post) (§2.5)
  settings.json                   # permissions (allow/deny) + hook wiring (§2.5–2.6)
  settings.local.example.json     # personal-override template (gitignored when copied)
  review-schema.json              # JSON schema for headless CI review findings (§2.6)

.mcp.json                         # project-scoped GitHub MCP server, ${GITHUB_TOKEN} (§2.6)
docs/mcp.md                       # MCP scopes/permissions explainer (§2.6)
.github/workflows/*.yml.disabled  # Claude Code CI review (parked) (§2.6)

backend/                          # FastAPI + uv (§3.1–3.3)
  app/models.py                   #   FlagCreate/Flag/FlagUpdate + kebab validator
  app/store.py                    #   FlagStore — soft delete, list filters deleted
  app/main.py                     #   four thin handlers + CORS
  app/tests/                      #   pytest + TestClient (test_*.py)
shared/                           # cross-area types + generated client (§3.4)
  types.ts                        #   source of truth
  client/index.gen.ts             #   GENERATED — hook-blocked, /sync-client only
webapp/                           # React + Vite + pnpm (§3.4)
  src/api/flags.ts                #   TanStack Query hooks + optimistic toggle
  src/components/flags-table.tsx  #   the table; src/FlagToggle.tsx the switch
  src/routes/flags/               #   file-based routes (index / new / $key)
examples/flag-agent/index.ts      # opt-in Agent SDK read-only audit (§3.5)
```

**Read order if you're new:** [CLAUDE.md](CLAUDE.md) → [coding-standards.md](.claude/standards/coding-standards.md) → the directory `CLAUDE.md`s → [.claude/settings.json](.claude/settings.json) + [.claude/hooks/](.claude/hooks/) (the deterministic layer) → [.claude/rules/](.claude/rules/) → then the app: [models.py](backend/app/models.py) → [store.py](backend/app/store.py) → [main.py](backend/app/main.py) → [shared/types.ts](shared/types.ts) → [webapp/src/api/flags.ts](webapp/src/api/flags.ts). Finish with [EXERCISE-NOTES.md](EXERCISE-NOTES.md) for the plan-vs-direct framing.

---

## 8. Run it yourself

```sh
cp .env.example .env   # fill in GITHUB_TOKEN (used by the MCP github server)

make local             # backend on :8000 + webapp on :5173, in parallel (Ctrl-C stops both)
make check             # ruff check + ruff format --check (backend); prettier --check (webapp)
make check-fix         # same, but auto-fix/format
make test              # uv run pytest -v  (backend)  +  pnpm test --run  (webapp)
```

Per-area, if you prefer: `cd backend && uv run uvicorn app.main:app --reload --port 8000` · `cd webapp && pnpm dev`. The optional **portless** path (`make portless`) gives stable `https://app.featureflag.localhost` / `https://api.featureflag.localhost` URLs over HTTPS — fully opt-in; the `:8000` workflow and CI are unaffected.

Inside an interactive `claude` session, the config layer comes alive: `/memory` shows the CLAUDE.md hierarchy + which rules loaded; `/mcp` shows the `github` server connect via `${GITHUB_TOKEN}`; **try to edit [shared/client/index.gen.ts](shared/client/index.gen.ts) and watch the PreToolUse hook block you**; run [`/scaffold-flag`](.claude/commands/scaffold-flag.md) with no argument and watch it ask for the key; invoke the [flag-audit](.claude/skills/flag-audit/SKILL.md) skill and confirm it runs forked + read-only. To explore the code itself, §3.6 covers the incremental `Grep`→`Read` pattern, isolating verbose sweeps in a forked subagent, and `/compact`.

The Agent SDK demo runs separately (needs a key):

```sh
cd examples/flag-agent && cp .env.example .env   # add ANTHROPIC_API_KEY
pnpm install && pnpm run audit                   # node runs index.ts directly (native type-stripping)
```

**The throughline:** the feature-flag app is a small, realistic, full-stack codebase. What's actually being demonstrated is everything wrapped *around* it — the **CLAUDE.md hierarchy, path-scoped rules, commands, skills, hooks, permissions, MCP, and CI** that turn an ordinary repo into a governed, agent-ready team workflow. Learn the app in an afternoon; the config layer is the part worth studying.
