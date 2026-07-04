# ts-starting-template — Blueprint

> Design doc for an agent-ready TypeScript starter template. Synthesized 2026-07-04 from:
> (a) audit of `~/personal/Projects/AI/ideas` (the reference implementation to mine),
> (b) audit of `~/personal/MyBlog` (a catalog of failure modes to design against),
> (c) web research on July-2026 state of the art (Biome 2.x, pnpm 11, TS 6/7, Vitest 4, AGENTS.md/SKILL.md standards, Actions hardening, agent sandboxing).
> Every item is tagged: **[LIFT]** = copy from AI/ideas (genericize identifiers), **[BUILD]** = create fresh, **[SOTA]** = adopt current-standard tool/config.

## 0. Design principles (from the audits)

1. **Enforcement over prose.** CLAUDE.md is context, not enforcement — anything that MUST happen lives in hooks, git hooks, or CI. (Both audited repos had good prose and zero server-side enforcement.)
2. **No empty scaffolding.** Both repos shipped empty `.claude/{research,plans,solutions,skill-metrics,audit,reviews}` trees — cargo cult. Every directory in this template ships with either content or a README explaining who writes/reads it; otherwise it doesn't exist.
3. **Fast loop / slow gate split.** Per-edit and pre-commit = milliseconds (format, staged lint, secret scan). Pre-push/Stop-hook = seconds (typecheck, tests, knip). CI = the full truth. An agent punished with a 40s gate per edit produces worse code, not better.
4. **One verify command, three enforcement points.** `pnpm verify` = typecheck + lint + test + knip + build. Referenced by name in AGENTS.md ("not done until verify passes"), wired into the Stop hook, pre-push, and CI. This is the core anti-slop mechanism.
5. **Negative space is documentation.** State explicitly what does NOT exist ("no e2e tests", "no backend") — MyBlog's CLAUDE.md proved this prevents wasted agent exploration.
6. **The code is authoritative.** Docs drift (both repos had doc/reality drift); tell the agent code wins and docs must be updated when touched.

## 1. Toolchain [SOTA]

| Choice | Value | Why |
|---|---|---|
| Language | TypeScript **6.0** pinned; note in README: `typescript@7` (Go-native, ~10x) is a drop-in once GA | 6.0 is current; 7.0 at RC as of June 2026 |
| tsconfig | extend `@tsconfig/strictest` + `@tsconfig/node24` | strictest includes `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax` |
| Lint+format | **Biome 2.5.x** (`biome check`) — single tool, type-aware, ~10x faster than ESLint stack | Feedback latency dominates for agents (44s→5s real-world). `tsc --noEmit` stays the type authority; Biome is the fast loop |
| ESLint escape hatch | documented, not shipped: plugin-heavy frameworks (Astro/a11y rules) → AI/ideas' `eslint.config.js` is the reference (strict + stylistic + scoped type-aware globs with justifying comments) | [LIFT-as-reference] |
| Package manager | **pnpm 11** — `minimumReleaseAge: 1440` and `blockExoticSubdeps` are ON by default (supply-chain cooldown) | would have blocked chalk/debug (2025) and Axios (2026) attacks |
| Node | **24 LTS**, pinned via `engines` + `packageManager` + `.nvmrc` | Active LTS to 2028 |
| Tests | **Vitest 4.x**, coverage thresholds (80%) in config | 4.x is current; browser mode + visual regression available when needed |
| Monorepo? | **No.** Single-package template. (turbo/workspaces add template complexity; AI/ideas shows the pattern when needed) | KISS/YAGNI |

Files: `package.json`, `tsconfig.json`, `biome.json`, `vitest.config.ts`, `.nvmrc`, `.npmrc` **[LIFT]** (`engine-strict`, `strict-peer-dependencies`), `scripts/only-pnpm.mjs` **[LIFT verbatim]** wired to `preinstall`.

## 2. Local gates [SOTA, replaces AI/ideas' simple-git-hooks]

**lefthook** (single Go binary, parallel, staged-file templating — the 2026 agent-template consensus over husky):

```yaml
# lefthook.yml (shape, not final)
pre-commit:  # milliseconds only
  parallel: true
  jobs:
    - run: pnpm biome check --write --staged --no-errors-on-unmatched {staged_files}
    - run: gitleaks protect --staged
commit-msg:
  jobs:
    - run: pnpm commitlint --edit {1}     # conventional commits — agents follow them nearly for free
pre-push:   # seconds allowed
  jobs:
    - run: pnpm typecheck
    - run: pnpm test
    - run: pnpm knip
```

