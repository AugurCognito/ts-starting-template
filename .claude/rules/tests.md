---
paths:
  - 'tests/**/*.test.ts'
---

# Test rules

- **Mirror the source tree** (Elixir convention): the test for `src/foo/bar.ts` lives at `tests/foo/bar.test.ts` — same relative path, `.test.ts` suffix. Creating a source file without its mirror is incomplete work.
- Every test asserts behavior, not implementation. No mock-only tests that merely verify a mock was called.
- Cover the failure path of whatever you test — error branches are where agent-written code rots.
- No `expect(true).toBe(true)` placeholders; a test that can't fail is slop.
- Keep coverage ≥ 80% (enforced in vitest.config.ts) — but coverage is a floor, not the goal.
