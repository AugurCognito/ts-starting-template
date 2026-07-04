# ts-starting-template

Agent-ready TypeScript starter. The harness is the product: fast feedback for AI coding agents, enforced verification, hardened CI, and slop detection — so agents start productive and can't quietly ship broken code.

## Quick start

```bash
corepack enable                 # respects the pinned pnpm version
pnpm install                    # installs hooks via lefthook
pnpm verify                     # the definition of done — must pass on a fresh clone
```

Then replace `src/` with real code and edit `AGENTS.md`'s "What This Is" section.

## How it enforces quality

One command — `pnpm verify` (typecheck → lint → slop scan → test → dead-code → build) — enforced at three points:

| Point | Mechanism | Bypassable? |
|---|---|---|
| While the agent works | Claude Code hooks (`.claude/settings.json`): auto-format on every edit, `verify` on Stop | No (short of editing settings) |
| At commit/push | lefthook: staged lint + gitleaks (pre-commit), commitlint (commit-msg), typecheck/test/knip/slop (pre-push) | `--no-verify`, but… |
| In CI | `.github/workflows/ci.yml` runs `verify` + architecture rules + TruffleHog | No |

## Anti-slop layer

`slop-rules/*.yml` are [ast-grep](https://ast-grep.github.io/) AST rules targeting patterns LLMs produce but experienced developers don't (inspired by Elixir's [ex_slop](https://github.com/elixir-vibe/ex_slop)): silent default fallbacks in `catch`, log-and-continue error handling, `as any` escapes, narrator comments, awaited I/O per array element. Extend by dropping new `.yml` rules in `slop-rules/`.

For a repo-level slop score in CI, consider [aislop](https://github.com/scanaislop/aislop) (`npx aislop ci`) — deliberately not bundled to keep the gate deterministic.

## Agent integration

- `AGENTS.md` — single source of truth (Codex/Cursor/Copilot/Gemini read it natively); `CLAUDE.md` imports it.
- `.claude/settings.json` — committed permissions (deny `.env` reads, force-pushes) + hooks.
- `.claude/rules/` — path-scoped rules; `.claude/skills/verify-loop/` — the verification workflow; `.claude/agents/code-reviewer` — read-only review subagent; `/plan`, `/handoff`, `/report` commands write to `docs/`.

## Security posture

pnpm 11 supply-chain defaults (24h release cooldown, postinstall gating), SHA-pinned actions + zizmor, CodeQL weekly + on PR, gitleaks/TruffleHog, Renovate with 3-day cooldown. See `SECURITY.md`.

## After instantiating this template (manual, once)

GitHub settings don't copy with templates:

1. Enable branch protection on `main` (require CI green, require PR).
2. Enable secret-scanning push protection and Dependabot alerts (Settings → Code security).
3. Enable CodeQL default setup **or** keep the shipped `codeql.yml` (not both).
4. Install the [Renovate app](https://github.com/apps/renovate) and optionally [Socket](https://socket.dev/) for dependency-PR malware detection.
5. Replace `@aniketsinghv3` in `.github/CODEOWNERS`.
6. `brew install gitleaks` locally (CI scans regardless).
