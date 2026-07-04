---
name: verify-loop
description: The verification workflow for this repo — run before claiming any task done, when tests fail, or when deciding whether a change is complete. Use whenever the user asks "is it done", before committing, and at the end of every implementation task.
---

# Verify loop

## The contract

`pnpm verify` is the single definition of done. It runs, in order:

1. `pnpm typecheck` — tsc is the type authority (Biome's type inference is partial)
2. `pnpm lint` — Biome, correctness + style
3. `pnpm lint:slop` — ast-grep rules in `slop-rules/` against LLM-slop patterns
4. `pnpm test` — Vitest with 80% coverage thresholds
5. `pnpm knip` — dead exports, unused deps, orphaned files
6. `pnpm build` — the code actually compiles to `dist/`

## Workflow

1. Make the change.
2. Run `pnpm verify`.
3. On failure: fix the FIRST failure, rerun. Do not skip ahead — later stages assume earlier ones pass.
4. Only after a clean verify, report done.

## Failure playbook

- **typecheck fails** — fix the type, never `as any` (the slop scanner blocks it anyway).
- **lint:slop fails** — the pattern is banned for a reason stated in the rule's `message`; restructure, don't suppress. If you believe the rule is wrong for a legitimate case, say so to the human instead of editing `slop-rules/`.
- **test fails** — read the assertion, fix code or test depending on which encodes the intended behavior. Never delete a failing test to pass.
- **knip fails** — delete the dead code it found; only add to `ignoreDependencies` for binaries knip cannot trace (document why).
- **coverage below threshold** — write tests for the uncovered branches; do not lower the threshold.
