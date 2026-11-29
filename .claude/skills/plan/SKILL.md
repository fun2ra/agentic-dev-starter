---
name: plan
description: Research the codebase and write an implementation plan to docs/plans/ for a human to review before any code changes.
argument-hint: <goal or path to a brief>
disable-model-invocation: true
---

Write an implementation plan for: $ARGUMENTS

Do not change any source files in this skill. The only file you write is the plan.

1. If the argument is a path to a brief (e.g. `docs/briefs/*.md`), read it. Otherwise treat it as
   the goal. If the goal is too vague to plan, ask up to three questions and stop.
2. Delegate research to the `researcher` subagent with the goal. For a large or unfamiliar area,
   run two researchers in parallel on different questions.
3. Write the plan to `docs/plans/<YYYY-MM-DD>-<short-slug>.md` using
   `docs/templates/plan.md`. Order steps by dependency and mark the ones that are independent.
   Every step names how it will be verified.
4. Size check: if one step would produce a diff that takes more than ~10 minutes to review,
   split it.
5. Reply with the plan path, a 3-line summary, and the open questions. Then stop. Do not start
   implementing. The human reviews and edits the plan first, then runs `/implement <plan>`.
