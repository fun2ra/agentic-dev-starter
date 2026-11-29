---
name: review-change
description: Independent review of the current uncommitted change - runs the reviewer and test-auditor subagents in parallel and merges their findings.
argument-hint: '[optional path to the plan or brief this change implements]'
disable-model-invocation: true
---

Review the current change before it is committed.

Changed files:

!`git status --short`

Diff size:

!`git diff HEAD --stat`

1. Launch the `reviewer` and `test-auditor` subagents **in parallel**. Give each the list of changed
   files above and, if provided, the plan or brief: $ARGUMENTS
2. Verify each finding yourself before reporting it: open the code at the cited line and confirm the
   scenario is real. Drop findings that do not hold up and say how many you dropped.
3. Report a single merged list ranked blocker / should-fix / nit, each with `path:line`.
4. Recommend a human review depth (see `docs/workflows.md`): skim, normal or line-by-line, with a
   one-line reason.
5. Do not fix anything in this skill. Ask which findings to fix.
