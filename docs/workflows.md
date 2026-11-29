# Daily workflows

Three ways of working, from most to least hands-on. Pick per task, not per day.

## Guide: you steer every step

For exploring unfamiliar code, tricky UI, or anything where you do not know the answer yet.

1. Ask questions first ("how does X flow from storage to UI?"). Do not let it edit yet.
2. Make small, specific requests. Check each diff as it lands.
3. Use checkpoints (Esc twice) to rewind instead of arguing with a bad direction.

## Delegate: one goal, reviewed at the end

For a well-understood feature, a bug with a reproduction, or a mechanical refactor.

1. **Brief.** Fill `docs/templates/task-brief.md` (or say it in the prompt): goal, context,
   limits, done-when. A vague brief gets a vague result.
2. **Plan.** `/plan <goal>`. It researches with the `researcher` agent and writes
   `docs/plans/<date>-<slug>.md`. You read and edit the plan. This is the cheapest place to fix a
   wrong approach.
3. **Implement.** `/implement docs/plans/<file>.md`. The post-edit hook lints every file it
   touches, and the Stop hook will not let it finish until `npm run verify` passes.
4. **Review.** `/review-change` runs the `reviewer` and `test-auditor` agents in parallel on the
   diff. Read their findings and the completion report. Then choose your own review depth:
   - low risk (copy, styles, tests only): skim the diff
   - normal: read the diff, run the app
   - high risk (auth, money, data loss, migrations): read every line and run `verify:full`
5. **Land.** Commit and open the PR yourself. You own the change, not the agent.

Bugs use `/fix-bug <description>` instead of steps 2–3: reproduce with a failing test, then fix.

## Coordinate: several agents at once

For independent tasks (different features, different client repos), or one large piece of work that
splits cleanly by dependencies.

- **Parallel sessions:** one git worktree per session (`claude --worktree`, or the desktop app's
  worktree option). Each worktree runs its dev server and e2e tests on its own port:
  `E2E_PORT=5174 npm run e2e`.
- **Scripted workers:** `node scripts/agent-task.mjs docs/briefs/<brief>.md` creates a worktree and
  branch, runs `claude -p` headless with the brief, and saves a JSON report in `.agent-runs/`.
  Read the report, then review the branch like any other.
- **Landing:** merge one branch at a time and re-run `npm run verify:full` on the result. Two green
  branches can still break each other.

## Keep the setup alive

- When the agent repeats a mistake, do not just correct it in chat. Turn the lesson into a check
  (lint rule, type, test). If that is impossible, add one line to `CLAUDE.md`.
- When you repeat a procedure three times, make it a skill in `.claude/skills/`.
- When you choose between approaches, write an ADR with `/adr`.
- After a model upgrade, re-read `CLAUDE.md` and remove rules the model no longer needs.
