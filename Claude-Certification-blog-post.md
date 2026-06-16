# Feature Flags & the Claude Certified Architect Exam: A Hands-On 101

> I built [featureflag-kit](README.md) as my study lab for the **Claude Certified Architect – Foundations** exam. It's a tiny, real, full-stack feature-flag service — *and* a fully wired **Claude Code team-workflow** reference. This post does two things at once: it teaches **feature flags** as a software concept, and it uses this repo to teach the **Claude Code / Agent SDK / MCP / Claude API** material the exam actually tests. Every claim links to a real file you can open.

---

## ⚡ The exam-eve cheatsheet

Skim this in the last 10 minutes. Everything below is expanded later.

### Exam logistics (don't lose easy points)

| Fact | Value |
|---|---|
| Format | **Multiple choice, 1 correct + 3 distractors** |
| Scoring | **Scaled 100–1000, pass = 720**, no penalty for guessing |
| Scenarios | **4 of 6 scenarios** shown at random per sitting |
| Domain weights | **D1 Agentic 27% · D3 Claude Code 20% · D4 Prompt/Output 20% · D2 Tool/MCP 18% · D5 Context 15%** |

> *Logistics are per the official exam guide — confirm against your own exam confirmation email in case Anthropic revises the format.*

### Feature-flag essentials

| Concept | One-liner |
|---|---|
| **Flag** | A named toggle that turns behavior on/off **without a deploy**. See [CONTEXT.md](CONTEXT.md). |
| **Flag types** | **Release** (temporary, ship dark code) · **Ops/kill-switch** (long-lived, cut load) · **Experiment** (A/B) · **Permission/entitlement** (per-plan, permanent) |
| **Decouples** | **Deploy ≠ Release.** Merge to main behind a flag, flip it on later. Enables **trunk-based development & continuous delivery**. |
| **Targeting** | Evaluate per **context** (user, plan, %, region). Percentage rollout = **flag-driven gradual exposure** (the user/identity-layer analog of a **canary deploy**). |
| **Soft delete** | Set `deleted_at`; filter in queries; never hard-delete. Hidden, not destroyed — the key can be **re-created** later. See [store.py](backend/app/store.py). |
| **Biggest tradeoff** | **Flag debt** — stale flags multiply code paths (2ⁿ). **Audit and remove** them. See the [flag-audit](.claude/skills/flag-audit/SKILL.md) skill. |

### Claude must-knows (highest yield)

