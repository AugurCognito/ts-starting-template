# Does an ex_slop equivalent exist for TypeScript? — 2026-07-04

## Answer

Yes — a small but real "AI slop" linting ecosystem exists for TS/JS as of 2026, though nothing mirrors ex_slop's check list 1:1. This template implements the approach directly with ast-grep AST rules in `slop-rules/` (see mapping below) instead of bundling a third-party scorer, keeping the gate deterministic.

## Evidence

ex_slop (https://github.com/elixir-vibe/ex_slop, Credo plugin, v0.4.2) checks three pillars: (1) needless defensive error-swallowing (`BlanketRescue`, `RescueWithoutReraise`), (2) unidiomatic/redundant transformations (`FilterNil`, `SortThenReverse`, `QueryInEnumMap` N+1s), (3) narrator/restating comments (`ObviousComment`, `StepComment`, `NarratorComment`).

TS/JS equivalents found (ranked by coverage × liveness):

| Tool | What it is | State (2026-07) |
|---|---|---|
| [aislop](https://github.com/scanaislop/aislop) | CLI, 50+ deterministic rules, 8 languages, `ci` mode with score gating, `agent` handoff mode | 462★, v0.13.1 Jun 2026 — most active |
| [slop-scan](https://github.com/modem-dev/slop-scan) | 9 error-swallowing pattern categories, slop metrics + hotspots | 267★, v0.4.0 Apr 2026 |
| [sloplint](https://github.com/dannote/sloplint) | ast-grep-based (architecturally identical to ex_slop-as-Credo-plugin) | young, v0.2.0 Feb 2026 |
| [eslint-plugin-ai-guardrails](https://eslint-ai-guardrails.vercel.app/) / [eslint-plugin-llm-core](https://github.com/pertrai1/eslint-plugin-llm-core) / [eslint-for-ai](https://github.com/eli0shin/eslint-for-ai) | ESLint rule packs targeting LLM failure modes | active, various |

For ESLint stacks, `eslint-plugin-unicorn` + `eslint-plugin-sonarjs` replicate ex_slop's *refactoring* pillar; `jscpd` covers duplication. This template uses Biome, so those don't apply here.

## Implications (what this template ships)

- `slop-rules/*.yml` (ast-grep, run via `pnpm lint:slop`, inside `pnpm verify`):
  - `no-catch-log-continue` ≈ RescueWithoutReraise
  - `no-default-fallback-catch` ≈ TryRescueWithSafeAlternative
  - `no-as-any` — type-system escape hatches
  - `no-narrator-comments` ≈ NarratorComment/StepComment
  - `no-await-query-in-map` ≈ QueryInEnumMap (N+1)
- `@ast-grep/cli` is a devDependency; extending the rule set = dropping a new `.yml` in `slop-rules/`. Rule catalog reference: https://ast-grep.github.io/catalog/typescript/
- **aislop is NOT a dependency** — deliberate. It's referenced in README as an optional CI-level scorer (`npx aislop ci`); revisit if the in-repo rules prove insufficient.
- Watch: https://github.com/topics/ai-slop-detection
