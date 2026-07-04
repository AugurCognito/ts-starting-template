// Enforce pnpm. npm/yarn installs silently produce a different lockfile and
// skip pnpm's supply-chain protections (minimumReleaseAge cooldown).
const userAgent = process.env.npm_config_user_agent ?? '';

if (!userAgent.includes('pnpm')) {
  console.error('\x1b[31m✖ This repository uses pnpm.\x1b[0m');
  console.error('  Install:  corepack enable && corepack prepare pnpm@latest --activate');
  console.error('  Then run: pnpm install');
  process.exit(1);
}
