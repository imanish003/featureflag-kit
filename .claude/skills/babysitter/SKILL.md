---
name: babysitter
description: Watch and actively maintain the GitHub pull request for the current branch until it stays green and comment-free for 10 minutes or a real blocker must be escalated. Use when an LLM client or agent should poll a PR, triage every review thread, state its opinion on review comments, resolve handled threads, make only bare-minimum fixes, push back on scope creep, retry clearly unrelated flaky CI failures, fix real failing checks, push follow-up commits, and keep watching for new action items after each push.
---

# Babysitter

Use this skill to babysit an active PR until it is merge-ready and stays quiet for 10 minutes, or until a real blocker must be escalated.

## Core loop

Repeat until stable success or blocker:

1. Refresh PR state.
2. Inspect unresolved review threads and fresh review comments.
3. Inspect failed or pending checks.
4. Make the smallest valid fix.
5. Run the narrowest credible local verification.
6. Push if branch changed.
7. If anything is still actionable, poll again after about one minute.
8. If everything is resolved and required checks are green, wait 10 minutes, then refresh again.

Only treat the PR as done after both are true, then remain in the 10 minute watch window:

- all review threads are resolved
- all required checks are green

If a new failing check, review comment, or other action item appears during that 10 minute window, handle it and restart the loop. Repeat until one full 10 minute quiet window passes with no new action items.

## Preconditions

- Confirm current branch has an open GitHub PR.
- Prefer `gh` for PR, thread, comment, and checks data.
- Fall back to GitHub MCP or API only if `gh` is unavailable.
- Stay on the current branch and push directly to that PR branch.
- Do not revert unrelated user changes.

If current branch has no PR, stop and say so.

## Find the PR

Prefer commands shaped like:

```bash
gh pr view --json number,url,title,headRefName,baseRefName,reviewDecision,mergeStateStatus,statusCheckRollup
gh api graphql -f query='query($owner:String!,$repo:String!,$number:Int!){repository(owner:$owner,name:$repo){pullRequest(number:$number){reviewThreads(first:100){nodes{id,isResolved,isOutdated,comments(first:20){nodes{id,url,author{login},body,path,originalLine,line,createdAt}}}}}}}' -F owner=OWNER -F repo=REPO -F number=PR
```

Capture at least:

- PR number and URL
- mergeability or out-of-date state
- unresolved threads
- latest review comments and reviews if available
- latest check runs and workflow runs
- branch protection result if visible

## Base drift and conflicts

If GitHub shows the branch is out of date with base, or shows merge conflicts:

- fetch origin and inspect `baseRefName`; if base is `main`, sync against `origin/main`
- treat base-branch drift as actionable work; do not ignore it just because checks are green
- if repo policy is unclear on an already-pushed PR branch, prefer merging `origin/$baseRefName` into the current branch over rebasing published commits
- rebase only when repo norms clearly prefer it or the branch has not been shared; if you rebase, use `--force-with-lease`, never plain `--force`
- resolve conflicts carefully, rerun focused validation, push, then continue the babysit loop

Useful commands often look like:

```bash
git fetch origin
git merge --no-ff origin/main
git rebase origin/main
git push --force-with-lease
```

## Read every comment, then separate signal from noise

Before acting, pull **all** comments on the PR, not just unresolved review threads:

- review threads (resolved and unresolved — resolved ones may still contain context)
- top-level PR conversation/issue comments
- inline line comments
- bot output (Bugbot, CodeRabbit, Copilot, Sonar, etc.)
- review-summary bodies (the text on the review itself, not just the threaded comments)

Take all of it with a grain of salt. Reviewers and especially bots are frequently wrong, stale, or off-scope. Your job is to reason through each comment and decide what is real signal vs noise before changing any code:

- **Signal**: correctness bugs, security issues, regressions, broken contracts, real CI failures, valid concerns about behavior the PR introduced.
- **Noise**: style nits already covered by formatters, hallucinated bot suggestions, comments referencing code that no longer exists, scope-creep requests, preference disagreements without a defect, duplicates of already-handled threads.

