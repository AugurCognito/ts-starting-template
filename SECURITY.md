# Security Policy

## Reporting

Report vulnerabilities via GitHub private vulnerability reporting (Security → Report a vulnerability). Do not open public issues for security problems.

## Supply-chain posture

- pnpm `minimumReleaseAge: 1440` — dependency versions younger than 24h are refused.
- Postinstall scripts blocked by default; approvals are explicit in `pnpm-workspace.yaml`.
- GitHub Actions pinned to full commit SHAs; workflows analyzed by zizmor.
- Secrets: gitleaks at pre-commit, TruffleHog (verified) in CI, GitHub push protection.
- CodeQL static analysis on PRs and weekly.
