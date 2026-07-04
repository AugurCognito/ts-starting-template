---
updated: 2026-07-04
git_commit: 6341855
branch: main
---

# HANDOFF

> Session memory. The `/handoff` skill maintains this file. It describes NOW, not history — overwrite stale sections. Reference code as `file:line`, never pasted blocks.

## Current state

Fresh template. `pnpm verify` passes end to end. No product code yet — `src/` holds the sample `greet` module.

## In-flight task

None.

## Landmines

- `lint:slop` invokes `node_modules/@ast-grep/cli/ast-grep` by path: pnpm's bin shim is generated before ast-grep's postinstall swaps in the native binary, so the shim tries to run machine code as JS. The direct path sidesteps it.
- pnpm blocks postinstall scripts by default; approvals live in `pnpm-workspace.yaml` → `allowBuilds`.

## Don't redo

Nothing yet.
