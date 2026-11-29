# 0002. Agents verify their own work before finishing

Date: 2026-11-29
Status: accepted

## Context

An agent that says "done" after editing, without running anything, hands its mistakes to the
reviewer. Asking it in `CLAUDE.md` to "always run the tests" works most of the time, which is not
enough.

## Decision

- A **Stop hook** (`.claude/hooks/stop-verify.mjs`) runs `npm run verify` whenever the working tree
  has changes and the agent tries to finish. On failure it blocks the stop and feeds the error output
  back. After 3 failed attempts in a session it lets the agent stop, and the agent must report the
  failure.
- A **PostToolUse hook** (`.claude/hooks/post-edit-check.mjs`) formats and lints each edited
  TypeScript file immediately, and rejects `.only` / `.skip` in tests.
- The check configuration is **protected** with `ask` permission rules, so weakening a check always
  needs a human.
- `verify` stays fast (no build, no browser). `verify:full` runs in CI and before high-risk merges.

## Consequences

- Turns that change files take a few seconds longer to finish.
- The hooks need Node on the PATH, which the project already requires.
