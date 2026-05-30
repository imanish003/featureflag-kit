---
name: prepare-pr-review-context
description: Generate a PR title, PR description, and a Slack-ready sentence starting with "This PR will make it so..." based on the current change set or a provided summary.
---

# Prepare PR Review Context

Use this skill when the user asks for a PR title/description and a Slack sentence that completes: "This PR will make it so...".

## Workflow

1) Determine change context
- If in a repo, inspect staged or working changes:
  - `git status --short`
  - `git diff --staged` (preferred if a commit is ready)
  - `git diff` (if nothing staged)
- If `gh` is available, fetch PR URL for the current branch:
  - `gh pr view --json url,number,title,headRefName,baseRefName,state`
- If no repo context is available, ask the user for a short summary of changes.

2) Draft outputs
- **PR title**: 50–70 chars, imperative mood, concise and specific.
- **PR description**: 2–5 bullets max. Include:
  - Summary of user-visible or system changes.
  - Testing (what was run or "Not run" if none).
  - Any notable behavior changes or follow-ups.
- **Slack sentence**: one sentence that begins with `This PR` and describes the practical effect for teammates.
  - If you know the PR URL, prefer: `This PR (<url>) will make it so ...`
  - If the user asks for Slack link formatting, use: `<url|This PR> will make it so ...` (do not repeat "This PR" later in the sentence).

## Output Format

Return in markdown code fences so it's easy to copy-paste. Return in this format:

PR TITLE
```
<title>
```

PR DESCRIPTION
```
- <bullet 1>
  - <bullet 2>
  - <optional bullet>
```

SLACK
```
This PR (https://example.com) will make it so ...
```  

## Style Notes

- Keep everything tight and human; no emojis.
- Use `` backticks when appropriate for code/monofont things, like make commands, filepaths, etc
- Prefer concrete behavior over implementation details.
- If information is missing, ask a single clarifying question before drafting.
