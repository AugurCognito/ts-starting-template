# /handoff — update session memory

Update `docs/HANDOFF.md` so the next session (human or agent) can continue without re-deriving context. Overwrite stale sections; this file describes NOW, not history.

Structure to maintain:

```markdown
# HANDOFF — updated <absolute date>

## Current state
What works, what's in flight, what's broken. Verified facts only — run `pnpm verify` before writing "everything passes".

## In-flight task
Goal, what's done, exact next step (file + action).

## Landmines
Non-obvious constraints discovered this session, with WHY.

## Don't redo
Approaches already tried and rejected, with why.
```

Rules: absolute dates only. If nothing is in flight, say so explicitly.
