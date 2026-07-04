# /plan — write a plan before non-trivial work

Write a plan to `docs/plans/<yyyy-mm-dd>-<slug>.md` before implementing. If the task is trivial (single file, obvious change), say a plan is overkill and skip this.

Structure:

```markdown
# <Task title> — <absolute date>

## Goal
One sentence: what exists when this is done.

## Approach
The chosen approach and WHY (one alternative considered and why rejected).

## Steps
Numbered, each independently verifiable, each ending with how to verify it.

## Out of scope
Explicitly what this does NOT change.
```

Rules: absolute dates, never relative. Capture the WHY, not just the WHAT. Get the plan approved before writing code.
