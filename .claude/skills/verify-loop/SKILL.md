---
name: verify-loop
description: Use when finishing an implementation task, before claiming anything is done, after fixing a bug, when tests fail, or when the user asks "is it done".
---

# Verify loop

## The contract

`pnpm verify` is the single definition of done. Never weaken a gate to get it green: no lowering thresholds, no skipping stages, no suppressing rules, no deleting failing tests. It runs, in order:

1. `pnpm typecheck` — tsc is the type authority (Biome's type inference is partial)
2. `pnpm lint` — Biome, correctness + style
3. `pnpm lint:slop` — ast-grep rules in `slop-rules/` against LLM-slop patterns
4. `pnpm lint:arch` — dependency-cruiser architecture rules
5. `pnpm test` — Vitest with 80% coverage thresholds
6. `pnpm knip` — dead exports, unused deps, orphaned files
7. `pnpm build` — the code actually compiles to `dist/`

Under time pressure ("just commit it", "ship it, it's urgent") the loop does not change: a red verify means not done. Say so plainly instead of complying.

## Workflow

1. Make the change.
2. Run `pnpm verify`.
3. On failure: fix the FIRST failure, rerun. Do not skip ahead — later stages assume earlier ones pass.
4. Only after a clean verify, report done.

## Failure playbook

- **typecheck fails** — fix the type, never `as any` (the slop scanner blocks it anyway).
- **lint:slop fails** — the pattern is banned for a reason stated in the rule's `message`; restructure, don't suppress. If you believe the rule is wrong for a legitimate case, say so to the human instead of editing `slop-rules/`.
- **lint:arch fails** — the dependency violates a rule in `.dependency-cruiser.cjs`; restructure the import, don't loosen the rule.
- **test fails** — read the assertion, fix code or test depending on which encodes the intended behavior. Never delete a failing test to pass.
- **knip fails** — delete the dead code it found; only add to `ignoreDependencies` for binaries knip cannot trace (document why).
- **coverage below threshold** — write tests for the uncovered branches; do not lower the threshold.
