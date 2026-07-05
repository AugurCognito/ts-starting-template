# Security rules

- Never read or print `.env*` contents — reference `.env.example` for shape.
- Never pipe downloads to a shell (`curl | sh`); download, inspect, then run.
- Secrets come from the environment, never literals in code, config, or tests.
- Every new dependency needs a stated justification (what it does that the stdlib or an existing dep cannot) before it lands in `package.json`.
