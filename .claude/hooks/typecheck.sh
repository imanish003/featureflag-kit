#!/usr/bin/env bash
# PostToolUse(Edit|Write): advisory type/lint FEEDBACK for the touched file.
# Prints diagnostics to stderr so Claude sees and fixes them; NEVER blocks (always exit 0).
# To turn this into a hard gate, replace the relevant `>&2` line with `… >&2; exit 2`.
input=$(cat)
file=$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty')
[ -z "$file" ] && exit 0
case "$file" in
  *shared/client/*|*.gen.ts) exit 0 ;;  # generated files — skip
  *.ts|*.tsx)
    # tsc --noEmit is whole-project (no reliable single-file mode); skip silently if absent.
    [ -d "$CLAUDE_PROJECT_DIR/webapp" ] || exit 0
    out=$(cd "$CLAUDE_PROJECT_DIR/webapp" && command -v pnpm >/dev/null && pnpm exec tsc --noEmit 2>&1); rc=$?
    [ "$rc" -ne 0 ] && [ -n "$out" ] && printf 'tsc --noEmit (webapp) — fix before continuing:\n%s\n' "$out" >&2
    ;;
  *.py)
    # ruff is fast and file-scoped (mypy is intentionally not wired — see .claude/rules).
    [ -d "$CLAUDE_PROJECT_DIR/backend" ] || exit 0
    out=$(cd "$CLAUDE_PROJECT_DIR/backend" && command -v uv >/dev/null && uv run ruff check "$file" 2>&1); rc=$?
    [ "$rc" -ne 0 ] && [ -n "$out" ] && printf 'ruff check (backend):\n%s\n' "$out" >&2
    ;;
esac
exit 0
