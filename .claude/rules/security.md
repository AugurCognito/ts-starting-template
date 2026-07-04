---
paths:
  - '.github/**'
  - 'scripts/**'
---

# CI & scripts security rules

- GitHub Actions: every `uses:` is pinned to a full 40-char commit SHA with a `# vX` comment. Never pin to a tag.
- Workflows declare least-privilege `permissions:` (top-level `contents: read`; elevate per job).
- Every job has `timeout-minutes`.
- Scripts never embed credentials; read from env and fail loudly when missing.