| Area | Memorize this |
|---|---|
| **Agentic loop** | Drive on **`stop_reason`**: `"tool_use"` → run tool, **append `tool_result` to history**, loop; `"end_turn"` → stop. **Never** parse natural language or use iteration caps as the *primary* stop signal. |
| **Subagents** | Spawned via the **`Task` tool**; coordinator's **`allowedTools` must include `"Task"`**. Subagents have **isolated context** — pass everything **explicitly in the prompt**. Parallel = **multiple `Task` calls in one response**. |
| **Hooks** | **`PreToolUse`** can block a call (exit 2). **`PostToolUse`** transforms/normalizes results. Use hooks for **deterministic** guarantees; prompts are only **probabilistic**. |
| **tool_choice** | **`"auto"`** (text or tool) · **`"any"`** (must call *some* tool) · **forced** `{"type":"tool","name":"..."}` (must call *that* tool). |
| **Structured output** | **`tool_use` + JSON schema** = guaranteed *syntactically* valid output. It does **not** prevent *semantic* errors. Make fields **nullable** so the model returns `null` instead of fabricating. |
| **MCP errors** | Return `isError` + **`errorCategory`** (transient / validation / business / permission) + **`isRetryable`**. Generic "failed" blocks smart recovery. |
| **MCP scope** | **Project = `.mcp.json`** (committed, shared) · **User = `~/.claude.json`** (personal). Use **`${ENV_VAR}` expansion** for secrets. Both load **simultaneously**. |
| **CLAUDE.md** | Tiers: **user → project → directory**. **`@import`** for modularity. **`.claude/rules/`** with `paths:` globs for path-scoped conventions. **`/memory`** shows what's loaded. |
| **Commands vs Skills** | **Merged system** — `commands/*.md` and `skills/<name>/SKILL.md` are identical in behavior; `commands/` is a legacy location. Default: both user + Claude can invoke. Frontmatter control: **`disable-model-invocation: true`** = user-only (for `/commit`, `/deploy`); **`user-invocable: false`** = Claude-only. Skills add **`context: fork`**, **`allowed-tools`**, **`argument-hint`**, and can bundle supporting files. Skills are the recommended approach. |
| **Plan vs Direct** | **Plan mode** = multi-file / architectural / multiple valid designs. **Direct** = single-file, clear scope. **Explore subagent** isolates verbose discovery. |
| **CI** | **`-p`/`--print`** = non-interactive. **`--output-format json` + `--json-schema`** = machine-parseable findings. An **independent review instance beats self-review**. |
| **Batch API** | **50% cheaper, up to 24h, no SLA, no multi-turn tools**, correlate via **`custom_id`**. Good for overnight; **never** for blocking pre-merge checks. |
| **Context** | Beware **progressive summarization** (loses numbers/dates) and **lost-in-the-middle**. **Trim verbose tool outputs**; keep a **"case facts" block**; use **`/compact`** and **scratchpad files**. |
| **Escalation** | Escalate on **explicit human request, policy gaps, or no progress**. **Sentiment & self-reported confidence are unreliable** proxies for complexity. |
| **Context commands** | **`/compact`** summarizes & **keeps** the thread; **`/clear`** **drops** it and starts fresh (use when tool results are stale); **`--resume <session-id>`** reopens a prior session. *(See Part 5.)* |
| **`CLAUDE.local.md`** | **Personal, gitignored** project-tier memory — distinct from user-tier `~/.claude/CLAUDE.md`. Team conventions go in the **committed** root `CLAUDE.md`. |
| **Agent SDK** | **`query({ prompt, options:{ allowedTools } })`** runs the **same agent loop as the CLI** from TS/Python; drive on `stop_reason`. Package: **`@anthropic-ai/claude-agent-sdk`** (the CLI `@anthropic-ai/claude-code` isn't importable). |

> 🔎 **Where this repo lands:** it's the deliverable for **Exercise 2 (Configure Claude Code for a Team Workflow)** — see [EXERCISE-NOTES.md](EXERCISE-NOTES.md). It **fully covers Domain 3**, plus the Claude-Code-flavored slices of Domains 1, 2, 4. The pure **Agent SDK** and **Claude API** material (Domains 1, 4, parts of 5) is *taught here* but *not built here* — that's Exercises 1, 3, 4.

---

## Part 1 — Feature flags 101

### What a feature flag actually is

A feature flag (a.k.a. *feature toggle*) is a runtime conditional that lets you change software behavior **without changing code or redeploying**. At its most basic:

```ts
// The entire idea, in one line.
if (flags.isEnabled("new-checkout")) {
  renderNewCheckout();   // dark-launched code, off by default
} else {
  renderLegacyCheckout(); // safe fallback
}
```

*(Throughout, `flags.isEnabled(...)` is an **illustrative signature**, not the repo's API. Most SDKs evaluate **synchronously** against a locally-cached ruleset; only *loading* that ruleset is async.)*

The profound part isn't the `if`. It's what the `if` **decouples**: **deployment becomes independent of release**. You can merge unfinished work to `main` (behind an off flag), ship it to production, and *then* decide when — and for whom — it goes live. That decoupling is the foundation of **trunk-based development, continuous delivery, and dark launches**.

```mermaid
flowchart LR
  R[Incoming request<br/>+ context] --> C{flag enabled<br/>for this context?}
  C -->|true| N[New behavior]
  C -->|false| O[Default / old behavior]
```

### The flag taxonomy (and how long each lives)

This is a classic interview-and-exam distinction. Flags differ mainly by **lifespan** and **who flips them**:

| Type | Lifespan | Flipped by | Real-world example |
|---|---|---|---|
| **Release toggle** | Days–weeks (temporary) | Devs | Ship a redesigned cart dark, enable after QA. **Delete after rollout.** |
| **Ops / kill switch** | Long-lived | SRE/on-call | Netflix disabling personalized rows to **shed load** during an incident. |
| **Experiment (A/B)** | Length of the experiment | Data/PM | Booking.com testing two CTA colors, measuring conversion. |
| **Permission / entitlement** | **Permanent** | Product/billing | "Advanced analytics" only for Enterprise plans (Stripe-style plan gating). |

**Why it matters:** the *type* dictates the *cleanup policy*. A release toggle that outlives its rollout becomes **flag debt**; a permission flag is supposed to live forever. Conflating them is how codebases rot.

### Anatomy of a flag in this repo

[featureflag-kit](README.md) keeps the data model deliberately small so the *Claude Code config* is the star. Here's the backend model — note **`key` is validated as lowercase-kebab-case at the API boundary**:

```python
# backend/app/models.py  (comments added for this post)
_KEBAB = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")

class FlagCreate(BaseModel):
    key: str
    enabled: bool = False   # flags default to OFF — fail safe, not fail open

    @field_validator("key")
    @classmethod
    def key_is_kebab(cls, v: str) -> str:
        if not _KEBAB.fullmatch(v):
            raise ValueError("key must be lowercase-kebab-case")  # 422 at the edge
        return v
```

📂 See [backend/app/models.py](backend/app/models.py). Two design choices worth bolding: **flags default to `enabled = False`** (a new flag can never accidentally turn something on), and **the key is the stable identity** — it's how the flag is referenced everywhere, so it's constrained to a predictable format.

### Soft delete — a small decision with big consequences

Flags are **never hard-deleted** here. Deleting sets `deleted_at`, and reads filter deleted rows out:

```python
# backend/app/store.py  (comments added for this post)
def list(self) -> list[Flag]:
    return [f for f in self._flags.values() if f.deleted_at is None]  # hide soft-deleted

def soft_delete(self, key: str) -> None:
    flag = self._flags.get(key)
    if flag is not None:
        # mark, don't remove — the record (and its history) survives
        self._flags[key] = flag.model_copy(update={"deleted_at": datetime.now(timezone.utc)})
```

📂 See [backend/app/store.py](backend/app/store.py) and the glossary entry in [CONTEXT.md](CONTEXT.md).

**Tradeoff — and a subtlety worth knowing cold:** soft delete buys you **auditability and accidental-delete recovery**, at the cost of **unbounded growth** and **"why is this still here?" confusion**. But look closely at *this* implementation: deleting only hides the row, and [`create_flag`](backend/app/main.py) checks existence with `store.get(key)` — which **also hides soft-deleted rows** — so re-creating a deleted key **isn't blocked by the 409 conflict**, and `store.create()` then **overwrites the entry with a brand-new record** (fresh `created_at`, `deleted_at = None`). So the key is **re-usable, but the old record's history is not resurrected**. **True revival** would need `create_flag` to look up with `include_deleted=True` and clear `deleted_at` instead of overwriting. The rule of thumb: **soft-delete durable/domain entities; hard-delete ephemeral join rows and caches.** This repo even ships a [soft-delete-pattern](.claude/skills/soft-delete-pattern/SKILL.md) skill encoding exactly that stance.

> **Storage tradeoff aside:** this repo stores flags in an **in-memory dict** (`FlagStore`) — perfect for a reference app, useless for production (state dies on restart, doesn't scale horizontally). Real systems push flags to a **config service, database, or a dedicated platform** (LaunchDarkly, Split, Unleash, Flagsmith) with **SDK-side caching** so evaluation is a local lookup, not a network hop per request.

### The patterns you'll be asked about

**1. Kill switch (ops):** wrap a fragile dependency so you can cut it instantly.

```ts
// Shed load during an incident without a deploy.
async function getRecommendations(userId: string) {
  if (!flags.isEnabled("recommendations-service")) return []; // instant bypass
  return recsClient.fetch(userId);
}
```

**2. Percentage rollout (a flag-level analog of a canary):** deterministic bucketing so a user's experience is **stable** across requests. (A **true canary** operates at the *deploy/traffic* layer — routing a slice of traffic to a new *build/version*; a **percentage flag** gates a code path for a deterministic slice of *users* within one already-deployed build.)

```ts
import { createHash } from "node:crypto";

// Deterministic: same user always lands in the same bucket → no flicker.
function inRollout(flagKey: string, userId: string, percent: number): boolean {
  const h = createHash("sha256").update(`${flagKey}:${userId}`).digest();
  const bucket = h.readUInt16BE(0) % 100; // 0–99
  return bucket < percent; // e.g. percent=5 → ~5% of users
}
```

**Tradeoff:** **never** use `Math.random()` here — it re-rolls every request, so a user flickers between variants and your metrics are garbage. **Hash on a stable identity.**

**3. Server-side evaluation (Next.js):** evaluate on the server so secret logic and unshipped UI never reach the client bundle.

```tsx
// app/page.tsx (Next.js Server Component) — flag check runs server-side
export default async function Page() {
  const flags = await getFlags();                    // async: load the ruleset once per request
  const enabled = flags.isEnabled("new-dashboard");  // sync eval — gated UI never enters the client bundle
  return enabled ? <NewDashboard /> : <LegacyDashboard />;
}
```

**Tradeoff:** server-side = secure + no flash-of-wrong-content, but you lose instant client toggling; client-side = snappy UX but risks **shipping the gated code in the client bundle** (mitigable with **code-splitting / lazy-loading**, though a determined user can still discover the dynamic chunk) and a UI flicker. Most teams evaluate **release/permission flags server-side** and **experiment flags wherever the metric is measured**.

**4. Optimistic UI toggle (the real code in this repo):** the webapp flips the switch instantly and rolls back on failure — a great example of UX-vs-correctness tradeoff handling:

```ts
// webapp/src/api/flags.ts (TanStack Query mutation)
onMutate: async ({ key, enabled }) => {
  await qc.cancelQueries({ queryKey: flagsKey });
  const previous = qc.getQueryData<Flag[]>(flagsKey);
  // Optimistically flip the switch in the cache — UI feels instant…
  qc.setQueryData<Flag[]>(flagsKey, (old) =>
    old?.map((f) => (f.key === key ? { ...f, enabled } : f)));
  return { previous };
},
onError: (_e, _v, ctx) => {
  // …but if the PATCH fails, roll the cache back so the UI stays truthful.
  if (ctx?.previous) qc.setQueryData(flagsKey, ctx.previous);
},
onSettled: () => qc.invalidateQueries({ queryKey: flagsKey }), // reconcile with server truth either way
```

📂 See [webapp/src/api/flags.ts](webapp/src/api/flags.ts) and [webapp/src/FlagToggle.tsx](webapp/src/FlagToggle.tsx).

### The tradeoffs that separate juniors from seniors

- **Flag debt is the #1 cost.** Each live flag adds a branch; in the worst case (**fully interacting** flags) you face up to **2ⁿ combinations** — an upper bound you can never test exhaustively. In practice most flags are **independent**, so the real burden is far lower. **Mitigation:** treat release flags as temporary, assign an owner + expiry, and **audit relentlessly.** This is exactly what the [flag-audit](.claude/skills/flag-audit/SKILL.md) skill does — a read-only report of stale keys.
- **Testing strategy:** don't test the combinatorial explosion — test the **two paths of each flag** plus the **known interacting pairs**. Keep the default (off) path always green.
- **Config drift & consistency:** if flags live in a remote service, a network blip must **fail to a safe default** (usually *off*), and SDKs must **cache last-known-good** values.
- **Auth & blast radius:** who can flip a production flag? A kill switch in the wrong hands is an outage button. Real platforms gate this with RBAC + audit logs.

### Why feature flags are the *perfect* sample domain for a Claude Code repo

Here's the meta-point that ties Part 1 to the exam. A feature-flag service is **small but complete**: it has a typed backend, a React frontend, **shared types**, a **generated client**, **input validation**, **soft delete**, and an obvious **CI** story. That gives a natural hook for *every* Claude Code feature the exam tests:

| Feature-flag artifact | …becomes the demo for |
|---|---|
| `key` kebab validation | **Direct execution + TDD** (a single-file, clear-scope change) |
| The **generated client** (`index.gen.ts`) | A **PreToolUse hook** that blocks hand edits (deterministic enforcement) |
| **Soft delete** | A **domain skill** + glossary in [CONTEXT.md](CONTEXT.md) |
| `enabled: bool → state: enum` migration | **Plan mode** (multi-file, multiple valid designs) |
| Per-area code (backend/webapp/shared) | **CLAUDE.md hierarchy + path-scoped rules** |
| PR review checklist | **Claude Code in CI** with `--json-schema` |

So when you read "feature flags and Claude certification," the relationship is: **feature flags are the realistic codebase; the Claude Code configuration is what's being certified.**

---

## Part 2 — How this repo maps to the five exam domains

The exam grounds questions in **6 scenarios** (4 shown at random). This repo *is* **Scenario 2 (Code Generation with Claude Code)** and **Scenario 5 (Claude Code for CI)**, and it brushes **Scenario 4 (Developer Productivity)**. Scenarios 1 (support agent), 3 (multi-agent research), and 6 (structured extraction) are the Agent-SDK/API ones it deliberately doesn't build.

```mermaid
pie showData title Exam domain weightings (percent of scored content)
    "D1 Agentic Architecture" : 27
    "D3 Claude Code Config" : 20
    "D4 Prompt & Structured Output" : 20
    "D2 Tool Design & MCP" : 18
    "D5 Context & Reliability" : 15
```

**Coverage scorecard** (what the repo demonstrates *directly* ✅, the Claude-Code *slice* 🟡, or *teaches-but-doesn't-build* ⬜):

| Domain | ✅ Covered | 🟡 Partial | ⬜ Not built (other exercises) |
|---|---|---|---|
| D1 Agentic (27%) | 1.5 hooks | 1.2, 1.3, 1.4, 1.6, 1.7 | 1.1 agentic loop |
| D2 Tool/MCP (18%) | **2.4, 2.5** | 2.1, 2.3 | 2.2 MCP errors |
| **D3 Claude Code (20%)** | **3.1–3.6 (all)** | — | — |
| D4 Prompt/Output (20%) | 4.1 | 4.3, 4.4, 4.6 | 4.2 few-shot, 4.5 batch |
| D5 Context (15%) | — | 5.1–5.6 | — |

> Every row below is **still taught in this post** regardless of ✅/🟡/⬜ — the marks only say whether the repo **builds** it, not whether it's **covered here**.

---

### Domain 3 — Claude Code Configuration & Workflows (20%, the home turf)

This is the domain the repo nails end-to-end. **Master this; it's where the project gives you hands-on muscle memory.**

#### 3.1 — The CLAUDE.md hierarchy + `@import`

There are **three tiers**, loaded by location: **user (`~/.claude/CLAUDE.md`, personal, *not* in version control) → project (root `CLAUDE.md` *or* `.claude/CLAUDE.md`, shared via git) → directory (subdir `CLAUDE.md`)**. The root file stays lean and **`@import`s** a standards file:

```markdown
<!-- CLAUDE.md (root) -->
@.claude/standards/coding-standards.md   <!-- modular import, not a monolith -->

| Dir | Stack | Conventions |
| backend/ | FastAPI + uv | see backend/CLAUDE.md |   <!-- points to the directory tier -->
```

📂 [CLAUDE.md](CLAUDE.md) · [.claude/standards/coding-standards.md](.claude/standards/coding-standards.md) · [backend/CLAUDE.md](backend/CLAUDE.md) · [webapp/CLAUDE.md](webapp/CLAUDE.md) · [shared/CLAUDE.md](shared/CLAUDE.md).

> 💡 **Exam trap:** if a teammate isn't getting your conventions, check whether they're in **`~/.claude/CLAUDE.md` (user tier)** — that's personal and **never shared via git**. Team conventions must live at the **project tier**. Use **`/memory`** to see exactly which files are loaded.

```mermaid
flowchart TD
  U["USER tier — ~/.claude/CLAUDE.md<br/>personal, NOT in git"]
  P["PROJECT tier — root CLAUDE.md or .claude/CLAUDE.md<br/>+ @import standards (shared via git)"]
  D["DIRECTORY tier — backend|webapp|shared/CLAUDE.md"]
  R[".claude/rules/*.md<br/>path-scoped: load only when a matching file is open"]
  U --> P --> D
  P -. loaded on glob match .-> R
```

*`.claude/rules/` is **orthogonal** to the three tiers — it's loaded only when an open file matches its `paths:` glob, not a fourth child tier.*

#### 3.2 — Commands and Skills (merged system; frontmatter controls invocation)

**Commands and skills are the same system.** A file at `.claude/commands/deploy.md` and one at `.claude/skills/deploy/SKILL.md` both create `/deploy` and behave identically — `commands/` is a legacy location, not a different behavior. Both sit at project scope (`.claude/`, shared via git) or personal scope (`~/.claude/`). The real axis is **invocation control**, set via frontmatter independent of which directory the file lives in:

| Old concept | Now expressed as |
|---|---|
| User-only ("manual") command | `disable-model-invocation: true` — use for `/commit`, `/deploy`, `/send-slack-message` |
| Auto-loading / Claude-invokable | default (no frontmatter) — user + Claude can both invoke |
| Background knowledge only | `user-invocable: false` — Claude-only, not a meaningful user command |

The one real structural difference: `commands/*.md` is a single file; `skills/<name>/SKILL.md` lives in a directory and can bundle supporting files and scripts. **Skills are the recommended approach.** Capability frontmatter the exam tests:

```yaml
# .claude/skills/flag-audit/SKILL.md
---
name: flag-audit
description: Audit feature flags for staleness or inconsistency.
context: fork        # run in an ISOLATED subagent — output won't pollute the main chat
allowed-tools: Read, Grep, Glob   # read-only: it physically CANNOT edit files
---
```

📂 [.claude/skills/flag-audit/SKILL.md](.claude/skills/flag-audit/SKILL.md). And **`argument-hint`** supplies a **UI/autocomplete hint** for the expected argument — it's a display string, **not** an enforcement mechanism:

```markdown
<!-- .claude/commands/scaffold-flag.md -->
---
argument-hint: <flag-key>
description: Scaffold a new feature flag across backend, shared, and webapp
---
Create a new feature flag with key "$ARGUMENTS"...
If "$ARGUMENTS" is empty, ask for the flag key before doing anything.  <!-- prompt-BODY check (probabilistic), not a hard gate -->
```

📂 [.claude/commands/scaffold-flag.md](.claude/commands/scaffold-flag.md) · [handoff (argument-hint)](.claude/skills/handoff/SKILL.md) · [zoom-out (disable-model-invocation)](.claude/skills/zoom-out/SKILL.md).

> ⚠️ **Don't conflate these (the exam does test it):** the "ask if empty" behavior is a **prompt-body instruction — probabilistic**. A **deterministic prerequisite gate** (like the exam's "block `process_refund` until `get_customer` verified the customer") needs a **hook**, *not* `argument-hint`. See **Domain 1.5** below.

> 💡 **Skills/commands vs CLAUDE.md:** **skills and commands are on-demand** (invoked for a task), **CLAUDE.md is always-loaded** (universal standards). Use `context: fork` to keep **verbose or exploratory** skill output out of your main session. Personal variants go in `~/.claude/skills/` or `~/.claude/commands/` — they don't affect teammates.

#### 3.3 — Path-scoped rules (the glob-vs-directory distinction)

`.claude/rules/*.md` files carry **YAML frontmatter with a `paths:` glob**, and they load **only when you open a matching file** — saving context/tokens:

```yaml
# .claude/rules/tests.md
---
paths: ["**/*.test.tsx", "**/test_*.py"]   # test files live ALL OVER the tree
---
# Test conventions (apply to test files anywhere)
```
```yaml
# .claude/rules/generated.md
---
paths: ["**/*.gen.ts", "shared/client/**/*"]
---
# Generated files — do NOT edit by hand.
```

📂 [.claude/rules/tests.md](.claude/rules/tests.md) · [.claude/rules/generated.md](.claude/rules/generated.md) · [.claude/rules/python-fastapi.md](.claude/rules/python-fastapi.md) · [.claude/rules/react.md](.claude/rules/react.md) (13 rule files total in [.claude/rules/](.claude/rules/)).

> 💡 **The killer exam distinction:** when a convention applies to files **spread across many directories** (like `*.test.tsx` sitting next to each component), **use a `.claude/rules/` glob — NOT a directory `CLAUDE.md`**. Directory CLAUDE.md files are **directory-bound** and can't follow files scattered through the tree.

#### 3.3½ — `settings.json` permissions (team config)

`.claude/settings.json` is the other half of team config: it **pre-approves safe, high-frequency commands** (so Claude doesn't prompt for each one) and **denies the dangerous ones**.

```jsonc
// .claude/settings.json (permissions) — abridged
"allow": ["Bash(make:*)", "Bash(pnpm:*)", "Bash(uv:*)", "Bash(git status)",
          "Bash(git diff:*)", "Bash(git add:*)", "Bash(git commit:*)",
          "Read(./build/**)", "Read(./dist/**)"],          // only safe cmds + build artifacts
"deny":  ["Bash(git push:*)", "Bash(rm -rf:*)",            // never auto-push / recursive-delete
          "Read(./**/.env)", "Read(./**/.env.*)", "Read(./secrets/**)",
          "Read(./**/*.key)", "Read(./**/*.pem)", "Read(./**/credentials.json)"]  // never read secrets
```

> 💡 **The exam-correct pattern (and what this repo does):** **allow only safe, high-frequency commands; deny anything destructive or secret-exposing.** Secret reads (`.env` anywhere, `secrets/**`, `*.key`, `*.pem`, `credentials.json`) live in **`deny`** — putting them in `allow` would *pre-approve reading secrets*, the tempting anti-pattern that contradicts [.claude/rules/security.md](.claude/rules/security.md). Only build artifacts (`build/**`, `dist/**`) are pre-approved **reads**. See [.claude/settings.json](.claude/settings.json).

#### 3.4 — Plan mode vs direct execution

```mermaid
flowchart TD
  T[New task] --> Q{Multi-file?<br/>Architectural?<br/>Multiple valid designs?}
  Q -->|Yes| PM[PLAN MODE<br/>explore + design before changing anything]
  Q -->|No — single file, clear scope| DE[DIRECT EXECUTION]
  PM --> IMP[Then direct-execute the agreed plan]
```

The repo records this as explicit **drills** in [EXERCISE-NOTES.md](EXERCISE-NOTES.md):

- **Drill 1 — DIRECT (done):** add kebab validation to `FlagCreate`. **Single file, clear scope** → just do it (TDD). See [test_validation.py](backend/app/tests/test_validation.py).
- **Drill 2 — PLAN (recorded):** migrate `enabled: bool` → `state` enum. Touches `models.py`, `main.py`, `shared/types.ts`, the generated client, and `FlagToggle.tsx`. **Multi-file, cross-area, rework risk** → plan first.
- **Drill 3 — PLAN (recorded):** add per-environment overrides. **Multiple valid designs** (per-env column vs override table vs layered config) → explore in plan mode.

> 💡 The exam's monolith-to-microservices question is **plan mode** (large-scale, architectural, dozens of files). The single-file bug fix with a clear stack trace is **direct**. Also know the **Explore subagent** isolates verbose discovery so it doesn't exhaust your main context.

#### 3.5 — Iterative refinement

The repo ships skills for each technique the exam names:

- **Test-driven iteration** → [tdd](.claude/skills/tdd/SKILL.md) and [make-tests](.claude/skills/make-tests/SKILL.md): write tests first, iterate by sharing failures. [test_validation.py](backend/app/tests/test_validation.py) is the concrete artifact.
- **The interview pattern** → [grill-me](.claude/skills/grill-me/SKILL.md) and the [new-spec](.claude/commands/new-spec.md) command: have Claude **ask questions to surface considerations you didn't anticipate** before implementing.
- **Concrete input/output examples** beat prose when results are inconsistent; **batch interacting fixes into one message**, fix independent ones sequentially.

#### 3.6 — Claude Code in CI/CD

This is the cleanest tie between "feature flags" and "Claude": the repo reviews its own PRs with Claude Code.

```mermaid
flowchart LR
  PR[PR opened / synchronized] --> G["git diff origin/base...HEAD > pr.diff"]
  G --> CL["claude -p '...' --output-format json --json-schema review-schema.json"]
  CL --> F[findings.json]
  F --> J["jq loop → gh pr comment (inline, per finding)"]
```

```yaml
# .github/workflows/claude-review.yml (the key line)
claude -p "Review the diff... Report only correctness, security, and convention
  violations — skip style nits. On re-runs, report only new or still-unaddressed issues." \
  --output-format json \
  --json-schema .claude/review-schema.json \
  > findings.json
```

📂 [.github/workflows/claude-review.yml](.github/workflows/claude-review.yml.disabled) · schema: [.claude/review-schema.json](.claude/review-schema.json).

> 💡 Four exam facts in one file: **`-p` runs non-interactively** (no hanging on stdin — the `CLAUDE_HEADLESS` env var and a `--batch` flag are *distractors*); **`--output-format json` + `--json-schema`** make findings machine-parseable; the prompt sets **explicit criteria to cut false positives** (Domain 4.1); and **"report only new issues on re-run"** avoids duplicate comments. CI is also an **independent review instance** — more effective than asking the *generating* session to review itself.

---

### Domain 2 — Tool Design & MCP Integration (18%)

#### 2.4 — MCP servers in Claude Code ✅

```json
// .mcp.json — PROJECT scope, committed for the whole team
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": { "GITHUB_PERSONAL_ACCESS_TOKEN": "${GITHUB_TOKEN}" }  // env expansion, no secret in git
    }
  }
}
```

📂 [.mcp.json](.mcp.json) and the explainer [docs/mcp.md](docs/mcp.md). The doc spells out the exam's core distinctions:

- **`.mcp.json` (project) = shared team tooling**, committed; **`~/.claude.json` (user) = personal/experimental** servers.
- **`${GITHUB_TOKEN}` expansion** keeps secrets out of git.
- **All configured servers' tools are discovered at connect time and available simultaneously** — verify with **`/mcp`** (which lists whatever is *currently connected*: here the `github` server is real; a user-scope server like `scratch-fetch` in [docs/mcp.md](docs/mcp.md) is illustrative, not committed).
- **MCP resources** (read-only content catalogs — a flags catalog, issue summaries, schemas) **reduce exploratory tool calls** vs. an action-style tool. Prefer **existing community servers** (e.g. Jira) over custom ones for standard integrations.

#### 2.5 — Built-in tools ✅

The exam tests **tool selection**: **`Grep`** searches *file contents*; **`Glob`** matches *file paths* (e.g. `**/*.test.tsx`); **`Read`/`Write`** are whole-file; **`Edit`** is a targeted unique-match change — and **when `Edit` can't find a unique anchor, fall back to `Read` + `Write`**. Build understanding **incrementally** (Grep entry points → Read to follow imports), not by reading everything upfront. The [flag-audit](.claude/skills/flag-audit/SKILL.md) skill demonstrates scoping a skill to **`Read, Grep, Glob`** only.

#### 2.1 / 2.2 / 2.3 — Taught here, not built (MCP authoring)

These are about *authoring* MCP tools, which this repo doesn't (it consumes the GitHub server). But you must know them:

- **2.1 Tool descriptions are the primary selection mechanism.** When `get_customer` and `lookup_order` have thin, near-identical descriptions, the model misroutes. **Fix the descriptions first** (input formats, examples, edge cases, when-to-use-vs-the-other) — that's higher-leverage than few-shot or a routing layer. Split a generic `analyze_document` into `extract_data_points` / `summarize_content` / `verify_claim_against_source`.
- **2.2 Structured errors:** return `isError` + **`errorCategory`** (transient / validation / business / permission) + **`isRetryable`**. A generic "operation failed" stops the agent from recovering. Distinguish **access failures (retry)** from **valid empty results (success, no matches)**.
- **2.3 Tool distribution & `tool_choice`:** giving an agent **18 tools instead of 4–5 degrades selection**. Scope tools to each role; provide a narrow cross-role tool (e.g. a `verify_fact`) for high-frequency needs. **`tool_choice`: `"auto"` / `"any"` / forced** `{"type":"tool","name":"..."}`.

---

### Domain 1 — Agentic Architecture & Orchestration (27%, the heaviest)

This is the **highest-weighted domain** and mostly **Agent SDK** territory the repo doesn't build — but **the hooks are the one piece it nails**, and the feature-flag generated client is the perfect example.

#### 1.5 — Hooks for interception & enforcement ✅

```json
// .claude/settings.json
"hooks": {
  "PreToolUse":  [{ "matcher": "Edit|Write", "hooks": [{ "type": "command",
      "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/block-generated.sh" }] }],
  "PostToolUse": [{ "matcher": "Edit|Write", "hooks": [{ "type": "command",
      "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/format.sh" }] }]
}
```

```bash
# .claude/hooks/block-generated.sh — PreToolUse: BLOCK edits to generated files.
file=$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty')
case "$file" in
  *shared/client/*|*.gen.ts)
    echo "Refusing to edit generated file: $file. Run /sync-client." >&2
    exit 2 ;;   # exit 2 = BLOCK the tool call + show stderr to Claude
esac
exit 0
```

📂 [.claude/settings.json](.claude/settings.json) · [block-generated.sh](.claude/hooks/block-generated.sh) · [format.sh](.claude/hooks/format.sh).

> 💡 **The single most important exam idea in this domain:** business rules that **must** hold require **programmatic enforcement (hooks), not prompt instructions** — prompts have a **non-zero failure rate**. Here, the rule "never hand-edit the generated client" is *also* written in [coding-standards.md](.claude/standards/coding-standards.md) (prompt-level), but the **hook is the deterministic backstop**. `PreToolUse` **intercepts and can block** (exit 2); `PostToolUse` **transforms/normalizes** results (here, auto-formats — and **always exits 0 so it never blocks**). In the exam's support-agent scenario, the equivalent is **blocking `process_refund` until `get_customer` returns a verified ID**, or **blocking refunds over $500**.

#### 1.1–1.4, 1.6, 1.7 — Agent SDK concepts (know cold for 27%)

- **1.1 Agentic loop:** the canonical control flow you *must* recognize:

```mermaid
flowchart TD
  S[Send messages to Claude] --> SR{stop_reason?}
  SR -->|tool_use| EX[Execute the requested tool<br/>append tool_result to history] --> S
  SR -->|end_turn| DONE[Return final answer to user]
```
  **Drive the loop on `stop_reason`** (`"tool_use"` → run + loop; `"end_turn"` → stop). **Anti-patterns:** parsing natural-language "I'm done", using an iteration cap as the *primary* stop, or treating assistant text as a completion signal.

- **1.2 / 1.3 Coordinator–subagent:** **hub-and-spoke** — the coordinator owns all routing, error handling, and aggregation. **Subagents have isolated context**, so pass findings **explicitly in the prompt**. Spawn via the **`Task` tool** (coordinator's **`allowedTools` must include `"Task"`**); fire **parallel subagents by emitting multiple `Task` calls in one response**. Beware **too-narrow decomposition** (the exam's "creative industries" question — the coordinator only generated *visual-arts* subtasks, so music/film/writing were missed; **the coordinator is the root cause, not the subagents**). The repo's [improve-codebase-architecture](.claude/skills/improve-codebase-architecture/INTERFACE-DESIGN.md) skill *documents* this fan-out pattern (spawn 3+ parallel agents with distinct briefs, then synthesize) — note its prose says "Agent tool"; **in Claude Code the underlying spawn mechanism is the `Task` tool** (that's the exam-correct term).
- **1.4 Enforcement & handoff:** programmatic **prerequisite gates** (block a downstream tool until a prereq completes) + **structured handoff summaries** (customer ID, root cause, recommended action) for humans who lack the transcript. The repo's [handoff](.claude/skills/handoff/SKILL.md) skill is the session-to-session analog.
- **1.6 Task decomposition:** **prompt chaining (fixed pipeline)** for predictable multi-aspect reviews vs **dynamic decomposition** for open-ended investigation. Split big reviews into **per-file passes + a cross-file integration pass** to avoid attention dilution.
- **1.7 Session state:** **`--resume <session-id>`** (or **`--continue`** for the latest) to continue a prior session; **`fork_session`** to branch from a shared baseline and explore divergent approaches; **start fresh with a structured summary** when prior tool results are stale rather than resuming with rot.

---

### Domain 4 — Prompt Engineering & Structured Output (20%)

#### 4.1 — Explicit criteria to cut false positives ✅

The CI prompt is a textbook example: **"report only correctness, security, and convention violations — skip style nits."**

```markdown
<!-- .claude/commands/review.md (excerpt) -->
1. Correctness: logic bugs, off-by-one, error paths.
2. Conventions: matches the area's CLAUDE.md.
3. Tests: new behavior has a test; tests assert behavior not internals.
4. No edits to generated files.
```

📂 [.claude/commands/review.md](.claude/commands/review.md). **Specific categorical criteria beat vague hedges** like "be conservative" or "only high-confidence findings." High false-positive categories **destroy developer trust** in the accurate ones — you can even **temporarily disable a noisy category** while you fix its prompt.

#### 4.3 — Structured output via JSON schema 🟡

The repo enforces review output with **`--json-schema`** against [review-schema.json](.claude/review-schema.json). On the **API**, the equivalent is **`tool_use` with a JSON schema**, which guarantees *syntactically* valid output:

```python
# The Claude API analog of the repo's --json-schema (know this shape)
tools = [{
  "name": "extract_invoice",
  "input_schema": {
    "type": "object",
    "properties": {
      "total":      {"type": "number"},
      "vendor":     {"type": ["string", "null"]},  # nullable → returns null, won't fabricate
      "category":   {"type": "string", "enum": ["goods", "services", "other"]},
      "category_detail": {"type": "string"}          # "other" + detail pattern for extensibility
    },
    "required": ["total"]
  }
}]
# tool_choice forces THIS tool so the model can't reply with prose:
tool_choice = {"type": "tool", "name": "extract_invoice"}
```

> 💡 **Exam nuance worth bolding:** schema-via-tool_use **eliminates syntax errors but NOT semantic ones** (line items that don't sum, values in the wrong field). **`--json-schema` (CLI) and `tool_use` + `input_schema` (API) are two surfaces for guaranteeing schema shape** — both ensure *syntactic* compliance, not semantics; don't assume identical internals.

#### 4.2 / 4.4 / 4.5 / 4.6 — Know these cold

- **4.2 Few-shot:** **2–4 targeted examples** for *ambiguous* cases beat more prose; they teach **generalization** (show the *reasoning* for why one action beat a plausible alternative), and reduce extraction hallucination.
- **4.4 Validation-retry:** on failure, **re-send the document + the failed output + the specific validation error**. Retries fix **format/structural** errors but **can't conjure information that isn't in the source**.
- **4.5 Batch API:** **50% cheaper, up to 24h, no latency SLA, no multi-turn tool calling**, correlate with **`custom_id`**. Use for **overnight/weekly** jobs; **never** for **blocking pre-merge checks**. (The exam's "switch both workflows to batch" question → batch the overnight report, keep the pre-merge check synchronous.)
- **4.6 Multi-instance / multi-pass:** an **independent review instance** (no generator's reasoning context) catches more than self-review; split large reviews into **per-file + integration passes**. The exam's "14-file PR with contradictory feedback" answer is **split into focused passes — not a bigger context window** (more context ≠ better attention).

---

### Domain 5 — Context Management & Reliability (15%)

Every statement here is **conceptually present** in the repo's skills but framed (in the exam) around long agent sessions and the support/research scenarios. Group the six task statements into **three themes**:

**Theme A — Keep context alive (5.1, 5.4).** Beware **progressive summarization** (it vaporizes numbers, dates, customer-stated expectations) and **lost-in-the-middle** (models reliably read the **start and end**, not the middle). The toolkit:

```mermaid
flowchart LR
  V["Verbose tool output<br/>(40+ fields, 5 relevant)"] --> T[Trim to relevant fields]
  T --> CF["Persist a 'case facts' block<br/>numbers · dates · IDs — outside the summary"]
  CF --> SP[Scratchpad file across context boundaries]
  SP --> CMP["/compact when context fills"]
```

  **Trim verbose outputs**, keep a **persistent case-facts block**, put **key findings at the top**, and for big codebases use **subagent delegation** + **`/compact`** + **manifest-based crash recovery**. The repo's [zoom-out](.claude/skills/zoom-out/SKILL.md), [improve-codebase-architecture](.claude/skills/improve-codebase-architecture/SKILL.md), and [handoff](.claude/skills/handoff/SKILL.md) skills are the Claude Code expressions of this.

**Theme B — Reliability & escalation (5.2, 5.3).** Escalate on **explicit human request (honor it immediately), policy gaps/silence, or no meaningful progress** — *not* complexity alone; **sentiment and self-reported confidence are unreliable proxies**, and on **multiple matches you ask for another identifier** instead of guessing. For multi-agent failures, return **structured error context** (failure type, attempted query, **partial results**, alternatives), recover transient failures **locally**, and **never** silently swallow an error as success or kill the whole workflow on one failure.

**Theme C — Trust: calibration & provenance (5.5, 5.6).** **Aggregate accuracy (97%!) can mask per-document-type failure** — use **stratified sampling** and **field-level confidence calibrated on labeled sets**, and **route low-confidence/contradictory cases to humans**. This repo's human-in-the-loop layer is [CODEOWNERS](.github/CODEOWNERS) + [auto_assign.yml](.github/auto_assign.yml), and the [review-schema.json](.claude/review-schema.json) **`severity` enum (info/warning/error)** is exactly the kind of structured signal you'd route on. For synthesis, preserve **claim→source mappings**, **annotate conflicting values with attribution** instead of silently picking one, and carry **publication/collection dates** so time differences aren't read as contradictions.

---

## Part 3 — Three feature-flag tasks, three exam lessons

Concrete drills you can actually run in this repo:

1. **"Add lowercase-kebab validation to flag keys."** → **Direct execution + TDD.** Single file, clear scope. Watch the **`PostToolUse` format hook** auto-run after the edit. Artifact: [test_validation.py](backend/app/tests/test_validation.py) + [models.py](backend/app/models.py).
2. **"Edit `shared/client/index.gen.ts` to add a method."** → **Blocked by the `PreToolUse` hook** (exit 2). The deterministic guarantee in action — you're redirected to **`/sync-client`**. Artifact: [block-generated.sh](.claude/hooks/block-generated.sh) + [sync-client](.claude/commands/sync-client.md).
3. **"Migrate `enabled: bool` → a `state` enum."** → **Plan mode.** It ripples across `models.py`, `main.py`, `shared/types.ts`, the generated client (via `/sync-client`), and `FlagToggle.tsx`. Multi-file + a real migration = explore and design before touching code. (Recorded as Drill 2 in [EXERCISE-NOTES.md](EXERCISE-NOTES.md).)

---

## Part 4 — Rapid-fire Q&A (the questions you'll likely see)

**Q: Where does a team-shared `/review` command live?**
**A: `.claude/commands/` in the repo** (version-controlled, auto-available on clone). `~/.claude/commands/` is *personal*; CLAUDE.md is for *context, not command definitions*; `.claude/config.json` **doesn't exist**.

**Q: Conventions for `*.test.tsx` files scattered across the tree — rules glob or directory CLAUDE.md?**
**A: A `.claude/rules/` file with a `paths:` glob.** Directory CLAUDE.md files are directory-bound and can't follow scattered files.

**Q: Monolith → microservices, dozens of files, service-boundary decisions — plan mode or direct?**
**A: Plan mode.** Large-scale, architectural, multiple valid approaches. The complexity is **stated up front**, so don't "start direct and switch later."

**Q: My CI job `claude "..."` hangs. Fix?**
**A: Add `-p` (`--print`)** for non-interactive mode. `CLAUDE_HEADLESS` and `--batch` are made-up distractors.

**Q: Agent calls `lookup_order` with a stated name and skips `get_customer`, causing wrong refunds. Best fix?**
**A: A programmatic prerequisite that blocks `lookup_order`/`process_refund` until `get_customer` returns a verified ID.** Prompts/few-shot are probabilistic; this needs a deterministic gate.

**Q: Two similar tools keep getting confused. First step?**
**A: Improve the tool descriptions** (inputs, examples, boundaries, when-to-use-vs-the-other). It's the root cause and the cheapest fix.

**Q: How do I guarantee schema-valid extraction, and what does it *not* guarantee?**
**A: `tool_use` + JSON schema** guarantees **syntactic** validity (no JSON errors); it does **not** prevent **semantic** errors (bad totals, wrong fields). Use **nullable fields** so missing data → `null`, not fabrication.

**Q: Switch both a blocking pre-merge check and an overnight report to the Batch API for 50% savings?**
**A: Only the overnight report.** Batch = up to **24h, no SLA** → unfit for blocking checks. Correlate results with **`custom_id`** (results *can* be re-ordered/matched, so "ordering issues" is a distractor).

**Q: Big PR review gives shallow + contradictory feedback. Fix?**
**A: Split into per-file passes + a cross-file integration pass.** A bigger context window doesn't fix **attention dilution**; consensus-voting would **suppress real bugs**.

**Q: Project vs user MCP server config?**
**A: `.mcp.json` = project (shared); `~/.claude.json` = user (personal).** Use **`${ENV}` expansion** for tokens; both connect **simultaneously** (`/mcp`).

**Q: When to escalate to a human?**
**A: On explicit request (immediately), policy gaps/silence, or no progress** — not on sentiment or self-reported confidence.

**Q: Teammate isn't getting the team's conventions. Why?**
**A: They're probably in `~/.claude/CLAUDE.md` (user tier), which isn't shared via git.** Move them to the **project tier**; verify with **`/memory`**.

---

## Part 5 — "Building with the Claude API" course: a rapid cheatsheet

This distills a hands-on course (mostly **Claude Code**, a little **Agent SDK**). The exam guide is **v0.1 (Feb 2025)**, so several of these post-date it. Each row is tagged: **✅ = reinforces an exam topic** (expands Part 2/3) · **🆕 = newer Claude Code feature / general operator knowledge, likely _not_ on the v0.1 exam**. Learn the 🆕 ones to be fast; lean on the ✅ ones for the test.

### 5.1 — Context & memory

| Item | What to know | Tag |
|---|---|---|
| **`/init`** | Scans the repo and bootstraps a `CLAUDE.md` you then trim by hand. This repo's hand-tuned [CLAUDE.md](CLAUDE.md) is what a matured `/init` output looks like. | 🆕 |
| **`CLAUDE.local.md`** | **Personal, gitignored** project-tier memory — sits beside the shared root `CLAUDE.md`; distinct from the **user tier** `~/.claude/CLAUDE.md`. | ✅ 3.1 · 🆕 (this file) |
| **`@path` mentions** | Type **`@auth`** in a prompt to pull a file's contents into context on demand. In `CLAUDE.md`, **`@AGENTS.md`** on the first line imports another tool's instructions (this repo instead `@import`s [coding-standards.md](.claude/standards/coding-standards.md)). | ✅ 3.1 |
| **Less is more** | **Too much irrelevant context degrades performance** — `@`-scope to the files that matter rather than dumping the whole repo. | ✅ 5.1 |

Memory surfaces, side by side (the 3.1 diagram, plus the new `CLAUDE.local.md`):

```text
~/.claude/CLAUDE.md     # USER tier — personal, all projects, not in git
CLAUDE.md (repo root)   # PROJECT tier — shared via git  (@import standards)
CLAUDE.local.md         # PROJECT tier but PERSONAL — gitignored 🆕
backend/CLAUDE.md       # DIRECTORY tier
.claude/rules/*.md      # path-scoped (paths: glob), orthogonal to the tiers
```

### 5.2 — Driving Claude / thinking  (mostly 🆕)

| Item | What to know | Tag |
|---|---|---|
| **`/effort`** | Sets reasoning depth across a few discrete levels (e.g. `low..max` in current builds); **`ultrathink`** in a prompt bumps a single turn; **Ctrl+O** expands the transcript/reasoning view. More effort = more tokens/latency. | 🆕 |
| **Screenshots** | **Ctrl+V** pastes an image — paste a broken-UI shot instead of describing it. | 🆕 |
| **Escape** | **Esc** interrupts mid-action to steer without restarting; the fix-a-repeated-mistake combo is **Esc → `/memory` (add a rule) → continue**. | 🆕 |
| **Plan keystrokes** | **Shift+Tab Shift+Tab** (or `/plan`) enters plan mode; **Ctrl+G** opens the plan in your editor before approving. | ✅ 3.4 · 🆕 (keystrokes) |
| **Plan vs Effort** | **Plan mode = breadth** (explore codebase, multi-file); **higher effort = depth** (hard logic, algorithms, debugging). Combine for both — both cost tokens. | ✅ 3.4 |

> **Exam honesty:** the **plan-vs-direct _decision_** is exam material (Domain 3.4, Part 2). `/effort`, `ultrathink`, screenshots, `/rewind`, and the keystrokes are **not** in the v0.1 guide.

### 5.3 — Context-control commands

| Item | What to know | Tag |
|---|---|---|
| **`/compact`** | **Summarizes** the conversation, **keeping the thread** — use when you still need continuity (Domain 5.1/5.4). | ✅ 5.1/5.4 |
| **`/clear`** | **Drops** the conversation, fresh start — use when prior tool results are **stale/rotten** (the 1.7 "start fresh with a structured summary" advice). | ✅ 1.7 · 🆕 (command) |
| **`/rewind`** (or double-Esc) | Roll back to an earlier checkpoint — prune a debugging detour while keeping the useful context. (Double-Esc is the interactive binding.) | 🆕 |
| **`--resume <session-id>`** | Reopen a prior session (**by id, not a name**; `--continue` reopens the latest). | ✅ 1.7 |

```mermaid
flowchart TD
  Q{Context full or messy?} -->|need continuity| CMP["/compact — summarize, keep thread"]
  Q -->|prior results stale| CLR["/clear — drop, start fresh"]
  Q -->|want an OLD session back| RES["--resume &lt;session-id&gt;"]
```

### 5.4 — Hooks deep-dive  (✅ Domain 1.5)

Part 2's 1.5 covers `PreToolUse`/`PostToolUse`, exit codes (**0 allow / 2 block**), and deterministic-vs-prompt. The course adds:

| Other event | Fires when | Typical use | Tag |
|---|---|---|---|
| `Notification` | Claude sends a notification | desktop ping / route to Slack | 🆕 |
| `Stop` / `SubagentStop` | a turn / a `Task` subagent ends | final gate / aggregate output | 🆕 |
| `PreCompact` | before `/compact` runs | persist a "case-facts" block before summary loss (ties to 5.1) | 🆕 |
| `UserPromptSubmit` | user submits a prompt | inject context / block a prompt | 🆕 |
| `SessionStart` / `SessionEnd` | session boundaries | load env / write a session log | 🆕 |

- **Stdin is JSON, and its shape varies by event + tool** — always parse with `jq`, never assume fields. [block-generated.sh](.claude/hooks/block-generated.sh) reads `.tool_input.file_path`; a `UserPromptSubmit` hook gets a different shape. **Debug trick:** point a throwaway hook at `jq . > /tmp/hook.json` to capture the exact input before writing real logic. *(🆕)*
- **Settings tiers:** global `~/.claude/settings.json` · project [.claude/settings.json](.claude/settings.json) (shared via git) · `.claude/settings.local.json` (personal, gitignored — see [settings.local.example.json](.claude/settings.local.example.json)). *(✅ 3.3½)*
- **`$CLAUDE_PROJECT_DIR` vs `$PWD` gotcha:** hook command paths must resolve from the **project dir**, not the process CWD. This repo does it right — [settings.json](.claude/settings.json) wires `$CLAUDE_PROJECT_DIR/.claude/hooks/…`. (The course's `$PWD`-placeholder + an `init` script that rewrites it is the older shareable-path workaround.) *(✅ 1.5)*
- **`/hooks`** opens an interactive editor for hook config. *(🆕)*
- **`.env` protection:** a `PreToolUse` Read-blocker is the course's example, **but a `permissions.deny` rule like `Read(**/.env)` is the uniform fix** (applies across all tools) — which is why this repo uses **deny rules** (see 3.3½) and *not* a redundant hook. *(✅ 1.5/3.3½)*
- **Type-check feedback (now shipped here):** [.claude/hooks/typecheck.sh](.claude/hooks/typecheck.sh) runs `tsc --noEmit` (webapp) / `ruff check` (backend) after each edit and feeds errors back — **advisory (exit 0)**; flip to `exit 2` for a hard gate. Especially valuable now that CI is disabled. *(✅ 1.5)*
- **Second-instance review:** the course's "query-duplication" hook spawns a **separate Claude instance via the Agent SDK to review** an edit and catch duplicates — the hook form of **independent multi-instance review**. *(✅ 4.6)*

### 5.5 — MCP in Claude Code

Domain 2.4 already covers `.mcp.json` vs `~/.claude.json`, `${ENV}` expansion, `/mcp`, and resources. The deltas:

| Item | What to know | Tag |
|---|---|---|
| **`claude mcp add`** | `claude mcp add <name> -- <cmd>` registers a server from the CLI (user scope; `--scope project` writes [.mcp.json](.mcp.json)). | 🆕 |
| **`mcp__server`** | Approve a **whole server** (interactive) — e.g. `mcp__github` in [settings.local.example.json](.claude/settings.local.example.json). | ✅ 2.4 |
| **`mcp__server__tool`** | Approve a **single tool** — the form **GitHub Actions `allowed_tools`** (snake_case action input, distinct from the SDK's `allowedTools`) **must list explicitly** (CI has no interactive prompt). | ✅ 2.4 → 5.6 |

### 5.6 — GitHub integration

| Item | What to know | Tag |
|---|---|---|
| **`/install-github-app`** | One-time flow: installs the Claude GitHub App + sets the `CLAUDE_CODE_OAUTH_TOKEN` secret. | 🆕 |
| **`@claude` mention** | Mention **`@claude`** in an issue/PR/review → the action runs Claude on that event. This repo's [claude.yml](.github/workflows/claude.yml.disabled). | 🆕 |
| **Auto PR review** | A `pull_request` workflow reviews every PR headlessly — this repo's [claude-review.yml](.github/workflows/claude-review.yml.disabled): the **same `-p` / `--output-format json` / `--json-schema`** story as Domain 3.6. | ✅ 3.6 |
| **`allowed_tools` · `custom_instructions` · `mcp_config`** | In the action: gate tools (incl. `mcp__server__tool`), inject repo guidance (CI's CLAUDE.md analog), and point at MCP servers. | 🆕 / ✅ 2.4 |

*(Both workflows ship as `*.yml.disabled` in this study repo so they don't fire — links use the active names.)*

### 5.7 — Agent SDK  (the heaviest domain, in code)

The exam tests the **agentic loop, subagents, `Task`, `allowedTools`, `fork_session`** (Domain 1, **27%**). The SDK is how you run that loop from your own code:

| Item | What to know | Tag |
|---|---|---|
| **Entry point** | **`query({ prompt, options: { allowedTools } })`** (TS) / `query(...)` (Python) — the **same agent loop as the CLI**. | ✅ 1.1 · 🆕 (API) |
| **`allowedTools`** | Same gate as a subagent's tool list — include **`"Task"`** to let it spawn subagents (Domain 1.2/1.3). | ✅ 1.2/1.7 |
| **Streaming JSON** | The SDK streams structured events (the programmatic `--output-format json`); the run ends on a terminal `result` message — the SDK analog of the loop stopping (subtype `success` ≈ `stop_reason: "end_turn"`). | ✅ 1.1/3.6 |
| **Package** | **`@anthropic-ai/claude-agent-sdk`** is importable; **`@anthropic-ai/claude-code`** is the CLI and is **not**. | 🆕 |

This repo now ships a runnable demo: **[examples/flag-agent/](examples/flag-agent/)** — a read-only flag audit with `allowedTools: ["Read","Grep","Glob"]`, the SDK analog of the [flag-audit](.claude/skills/flag-audit/SKILL.md) skill. It's the same loop as the **1.1 agentic-loop diagram**, just driven from code.

> **Exam honesty:** the **loop, `allowedTools`, `Task`, `fork_session` are core Domain 1**. The **`query()` signature is 🆕 implementation detail** — know the loop, recognize the API.

---

## How to use this repo before the exam

1. **Open [EXERCISE-NOTES.md](EXERCISE-NOTES.md)** — it's the artifact→domain map and the plan-vs-direct drills, distilled.
2. **`/memory`** to see the CLAUDE.md hierarchy + active rules load; **`/mcp`** to see the GitHub server connect via `${GITHUB_TOKEN}`.
3. **Try to edit [shared/client/index.gen.ts](shared/client/index.gen.ts)** and watch the **PreToolUse hook block you**.
4. **Run [`/scaffold-flag`](.claude/commands/scaffold-flag.md) with no argument** and watch it **prompt for the key** — a prompt-body instruction (`argument-hint` only supplies the UI hint; it doesn't enforce).
5. **Invoke the [flag-audit](.claude/skills/flag-audit/SKILL.md) skill** and confirm it runs **forked + read-only**.
6. **Open a PR** and let [claude-review.yml](.github/workflows/claude-review.yml.disabled) post `--json-schema` findings.

**The throughline:** feature flags gave me a small, realistic, full-stack codebase. The certification is about everything I wrapped *around* that codebase — the **CLAUDE.md hierarchy, path-scoped rules, commands, skills, hooks, MCP, and CI** that turn an ordinary repo into a governed, agent-ready team workflow. Learn the feature-flag domain in an afternoon; spend the rest of your prep on the **config layer** — that's what gets certified.

*Good luck. 🍀*
