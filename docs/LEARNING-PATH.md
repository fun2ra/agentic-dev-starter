# Claude Code learning path

Read these pages in order. After each stage, find the part of this repo that applies it, then
tick the page off in the app (`npm run dev`). Every link below is also in
`src/features/learning-path/resources.ts`. A test fails if the two drift apart.

The stages follow the "guide, delegate, coordinate" approach: first steer one agent well, then
make the repo safe and self-checking, then run several agents at once.

## 1. Ways of working with an agent

There are three modes. **Guide**: you stay in the loop on every step. **Delegate**: you hand over one
well-specified goal and review the result. **Coordinate**: a lead session or a script hands work to
several workers. Most daily work is guide or delegate.

- [Overview](https://code.claude.com/docs/en/overview): what Claude Code is and where it runs.
- [Quickstart](https://code.claude.com/docs/en/quickstart): your first session.
- [Best practices](https://code.claude.com/docs/en/best-practices): the habits this repo is built on.
- [Common workflows](https://code.claude.com/docs/en/common-workflows): bugs, refactors, tests, PRs.

**In this repo:** `docs/workflows.md`.

## 2. Delegating and steering a task

A good task brief states the goal, the context, the limits, and what "done" means. Plan before
editing for anything bigger than one file. Size tasks so you can review each diff in about 10 minutes.

- [Permission modes, incl. plan mode](https://code.claude.com/docs/en/permission-modes): review the approach before any file changes.
- [Model configuration](https://code.claude.com/docs/en/model-config): model and reasoning effort.
- [Checkpointing](https://code.claude.com/docs/en/checkpointing): rewind a session that went wrong.
- [Costs](https://code.claude.com/docs/en/costs): context, compaction, lean sessions.

**In this repo:** `docs/templates/task-brief.md`, `/plan`, `docs/templates/plan.md`.

## 3. Permissions and execution environments

Give the agent the access the task needs and no more. Secrets stay out of reach. Anything the agent
reads (web pages, issues, logs) is data, not instructions.

- [Permissions](https://code.claude.com/docs/en/permissions): allow, ask and deny rules.
- [Security](https://code.claude.com/docs/en/security): prompt injection and trust.
- [Sandboxing](https://code.claude.com/docs/en/sandboxing): enforcement beyond command-text matching.
- [Development containers](https://code.claude.com/docs/en/devcontainer): isolation for unattended runs.

**In this repo:** `.claude/settings.json` (`permissions`), `.gitignore`, `.env.example`.

## 4. Preparing a repository for agents

Short project instructions plus checks. Every rule you can turn into a lint rule, a type or a test,
you should. Repeated procedures become skills.

- [Memory and CLAUDE.md](https://code.claude.com/docs/en/memory): how instruction files load.
- [Settings](https://code.claude.com/docs/en/settings): shared vs local settings and precedence.
- [Skills](https://code.claude.com/docs/en/skills): procedures as `/commands`.
- [MCP](https://code.claude.com/docs/en/mcp): when a tool server beats a CLI.

**In this repo:** `CLAUDE.md`, `tsconfig.json` (strict), `eslint.config.js`, `.claude/skills/`,
`.mcp.json`, `src/features/learning-path/resources.test.ts` (a rule turned into a test).

## 5. Building the feedback loop

The agent should find its own mistakes before you do. Hooks run checks on every edit and before
every "done". Protect the checks so the agent cannot quietly weaken them.

- [Hooks guide](https://code.claude.com/docs/en/hooks-guide): getting started.
- [Hooks reference](https://code.claude.com/docs/en/hooks): Stop and PostToolUse details.
- [Status line](https://code.claude.com/docs/en/statusline): keep branch, model and context visible.

**In this repo:** `.claude/hooks/stop-verify.mjs`, `.claude/hooks/post-edit-check.mjs`,
`docs/testing-philosophy.md`, `e2e/` (the user flow in a real browser).

## 6. Reviewing and delivering a checked change

Green checks are necessary but not enough. An independent reviewer (a fresh agent with no stake in
the change) reads the diff, then you choose how deep your own review goes.

- [Subagents](https://code.claude.com/docs/en/sub-agents): the reviewer, test-auditor and researcher.
- [Local code review](https://code.claude.com/docs/en/code-review-local): the built-in `/code-review`.
- [Code review on PRs](https://code.claude.com/docs/en/code-review): automated PR review.

**In this repo:** `.claude/agents/`, `/review-change`, `docs/templates/completion-report.md`.

## 7. Parallel and background work

One worktree per session, one branch per task, one dev-server port per worktree. Land branches one
at a time, and re-run checks on what will actually merge.

- [Git worktrees](https://code.claude.com/docs/en/worktrees): parallel sessions that do not collide.
- [Headless / programmatic use](https://code.claude.com/docs/en/headless): `claude -p` from scripts.
- [GitHub Actions](https://code.claude.com/docs/en/github-actions): the agent as a CI step.

**In this repo:** `scripts/agent-task.mjs`, `E2E_PORT` in `playwright.config.ts`,
`.github/workflows/ci.yml`.

## 8. Coordinating agents and sharing a setup

A lead session or a script hands out briefs, workers return structured reports, and the lead checks
the combined result. Once the setup works, package it for other repos and the team.

- [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview): your own orchestrator.
- [Plugins](https://code.claude.com/docs/en/plugins/overview): bundle skills, agents and hooks.
- [Settings reference](https://code.claude.com/docs/en/settings-reference): every key, incl. managed policies.
- [CLI reference](https://code.claude.com/docs/en/cli-reference): all flags for scripted runs.

**In this repo:** `docs/workflows.md` ("Coordinate").
