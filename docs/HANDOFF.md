---
updated: 2026-07-06
git_commit: fbec685
branch: main
last_green_verify: 2026-07-06 03:25 — pnpm verify
---

# HANDOFF

> Session memory. The `/handoff` skill maintains this file. It describes NOW, not history — overwrite stale sections. Reference code as `file:line`, never pasted blocks.

## Current state

Fresh template. `pnpm verify` passes end to end (now includes `lint:arch`). No product code yet — `src/` holds the sample `greet` module. Harness SOTA upgrade (2026-07-06) is uncommitted in the working tree: hooks in `.claude/hooks/`, sandbox-enabled settings, rewritten skills, `/audit` skill — see `docs/decisions.md` 2026-07-06 entry.

## In-flight task

None.

## Landmines

- `lint:slop` invokes `node_modules/@ast-grep/cli/ast-grep` by path: pnpm's bin shim is generated before ast-grep's postinstall swaps in the native binary, so the shim tries to run machine code as JS. The direct path sidesteps it.
- pnpm blocks postinstall scripts by default; approvals live in `pnpm-workspace.yaml` → `allowBuilds`.

## Don't redo

Nothing yet.
