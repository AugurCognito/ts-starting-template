# /report — persist findings

Write investigation results to `docs/reports/<yyyy-mm-dd>-<slug>.md` when you discover something worth keeping (root cause, benchmark, survey, decision input).

Structure:

```markdown
# <Question investigated> — <absolute date>

## Answer
Lead with the conclusion in 2-3 sentences.

## Evidence
What was checked, what was found (file:line references, command outputs, URLs).

## Implications
What should change because of this, if anything.
```

Rules: capture the WHY. Cite evidence precisely enough that a skeptic can re-verify. Absolute dates only.