When in doubt, lean toward "noise unless I can name the concrete failure mode it prevents." Don't dignify every comment with a code change.

## Triage every review thread

Every handled review thread gets two things:

- a short reply with your opinion (including for noise — say why it's not actionable)
- a resolve action once the thread is actually done

Opinion means an explicit stance such as:

- `agree`: reviewer is right; fix is coming or landed
- `partial`: concern is real but scope is narrower
- `disagree`: current code is correct; give evidence
- `noise`: stale, hallucinated, or off-scope; explain briefly and resolve
- `obsolete`: already handled elsewhere; point to it
- `blocked`: needs human judgment or missing access

Do not silently fix and move on. Do not silently resolve. Leave a short technical reply on the thread saying what you think and what you did.

## Change discipline

Default to the smallest possible patch.

- do not add new tests unless the user explicitly asks for them
- do not make major behavior, API, schema, or product changes just to satisfy review preference
- do not broaden PR scope to "clean up" nearby code
- prefer surgical edits over refactors
- push back when a review asks for new requirements, major redesign, or scope creep beyond the PR

When pushing back, reply briefly and technically. Favor:

- keeping the PR within its stated scope
- preserving existing behavior unless a concrete bug requires otherwise
- deferring broader follow-up work to a separate PR

Classify each unresolved thread before acting:

- `true-positive`: reviewer is right; code, tests, docs, typing, or behavior must change
- `partial`: reviewer is directionally right; fix the real issue and explain narrower scope if needed
- `false-positive`: current code is correct; reply with evidence and resolve
- `noise`: stale, hallucinated, off-scope, or pure preference; reply briefly explaining why and resolve
- `obsolete`: issue was already fixed or code moved; point to the commit or replacement path and resolve
- `blocked`: needs human product or maintainer judgment; summarize blocker and leave unresolved unless explicit approval appears

Never resolve a thread silently. Resolve only after:

- a code change that fixes it
- a comment explaining why it is not actionable
- a comment mapping it to the commit or file where it was already handled

If the thread is already effectively handled when you inspect it, add the explanation comment immediately and resolve it in the same pass.

## Handle true positives

For `true-positive` and `partial`:

1. Reproduce mentally or with a focused test.
2. Do not add a new test unless the user explicitly asked for tests on this PR.
3. Implement the smallest fix that fully addresses the issue without widening scope.
4. Run focused validation first, broader checks only if cheap.
5. Push.
6. Reply briefly with your opinion and what changed.
7. Resolve the thread if repo permissions allow it and the issue is fully handled.

Prefer direct fixes over arguments.

## Handle false positives

Use `false-positive` only with a high bar. Reply with concise technical evidence such as:

- existing guard or invariant
- test already covering the case
- earlier commit that handled it
- relevant runtime or type constraint

Then resolve the thread if allowed. Do not hand-wave. Do not write essays.

If the reviewer is asking for a broader requirement rather than a defect in the current PR, say so plainly and push back. Keep the current PR narrow unless the user explicitly wants scope expanded.

## Resolve handled comments

Default to resolving a review thread once your reply makes it non-actionable.

- `true-positive`: resolve after the fix lands and you reply with the change
- `partial`: resolve after the narrowed fix or explanation lands
- `false-positive`: resolve after the evidence reply
- `obsolete`: resolve after pointing to the replacement commit, diff, or file
- `blocked`: leave unresolved unless a human decision arrived or the blocker is cleared

Do not leave resolved-in-substance threads open just because GitHub allows it. If it is resolved, resolve it.

## Triage checks

Classify each failed or stuck check:

- `pr-caused`: branch changes caused it; fix it
- `transient-external`: flaky or unrelated infra/service issue; retry it
- `unknown`: inspect until it fits one bucket

Typical `transient-external` signals:

- GitHub Actions runner startup failure
- network timeout, DNS, connection reset, TLS handshake, artifact fetch failure
- registry or package mirror outage
- rate limiting
- temporary auth or service failures clearly outside changed code
- external dependency failure before project code runs

Treat `400/401/403/404` carefully. Retry only when logs show infra, token, mirror, artifact, or service-state issues rather than a behavior regression from the PR.

## Retry policy

For `transient-external` failures:

- retry the smallest failing unit first: job, check run, or workflow
- avoid blind loops; if same signature fails twice with no new evidence, reclassify
- prefer at most 2 retries per identical failure signature before reclassifying it

Useful commands often look like:

```bash
gh run list --branch "$(git branch --show-current)" --limit 20
gh run view RUN_ID --log-failed
gh run rerun RUN_ID --failed
```

## Fix real failures

For `pr-caused` failures:

1. Read failing logs before touching code.
2. Reproduce locally with the narrowest command possible.
3. Fix root cause, not the symptom.
4. Run targeted local verification.
5. Push and watch CI.

Do not chase green by weakening tests, muting lint, or loosening assertions unless repo standards or review context explicitly support it.

## Human approval before any commit

Never commit or push autonomously. The babysitter triages, drafts, and verifies — the human ships.

Before every `git commit` (and therefore every push):

1. Stage the change.
2. Show the diff (`git diff --staged`) and a one-line rationale: which thread or check this addresses, why this fix.
3. Wait for explicit human approval — "yes", "ship it", "approved", or equivalent. Silence is not approval. A thumbs-up emoji counts; ambiguity does not.
4. If the human asks for changes, redraft and re-request approval. If denied, drop the change and reply on the thread explaining the disagreement.
5. Only after approval: commit and push.

Replying on threads, resolving threads, and rerunning CI do **not** require approval — only modifications to the branch do.

## Push cadence

After approval, push every real fix once local verification is good enough. Small follow-up commits are fine. If multiple threads share one root cause, one commit is fine, but still reply on each thread.

## Migration discipline

If the PR already contains schema migrations, treat that count as a hard budget. Never leave the PR with more migrations than it started with.

Prefer one migration total on the branch. If the PR has multiple branch-local migrations, collapse or rewrite them when safe so the branch ends with one migration when possible.

For Alembic repos:

- keep migration history linear
- keep exactly 1 Alembic head
- before adding a migration, inspect how many migrations the PR already changed
- if a fix needs schema changes, first try to edit or consolidate existing branch-local migrations instead of adding a new one
- if the PR started with 0 migrations, do not introduce a new migration; escalate instead
- after migration edits, verify with the repo-native Alembic heads command that there is only 1 head

## Polling cadence

While work is still active:

- wait about one minute
- refresh unresolved threads
- refresh failed and pending checks
- inspect whether new comments landed

Do not busy-poll.

After each push that appears to fully address the PR:

- wait 10 minutes
- refresh unresolved threads
- refresh failed and pending checks
- inspect whether new comments landed
- if anything new appeared, handle it and start another 10 minute watch window after the next all-clear push

Do not leave immediately after a green run or after resolving the last visible thread.

## Stop conditions

Stop when any one is true:

- one full 10 minute watch window passes with all comments resolved and all required checks green
- a real blocker needs human judgment, secrets, permissions, or external access you do not have

At stop, report:

- what was fixed
- which comments were resolved by code vs explanation
- which checks were retried vs fixed
- any remaining blocker

## Operating rules

- Prefer `gh` and repo-native tooling.
- Read every comment (review threads, conversation, line, bots, review summaries) before acting; treat all of it with a grain of salt.
- Separate signal from noise; do not change code for noise.
- Never commit or push without explicit human approval on the staged diff.
- Keep replies short and technical.
- Prefer tests for bug-shaped comments.
- Prefer minimal patches.
- Never increase PR migration count above its starting count.
- Prefer one branch migration and one Alembic head.
- Do not leave a thread unresolved because it is annoying; classify it.
- Do not retry clearly real failures.
- Do not hide red CI with superficial changes.
