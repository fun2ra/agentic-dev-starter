---
name: implement
description: Implement an approved plan from docs/plans/ step by step, verify it, and finish with a completion report.
argument-hint: <path to plan>
disable-model-invocation: true
---

Implement the plan at: $ARGUMENTS

1. Read the plan. If its status is not `approved`, ask the human to confirm before starting.
2. Work through the steps in order. After each step, run the narrowest relevant check
   (`npx vitest run <file>`, `npm run typecheck`) before moving on.
3. Follow `CLAUDE.md` and `docs/testing-philosophy.md`. Write tests with the code, not after.
4. If the plan turns out to be wrong, stop and explain what you found. Do not quietly change the
   approach. Small, obvious adjustments are fine; note them in the report.
5. When all steps are done, run `npm run verify`. If the plan touches a user flow, also run
   `npm run verify:full`.
6. Set the plan's status to `done` and finish with a completion report in the shape of
   `docs/templates/completion-report.md`. Then suggest `/review-change`.
