#!/usr/bin/env bash
# PreToolUse(Edit|Write): block edits to generated files. Exit 2 = block + show stderr.
input=$(cat)
file=$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty')
case "$file" in
  *shared/client/*|*.gen.ts)
    echo "Refusing to edit generated file: $file. Run /sync-client to regenerate." >&2
    exit 2
    ;;
esac
exit 0
