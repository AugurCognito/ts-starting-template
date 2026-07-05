# AGENTS.md

Single source of truth for AI coding agents. `CLAUDE.md` imports this file; Codex, Cursor, Copilot, and Gemini read it natively. Keep it under 200 lines.

## What This Is

An agent-ready TypeScript starter. Replace `src/` with real code; the harness around it (verification, hooks, CI, slop scanning) is the product.

## Commands

```bash
pnpm install          # pnpm only — npm/yarn are blocked by scripts/only-pnpm.mjs
pnpm verify           # THE definition of done: typecheck + lint + slop scan + test + knip + build
pnpm test:watch       # TDD loop
pnpm lint:fix         # Biome auto-fix (also runs on every file edit via hooks)
pnpm lint:slop        # ast-grep slop rules (slop-rules/*.yml)
pnpm lint:arch        # dependency-cruiser architecture rules
```

## Definition of Done

A task is **not complete** until `pnpm verify` passes. No exceptions. The Stop hook, pre-push hook, and CI all run it — a claim of "done" with a failing verify will be caught three times.

## Conventions

1. **The code is authoritative.** Read the current source before acting. When a doc disagrees with the code, the code wins — then fix the doc.
2. **No fallback mechanisms.** They hide real failures. Throw on missing data; surface errors; flag blockers instead of working around them.
3. **Less code beats more code.** Rewrite existing components over adding parallel ones. Delete dead code on sight (knip will catch what you miss).
4. **Don't self-QA claims.** "It works" means `pnpm verify` passed; UI/behavior claims need the human to verify rendered output.
5. **Comments state constraints the code cannot express** — never what the next line does. The slop scanner rejects narrator comments.
6. **Conventional commits** (`feat:`, `fix:`, `chore:`, …) — enforced by commitlint.
7. **Absolute dates in docs** (2026-07-04, never "yesterday").
8. **Throwaway output goes in `scratch/`** (gitignored) — never the repo root.
9. **Secrets live in `.env`** (gitignored); commit only `.env.example` with placeholders. Never read or print `.env*` contents. Sandbox note: repo settings enable the OS sandbox with a package-registry network allowlist; set credential-path denies (`~/.ssh`, `~/.aws`) in your USER settings — repo settings cannot.
10. **When compacting, preserve**: the active plan file path, the list of modified files, and the verify command.

## Architecture

- `src/` — source. `tests/` — Vitest tests **mirroring the `src/` tree** (Elixir convention): `src/foo/bar.ts` → `tests/foo/bar.test.ts`. 80% coverage thresholds.
- `slop-rules/` — ast-grep AST rules against LLM-slop patterns (silent fallbacks, log-and-continue catches, `as any`, narrator comments, N+1 awaits in map).
- `scripts/` — repo tooling (pnpm enforcement).
- `docs/` — `decisions.md` (append-only decision log) · `guides/` (how-tos) · `plans/` + `plans/archive/` (dated plans, kept after execution) · `reports/` (dated research) · `HANDOFF.md` (session memory).
- Gates: lefthook (`lefthook.yml`) locally, `.github/workflows/ci.yml` in CI. Local hooks are bypassable; CI is not.

## Finding Things

Grep/Glob plus the `Explore` agent (pinned to haiku) — that's the whole search stack. No semantic index, no committed code map; deliberate, see `docs/decisions.md`. Subagents read, the main thread writes — delegating implementation fragments context; delegate searches and reviews only.

## What Does NOT Exist (yet)

No runtime dependencies, no server, no database, no e2e tests, no deployment. Don't scaffold any of these speculatively (YAGNI) — add them when a task requires them, and update this section when you do.

## Session Workflow

- Long task? Write a plan first (`/plan` skill → `docs/plans/`) — interview the human before drafting; unfamiliar code gets a research doc first.
- Weekly: run `/audit` — drift and slop sweep.
- Ending a session mid-task? Update `docs/HANDOFF.md` (`/handoff` skill — also archives completed plans).
- Found something non-obvious? Record it (`/report` skill) or update this file — with the WHY, not just the WHAT.
- Made a call the code can't express (tool choice, rejected approach, policy)? Append it to `docs/decisions.md`.
- Blocked install or writing a new slop rule? `docs/guides/` first.