`pnpm verify` script = `typecheck && lint && test && knip && build`.

## 3. Agent layer

### 3.1 Instruction files [BUILD, mining AI/ideas prose]
- **`AGENTS.md` = single source of truth** (Linux Foundation standard, 30+ tools read it natively). Keep < 200 lines. Sections: What This Is · Commands (incl. `pnpm verify`) · Architecture · Conventions · Definition of Done · What Does NOT Exist (negative space) · "When docs disagree with code, code wins."
- **`CLAUDE.md` = one line: `@AGENTS.md`** (Claude Code doesn't read AGENTS.md natively as of mid-2026; the import shim is the official pattern) + optional Claude-specific notes.
- Port the five battle-tested anti-slop rules from AI/ideas verbatim into AGENTS.md:
  1. The code is authoritative — read source before acting.
  2. No fallback mechanisms — they hide real failures; throw on missing data.
  3. Less code beats more; rewrite existing components over adding new ones.
  4. Don't self-QA claims — verify via `pnpm verify`; the human verifies rendered output.
  5. Conventional commits; absolute dates in docs, never relative.

### 3.2 `.claude/` (all committed) [BUILD]
- **`settings.json`** — the template's centerpiece, absent in BOTH audited repos:
  - `permissions.allow`: `Bash(pnpm test:*)`, `Bash(pnpm lint:*)`, `Bash(pnpm verify)`, etc. `permissions.deny`: reads of `.env*`/`.dev.vars*`, `git push --force`, `rm -rf`, curl-pipe-to-shell.
  - `hooks`: **PostToolUse** on Edit|Write → `biome check --write <file>` + emit remaining diagnostics (the lint-on-edit loop); **PreToolUse** on Bash → block dangerous commands (exit 2 feeds stderr back to the model); **Stop** → run `pnpm verify` so the agent cannot declare done with a broken build.
  - `sandbox` settings with network allowlist (registry.npmjs.org, github.com) — native Claude Code sandboxing (Seatbelt/bubblewrap) is the 2026 default; cuts permission prompts ~84%.
- **`rules/*.md`** — path-scoped rules via `paths:` frontmatter (e.g. `rules/tests.md` applies to `**/*.test.ts`). Context-efficient replacement for a giant CLAUDE.md.
- **`commands/`** — genericized `/handoff`, `/plan`, `/report` skeletons **[LIFT]** (AI/ideas' fixed output schemas are good: "capture the WHY", "absolute dates"). Handoff target: `docs/HANDOFF.md`.
- **`skills/`** — ONE real example skill (SKILL.md format is now cross-vendor: Claude/Codex/Cursor/Gemini), e.g. `verify-loop` documenting the DoD workflow. No empty shells.
- **`agents/code-reviewer.md`** — one read-only-tools subagent as the pattern example.
- **`.github/copilot-instructions.md`** → points at AGENTS.md. No `.cursorrules` (deprecated; Cursor reads AGENTS.md).

### 3.3 Scratch hygiene [BUILD — the MyBlog lesson]
`.gitignore` includes `scratch/`, `.playwright-cli/`, `.turbo/`, `*.local.json`; AGENTS.md rule: all throwaway output goes to `scratch/`, never repo root; ONE `.gitignore` (MyBlog's dual-gitignore was confusing); `.dev.vars.example`/`.env.example` committed with placeholders (AI/ideas had only the real, gitignored file — nothing for the next person to copy).

## 4. CI + security [BUILD, all absent from both repos]

`.github/workflows/ci.yml` — single workflow: typecheck → lint (`biome ci`) → test w/ coverage → build. Hardening as table stakes (post tj-actions/trivy-action attacks):
- Top-level `permissions: contents: read`; elevate per job.
- **All actions pinned to 40-char SHAs** with `# vX` comments.
- `concurrency` cancellation + `timeout-minutes` on every job (runaway-agent cost protection).
- **zizmor** job (Actions static analysis: template injection, unpinned uses).

Additional security set (all free for public repos):
- **gitleaks** pre-commit (ms, offline) + **TruffleHog `--results=verified`** in CI.
- **CodeQL default setup** (the 80/20 SAST; Semgrep CE optional for fast PR-blocking).
- **Socket.dev GitHub App** for behavioral malware detection on dependency PRs (npm audit is CVE-lookup only, too slow for live attacks).
- **Renovate** with 3-day cooldown + SHA-pin-aware github-actions manager + grouped weekly updates (chosen over Dependabot for cooldowns/automerge).
- **OSSF Scorecard action** + badge — its checks double as the template's own checklist.
- `SECURITY.md`, `CODEOWNERS`, PR template with a "ran `pnpm verify`" checkbox.
- Note in README: branch-protection settings don't copy with template repos — document required settings instead.

## 5. Anti-slop extras [SOTA]
- **knip** (`knip.json` regenerated per project — AI/ideas hardcodes its app list): pre-push + CI. Agents habitually leave orphaned exports/deps.
- **dependency-cruiser** with 2 starter rules (no circular deps; `src/domain` may not import `src/infra`) — agents violate layering silently; declarative rules fail CI.
- **StrykerJS mutation testing** as a *scheduled weekly* workflow, not PR gate — catches agents gaming coverage with assertion-free tests.
- Optional `.devcontainer/` based on Anthropic's reference (init-firewall.sh default-deny egress) for unattended/bypass-permissions runs; Trail of Bits' hardened variant linked for the paranoid path.

## 6. Repo layout (complete)

```
ts-starting-template/
├── AGENTS.md                     ← source of truth (<200 lines)
├── CLAUDE.md                     ← "@AGENTS.md"
├── README.md                     ← humans; template usage + branch-protection checklist
├── SECURITY.md · CODEOWNERS · LICENSE
├── package.json                  ← engines, packageManager, verify script, lefthook prepare
├── tsconfig.json · biome.json · vitest.config.ts · knip.json · .dependency-cruiser.cjs
├── lefthook.yml · commitlint.config.mjs
├── .npmrc · .nvmrc · .gitignore (one!) · .env.example
├── scripts/only-pnpm.mjs
├── src/index.ts + src/index.test.ts   ← trivial but REAL (verify has something to verify)
├── docs/HANDOFF.md               ← seeded with schema + "how to use"
├── .claude/
│   ├── settings.json             ← permissions + hooks + sandbox (THE centerpiece)
│   ├── rules/{tests.md,security.md}   ← path-scoped
│   ├── commands/{handoff.md,plan.md,report.md}
│   ├── skills/verify-loop/SKILL.md
│   └── agents/code-reviewer.md
├── .github/
│   ├── workflows/{ci.yml,codeql.yml,zizmor.yml,scorecard.yml,mutation.yml(weekly)}
│   ├── copilot-instructions.md · PULL_REQUEST_TEMPLATE.md · renovate.json5
└── .devcontainer/ (optional)     ← Anthropic reference + egress firewall
```

## 7. Build order (phased, each phase independently verifiable)

1. **Toolchain skeleton** — package.json/tsconfig/biome/vitest + sample src; exit: `pnpm verify` passes.
2. **Local gates** — lefthook + commitlint + gitleaks; exit: a bad commit is rejected locally.
3. **Agent layer** — AGENTS.md/CLAUDE.md/settings.json hooks/commands/rules/skill; exit: an agent edit triggers auto-format, a `rm -rf` attempt is blocked, Stop runs verify.
4. **CI + security** — ci.yml (SHA-pinned) + zizmor + CodeQL + TruffleHog + Renovate + Scorecard; exit: a PR with a type error fails CI.
5. **Extras** — dependency-cruiser, Stryker weekly, devcontainer.
6. **Acceptance test** — give a fresh agent session a small task in the template and watch every gate fire; anything the agent bypassed or was slowed >1s by per-edit gets fixed.

## 8. Side findings in AI/ideas (fix in that repo, independent of the template)

1. `.turbo/cache/` has **18 tracked files** (committed before the ignore rule) — `git rm -r --cached .turbo` needed.
2. `.dev.vars` in the working tree holds real (throwaway) MoSPI credentials — fine (gitignored), but add `.dev.vars.example`.
3. Doc drift: README lists `onion`/`thali` apps that don't exist; `noon` missing; HANDOFF stale (2026-06-19).
4. `apps/lipi/` is an orphaned deleted app (only build artifacts on disk).
5. Empty untracked scaffolding: `.claude/{research,plans,solutions,skill-metrics,audit,reviews}`, `.claude/skills/animejs`, `.agents/skills/animejs`.

## 9. Reference repos (from research)

- `sapientpants/agentic-node-ts-starter` — most complete agent-ready plain-TS example (strict TS, fast-check, CodeQL/OSV/Trivy, SBOM, changesets).
- `shinpr/ai-coding-project-boilerplate` — Biome+Vitest+knip, 20+ subagents/10+ skills, `npx create-ai-project`.
- Anthropic's official devcontainer (+ feature `ghcr.io/anthropics/devcontainer-features/claude-code`).
- `trailofbits/claude-code-devcontainer` — hardened variant for bypass-permissions mode.
