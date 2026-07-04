# Why your new dependency is blocked

This repo enforces a supply-chain cooldown: pnpm's `minimumReleaseAge` (24 hours, set in `pnpm-workspace.yaml`) refuses to resolve any package version published less than a day ago. Renovate additionally waits 3 days (`minimumReleaseAge` in `renovate.json5`) before proposing updates.

**Why**: most npm supply-chain attacks are caught within hours of a malicious publish. Refusing day-zero versions means the ecosystem finds the compromise before this repo installs it.

**Symptoms you'll see**:

- `pnpm add <pkg>` resolves an *older* version than npmjs.com shows — the latest is younger than the cooldown.
- Resolution fails outright when the requested range is only satisfiable by a too-new version (typical when pinning `^X.Y.Z` to a release published today).

**What to do**:

- Default: use the older version, or wait out the window.
- If a floor genuinely requires a brand-new release (e.g., a security fix), loosen the floor rather than removing the cooldown — and if that's impossible, flag it to the human. Do not delete `minimumReleaseAge` to make an install pass.
