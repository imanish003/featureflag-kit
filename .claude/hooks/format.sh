#!/usr/bin/env bash
# PostToolUse(Edit|Write): format the touched file. Never blocks (always exit 0).
input=$(cat)
file=$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty')
[ -z "$file" ] && exit 0
case "$file" in
  *.ts|*.tsx) (cd "$(dirname "$file")" && command -v pnpm >/dev/null && pnpm exec prettier --write "$file" >/dev/null 2>&1) ;;
  *.py) (command -v uv >/dev/null && cd backend && uv run ruff format "$file" >/dev/null 2>&1) ;;
esac
exit 0
