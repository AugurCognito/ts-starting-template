#!/usr/bin/env bash
f=$(jq -r '.tool_input.file_path // empty')
[ -n "$f" ] || exit 0
case "$f" in
  *.ts|*.tsx|*.js|*.jsx|*.json|*.jsonc|*.mjs|*.cjs) ;;
  *) exit 0 ;;
esac
cd "$CLAUDE_PROJECT_DIR" || exit 0
pnpm exec biome check --write --no-errors-on-unmatched "$f" >/dev/null 2>&1
if ! remaining=$(pnpm exec biome check --no-errors-on-unmatched "$f" 2>&1); then
  printf '%s\n' "$remaining" | head -15 >&2
  exit 2
fi
exit 0
