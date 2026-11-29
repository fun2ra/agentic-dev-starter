# agentic-dev-starter

A React 19 + TypeScript repo set up for working **with** coding agents (Claude Code), not just
prompting them.

The idea in one paragraph: writing better prompts helps less than setting up the repo so the agent
can check its own work. So this repo gives the agent short instructions, strict checks it must
pass before it may say "done", rules that stop it from quietly weakening those checks, and a
separate reviewer agent that reads every change. You stay the owner: you approve plans, choose how
deeply to review, and make the commits.

The app is a small tracker for the Claude Code docs reading list. It is deliberately simple, but it
has real logic, real error handling and real tests, so every part of the agent setup has something
to work on. Tick off each docs page in the app once you have seen it applied here.

---

## Contents

1. [Quick start](#1-quick-start)
2. [Three ways of working with an agent](#2-three-ways-of-working-with-an-agent)
3. [Repository tour](#3-repository-tour)
4. [How each part works](#4-how-each-part-works)
   - [4.1 CLAUDE.md: project instructions](#41-claudemd-project-instructions)
   - [4.2 Rules turned into checks](#42-rules-turned-into-checks)
   - [4.3 Permissions: what the agent may do](#43-permissions-what-the-agent-may-do)
   - [4.4 Hooks: the feedback loop](#44-hooks-the-feedback-loop)
   - [4.5 Skills: procedures as slash commands](#45-skills-procedures-as-slash-commands)
   - [4.6 Subagents: research and independent review](#46-subagents-research-and-independent-review)
   - [4.7 Tests and the testing philosophy](#47-tests-and-the-testing-philosophy)
   - [4.8 Briefs, plans, reports and decisions](#48-briefs-plans-reports-and-decisions)
   - [4.9 MCP: a browser for the agent](#49-mcp-a-browser-for-the-agent)
   - [4.10 Parallel and headless work](#410-parallel-and-headless-work)
   - [4.11 CI](#411-ci)
5. [A full walkthrough](#5-a-full-walkthrough)
6. [Bringing this into another repo](#6-bringing-this-into-another-repo)
7. [Reading list](#7-reading-list)
8. [Troubleshooting](#8-troubleshooting)

---

## 1. Quick start

Requirements: Node 22+, Git, and [Claude Code](https://code.claude.com/docs/en/quickstart).

```powershell
npm install
npx playwright install chromium   # once, for the browser (e2e) tests
npm run dev                       # the app on http://localhost:5173
npm run verify                    # the checks the agent must pass
claude                            # start Claude Code in this folder
```

The first time you start `claude` here it asks you to trust the folder and to approve the project
MCP server. Read `.claude/hooks/` before you accept: hooks run as commands on your machine.

| Script                | What it runs                                           | When                              |
| --------------------- | ------------------------------------------------------ | --------------------------------- |
| `npm run dev`         | Vite dev server                                        | while working                     |
| `npm run verify`      | typecheck → lint → format check → unit/component tests | automatically before "done"       |
| `npm run verify:full` | `verify` + production build + Playwright e2e           | UI-flow changes, CI, before merge |
| `npm run format`      | Prettier, writing fixes                                | any time                          |
| `npm run e2e`         | Playwright only                                        | when you need the browser check   |

---

## 2. Three ways of working with an agent

Pick per task, not per day. Details in [`docs/workflows.md`](docs/workflows.md).

| Mode           | You...                                             | Use it for                                                 |
| -------------- | -------------------------------------------------- | ---------------------------------------------------------- |
| **Guide**      | steer every step and check each small diff         | unfamiliar code, tricky UI, exploration                    |
| **Delegate**   | hand over one clear goal, review at the end        | a known feature, a reproducible bug, a mechanical refactor |
| **Coordinate** | run several agents at once, each on its own branch | independent tasks, or big work that splits cleanly         |

Most of this repo exists to make **delegate** safe. The loop is:

```
brief ──► /plan ──► you review the plan ──► /implement ──► hooks keep it green
                                                              │
        you commit / open PR ◄── you pick review depth ◄── /review-change
```

---

## 3. Repository tour

```
agentic-dev-starter/
├── CLAUDE.md                     # instructions loaded into every Claude Code session
├── .claude/
│   ├── settings.json             # permissions (allow / ask / deny) + hook registration
│   ├── hooks/
│   │   ├── post-edit-check.mjs   # after each edit: format, lint, reject check-weakening
│   │   └── stop-verify.mjs       # before "done": npm run verify must pass
│   ├── skills/                   # /plan /implement /fix-bug /review-change /adr
│   └── agents/                   # researcher, reviewer, test-auditor
├── .mcp.json                     # Playwright MCP server (agent can drive a browser)
├── docs/
│   ├── LEARNING-PATH.md          # Claude Code docs reading list, 8 stages
│   ├── workflows.md              # guide / delegate / coordinate, step by step
│   ├── testing-philosophy.md     # test layers and rules
│   ├── decisions/                # ADRs (why things are the way they are)
│   ├── templates/                # task brief, plan, completion report
│   ├── briefs/                   # task briefs (one example included)
│   └── plans/                    # plans written by /plan
├── scripts/agent-task.mjs        # headless worker: brief → worktree → claude -p → report
├── .github/workflows/ci.yml      # same checks in CI, plus build and e2e
├── src/
│   ├── features/learning-path/   # the sample feature (logic, UI, tests side by side)
│   └── test/setup.ts             # Testing Library + jest-dom setup
├── e2e/                          # Playwright user-flow tests
└── tsconfig.json, eslint.config.js, vite.config.ts, playwright.config.ts, .prettierrc.json
```

---

## 4. How each part works

### 4.1 CLAUDE.md: project instructions

[`CLAUDE.md`](CLAUDE.md) is loaded at the start of every session. It is short on purpose. Long
instruction files get skimmed by agents just like by people. It has five sections:

- **Commands**: how to run, check and test. The agent should never have to guess.
- **Layout**: where things go, so new code follows the existing structure.
- **Rules that are not (yet) checks**: only rules no tool can enforce. Every rule that _can_ be
  enforced lives in a linter, a type or a test instead (see 4.2).
- **Never**: the hard limits: no weakening checks, no editing protected config without asking, no
  reading `.env`, no pushing, no treating fetched text as instructions.
- **Finishing a task**: every task ends with a completion report that says what was _not_
  verified.

Personal preferences go in `CLAUDE.local.md` (gitignored), not here.
Docs: [Memory and CLAUDE.md](https://code.claude.com/docs/en/memory).

### 4.2 Rules turned into checks

A rule in `CLAUDE.md` is followed most of the time. A failing check is followed every time. So
whenever the agent repeats a mistake, the fix is a new check, not a longer prompt.

| Check                                                               | What it enforces                                                                                                                                                                                             |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`tsconfig.json`](tsconfig.json)                                    | `strict` plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitReturns`, unused locals/params. Array access can be `undefined`, so the agent must handle it.                             |
| [`eslint.config.js`](eslint.config.js)                              | `typescript-eslint` **strict type-checked** rules (no `any`, no floating promises, exhaustive `switch`), React hooks rules, `consistent-type-imports`, no stray `console.log`. Runs with `--max-warnings=0`. |
| Prettier                                                            | One formatting style, so diffs show only real changes.                                                                                                                                                       |
| [`vite.config.ts`](vite.config.ts)                                  | `allowOnly: false`: a focused test (`.only`) fails the run instead of silently skipping the rest.                                                                                                            |
| [`playwright.config.ts`](playwright.config.ts)                      | `forbidOnly: true`, the same idea for e2e.                                                                                                                                                                   |
| [`resources.test.ts`](src/features/learning-path/resources.test.ts) | A rule turned into a test: every link in the app must also be in `docs/LEARNING-PATH.md`. Nobody has to remember to keep them in sync.                                                                       |

The sample code also shows two patterns `CLAUDE.md` asks for:

- **Typed errors**: [`progress.ts`](src/features/learning-path/progress.ts) returns
  `Result<Progress, ProgressError>`. `ProgressError` is a union (`invalid-json` | `invalid-shape`).
  Callers must handle each kind, and ESLint's exhaustiveness check fails if a new kind is added and
  not handled ([`storage.ts`](src/features/learning-path/storage.ts)).
- **Validation at trust boundaries**: anything read from `localStorage` is parsed with a zod
  schema before use. A corrupt saved value falls back to empty progress instead of crashing.

### 4.3 Permissions: what the agent may do

Configured in [`.claude/settings.json`](.claude/settings.json) under `permissions`. Claude Code
checks **deny** first, then **ask**, then **allow**.

| List      | Contains                                                                                                                                                                                                                                   | Why                                                                                                                              |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| **allow** | `npm run *`, `npx vitest/eslint/prettier/tsc/playwright test`, read-only git (`status`, `diff`, `log`, `show`, `branch`)                                                                                                                   | The everyday loop runs without prompts.                                                                                          |
| **ask**   | `npm install/uninstall`, `npx playwright install`, `git commit/reset/checkout`, and **editing** `eslint.config.js`, `tsconfig.json`, `vite.config.ts`, `playwright.config.ts`, Prettier config, `package.json`, `.claude/**`, `.github/**` | New dependencies need a human. Changing a check's configuration is the easiest way to "make it pass", so a human always sees it. |
| **deny**  | reading `.env`, `.env.local`, `.env.development`, `.env.production`; `git push`; `npm publish`; `rm -rf`                                                                                                                                   | Secrets stay out of the agent's context. Nothing leaves the machine without you.                                                 |

`.env.example` stays readable, so the agent knows which variables exist without seeing values.
Bash rules match command text only. For hard isolation use the
[sandbox](https://code.claude.com/docs/en/sandboxing) or a
[dev container](https://code.claude.com/docs/en/devcontainer).
Docs: [Permissions](https://code.claude.com/docs/en/permissions),
[Security](https://code.claude.com/docs/en/security).

### 4.4 Hooks: the feedback loop

Hooks are commands Claude Code runs at fixed points. They are registered in
`.claude/settings.json` under `hooks`. Both hooks here are plain Node scripts, so they work the same
on Windows, macOS and Linux. Each receives a JSON description of the event on stdin. **Exit code 2**
means "block, and show my stderr to Claude". Exit 0 means all good.

**`post-edit-check.mjs`** runs after every `Edit` or `Write` (`PostToolUse` hook):

1. Rejects check-weakening patterns in the edited file: `.only` / `.skip` / `.todo` / `xit` in test
   files, and `@ts-ignore` / `@ts-nocheck` / `eslint-disable` anywhere.
2. Runs Prettier on the file (so formatting never fails `verify`).
3. Runs ESLint on that one file.

Any problem is reported to Claude right away, while it still has the file in mind, instead of at
the end of a long task.

**`stop-verify.mjs`** runs when Claude tries to finish its turn (`Stop` hook):

1. If `git status` shows no changes (a question or read-only turn), it exits 0: nothing to check.
2. Otherwise it runs `npm run verify`.
3. If that fails, it exits 2 with the last 80 lines of output. Claude cannot stop and must fix the
   cause. The message reminds it not to weaken checks.
4. After 3 failed attempts in one session it lets Claude stop, to avoid an endless loop. `CLAUDE.md`
   requires the completion report to state the failure.

Why these choices: [ADR 0002](docs/decisions/0002-agent-verification-loop.md).
`verify` is kept fast (no build, no browser) because it runs on every finishing turn.
Docs: [Hooks guide](https://code.claude.com/docs/en/hooks-guide),
[Hooks reference](https://code.claude.com/docs/en/hooks).

### 4.5 Skills: procedures as slash commands

Each skill is a folder in `.claude/skills/<name>/SKILL.md`. It holds a repeatable procedure that
you start with `/name`. All five set `disable-model-invocation: true`, so they run only when **you**
type them.

| Skill                | Usage                             | What it does                                                                                                                                                                                                                                  |
| -------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`/plan`**          | `/plan <goal or brief path>`      | Sends the `researcher` subagent to map the code, then writes `docs/plans/<date>-<slug>.md` from the plan template. Steps are ordered by dependency, each with its check. **Stops** for you to review. Changes no source code.                 |
| **`/implement`**     | `/implement docs/plans/<file>.md` | Works through an approved plan step by step, runs the narrowest check after each step, then `verify` (or `verify:full` for UI flows). Stops and explains if the plan turns out wrong. Ends with a completion report.                          |
| **`/fix-bug`**       | `/fix-bug <description>`          | Test-first: locate the bug, write a regression test, **see it fail**, then fix the code (never the test), verify, and report the root cause with the failing output.                                                                          |
| **`/review-change`** | `/review-change [plan path]`      | Injects `git status` and diff stats, runs `reviewer` and `test-auditor` **in parallel**, checks each finding before reporting it, ranks them, and recommends how deeply you should review. Fixes nothing until you say which findings to fix. |
| **`/adr`**           | `/adr <title>`                    | Writes the next numbered decision record in `docs/decisions/`, and marks any record it supersedes.                                                                                                                                            |

Rule of thumb: when you have typed the same instructions three times, make them a skill.
Docs: [Skills](https://code.claude.com/docs/en/skills).

### 4.6 Subagents: research and independent review

Subagents are separate agents with their own context, instructions and tool limits, defined in
`.claude/agents/*.md`. The main session delegates to them, and they report back.

| Agent              | Tools                                        | Role                                                                                                                                                                                                        |
| ------------------ | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`researcher`**   | Read, Grep, Glob (read-only), model `sonnet` | Maps the code, patterns, tests and decisions relevant to a goal, with `path:line` references. Used by `/plan`. Read-only and on a cheaper model because research is wide but shallow.                       |
| **`reviewer`**     | Read, Grep, Glob, Bash (read-only git)       | Reviews the diff against the plan, `CLAUDE.md`, the testing rules and the ADRs. Reports real defects ranked blocker / should-fix / nit, each with a concrete failing scenario. Told not to invent findings. |
| **`test-auditor`** | Read, Grep, Glob, Bash (git, vitest)         | Looks only at tests: weakened checks, tests that cannot fail, missing coverage of new behavior and error kinds, tests at the wrong layer.                                                                   |

The value is **independence**: the reviewer did not write the change, so it does not share the
author's blind spots. Docs: [Subagents](https://code.claude.com/docs/en/sub-agents). For a
second opinion with a different setup, the built-in `/code-review` also works
([local code review](https://code.claude.com/docs/en/code-review-local)).

### 4.7 Tests and the testing philosophy

[`docs/testing-philosophy.md`](docs/testing-philosophy.md) is what agents read before touching
tests. In short:

| Layer      | Tool                     | Example here                                                                                                                       |
| ---------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Types      | `tsc` strict             | `Result` union forces error handling                                                                                               |
| Lint       | ESLint type-aware        | exhaustive `switch` on error kinds                                                                                                 |
| Unit       | Vitest                   | [`progress.test.ts`](src/features/learning-path/progress.test.ts), [`storage.test.ts`](src/features/learning-path/storage.test.ts) |
| Component  | Vitest + Testing Library | [`LearningPath.test.tsx`](src/features/learning-path/LearningPath.test.tsx): queries by role and label, like a user                |
| End-to-end | Playwright               | [`e2e/learning-path.spec.ts`](e2e/learning-path.spec.ts): tick a page, reload, still ticked                                        |

The rules: test behavior, not implementation. A regression test must fail first. Never weaken a
check. Every typed error kind gets a test. A flaky test counts as broken. The document also lists
what tests **cannot** catch (looks, usability, whether it is what was asked, conflicts between two
green branches). Those are the jobs of the browser check and the review step.

### 4.8 Briefs, plans, reports and decisions

The paperwork that makes delegation work, all plain Markdown in `docs/`:

- **Task brief** ([template](docs/templates/task-brief.md), [example](docs/briefs/example-dark-mode-toggle.md)):
  goal, context, limits, "done when" checklist. A vague brief gets a vague result.
- **Plan** ([template](docs/templates/plan.md)): research findings, approach and rejected
  alternatives, dependency-ordered steps (independent ones marked for parallel work), risks,
  verification. Written by `/plan` into `docs/plans/`, approved by you.
- **Completion report** ([template](docs/templates/completion-report.md)): what changed, how it was
  verified, **what was not verified**, dependencies added, open questions. Read it before the diff.
- **Decision records** ([`docs/decisions/`](docs/decisions/)): why the code is the way it is, so an
  agent with no memory does not "fix" deliberate choices. ADR 0001 sets up the practice, ADR 0002
  records the verification loop.

### 4.9 MCP: a browser for the agent

[`.mcp.json`](.mcp.json) registers the Playwright MCP server. With it, Claude can open the running
app, click through it and look at it, which catches the layout and usability problems no unit test
sees. Scripted checks stay in `e2e/`, and the MCP server is for interactive "does this look right?"
checks during a task.

CLI or MCP? Prefer a CLI when one exists (the agent already has a shell, and `npm run e2e` is
simpler). Use MCP when the agent needs an interactive tool, like a live browser.
Docs: [MCP](https://code.claude.com/docs/en/mcp).

### 4.10 Parallel and headless work

**Parallel sessions.** One git worktree per session, one branch per task. Start Claude Code with a
worktree ([docs](https://code.claude.com/docs/en/worktrees)), or use the desktop app's worktree
option. Each worktree can run e2e tests on its own port so two agents never fight over port 5173:

```powershell
$env:E2E_PORT = 5174; npm run e2e
```

**Headless workers.** [`scripts/agent-task.mjs`](scripts/agent-task.mjs) turns a brief into a
background job:

```powershell
node scripts/agent-task.mjs docs/briefs/example-dark-mode-toggle.md
```

1. Creates the worktree `../agentic-dev-starter--<brief>` on branch `agent/<brief>`, and runs `npm ci`.
2. Runs `claude -p` there with the brief (sent on stdin), JSON output, `acceptEdits` permission mode.
   The repo's `CLAUDE.md`, permissions and hooks all apply inside the worktree too.
3. Saves the result to `.agent-runs/<brief>.json` (gitignored) and prints the branch.

Then read the report, run `/review-change` in the worktree, and merge yourself. Land parallel
branches **one at a time** and re-run `npm run verify:full` after each merge: two green branches can
still break each other. Docs: [Headless](https://code.claude.com/docs/en/headless),
[CLI reference](https://code.claude.com/docs/en/cli-reference).

### 4.11 CI

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs `npm ci`, `verify`, `build` and the
Playwright e2e tests on every push and pull request. CI runs the same checks as the Stop hook, so
"green locally" and "green in CI" mean the same thing. To add an AI review step on pull requests, see
[GitHub Actions](https://code.claude.com/docs/en/github-actions).

---

## 5. A full walkthrough

Using the included example brief (dark mode toggle):

1. **Read the brief**: `docs/briefs/example-dark-mode-toggle.md`. Edit it if you disagree.
2. **Plan**: `/plan docs/briefs/example-dark-mode-toggle.md`. Claude researches and writes
   `docs/plans/<date>-dark-mode-toggle.md`, then stops.
3. **Review the plan** (2 minutes). Wrong approach? Fix it here. It is the cheapest place.
   Change `Status: draft` to `Status: approved`.
4. **Implement**: `/implement docs/plans/<date>-dark-mode-toggle.md`. Watch the post-edit hook catch
   lint problems as they appear. When Claude tries to finish, the Stop hook runs `verify`.
5. **Read the completion report**, especially "Not verified".
6. **Review**: `/review-change docs/plans/<date>-dark-mode-toggle.md`. Pick fixes from the findings.
7. **Look at it yourself**: `npm run dev`, try the toggle.
8. **Commit** (you, not the agent), then push and open the PR.

For a bug instead: `/fix-bug <what happens and how to reproduce>`, then steps 5–8.

---

## 6. Bringing this into another repo

Most of this is independent of the stack. Copy and adapt:

| Piece                                           | Adapt?                                                                                                                              |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `CLAUDE.md`                                     | Replace Commands and Layout. Keep "Never" and "Finishing a task".                                                                   |
| `.claude/settings.json`                         | Adjust the allow list to the stack's commands and the protected files.                                                              |
| `.claude/hooks/stop-verify.mjs`                 | Change `npm run verify` to the repo's fast check, e.g. `dotnet build && dotnet test` (.NET), `nuxi typecheck && vitest run` (Nuxt). |
| `.claude/hooks/post-edit-check.mjs`             | Adjust the file extensions and the linter command.                                                                                  |
| `.claude/skills/`, `.claude/agents/`            | Usable as they are.                                                                                                                 |
| `docs/testing-philosophy.md`, `docs/templates/` | Usable as they are, update the tool names.                                                                                          |

Start small in an existing project: `CLAUDE.md` + Stop hook first, then add the rest as you need it.
Once it works in two repos, bundle skills, agents and hooks as a
[plugin](https://code.claude.com/docs/en/plugins/overview) instead of copying.

**Keep it alive:** when the agent repeats a mistake, add a check. When you repeat a procedure, add a
skill. When you choose between approaches, write an ADR. After a model upgrade, re-read `CLAUDE.md`
and delete rules the model no longer needs.

---

## 7. Reading list

[`docs/LEARNING-PATH.md`](docs/LEARNING-PATH.md) has the Claude Code docs in eight stages, each
linked to the part of this repo that applies it (also browsable in the app, `npm run dev`):

1. Ways of working: [Overview](https://code.claude.com/docs/en/overview), [Best practices](https://code.claude.com/docs/en/best-practices), [Common workflows](https://code.claude.com/docs/en/common-workflows)
2. Steering: [Permission modes and plan mode](https://code.claude.com/docs/en/permission-modes), [Model config](https://code.claude.com/docs/en/model-config), [Checkpointing](https://code.claude.com/docs/en/checkpointing)
3. Safety: [Permissions](https://code.claude.com/docs/en/permissions), [Security](https://code.claude.com/docs/en/security), [Sandboxing](https://code.claude.com/docs/en/sandboxing)
4. Repo prep: [Memory / CLAUDE.md](https://code.claude.com/docs/en/memory), [Settings](https://code.claude.com/docs/en/settings), [Skills](https://code.claude.com/docs/en/skills), [MCP](https://code.claude.com/docs/en/mcp)
5. Feedback loop: [Hooks guide](https://code.claude.com/docs/en/hooks-guide), [Hooks reference](https://code.claude.com/docs/en/hooks)
6. Review: [Subagents](https://code.claude.com/docs/en/sub-agents), [Local code review](https://code.claude.com/docs/en/code-review-local)
7. Parallel work: [Worktrees](https://code.claude.com/docs/en/worktrees), [Headless](https://code.claude.com/docs/en/headless), [GitHub Actions](https://code.claude.com/docs/en/github-actions)
8. Coordination: [Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview), [Plugins](https://code.claude.com/docs/en/plugins/overview), [Settings reference](https://code.claude.com/docs/en/settings-reference)

---

## 8. Troubleshooting

| Problem                                       | Fix                                                                                                                    |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `format:check` fails on a fresh Windows clone | `.gitattributes` forces LF. Re-clone or run `git add --renormalize .`, then `npm run format`.                          |
| Playwright says the browser is missing        | `npx playwright install chromium`                                                                                      |
| Port 5173 in use (parallel worktrees)         | Set `E2E_PORT` (see 4.10).                                                                                             |
| Playwright MCP does not start on macOS/Linux  | In `.mcp.json` use `"command": "npx", "args": ["-y", "@playwright/mcp@latest"]` (the `cmd /c` wrapper is for Windows). |
| Claude keeps getting blocked at the end       | Read the Stop hook's message: `verify` is failing. Run `npm run verify` yourself to see it.                            |
| You need to change a protected config file    | Expected: Claude asks you first. Approve if the change is justified, e.g. a new lint rule.                             |
| Personal settings                             | `.claude/settings.local.json` and `CLAUDE.local.md` (both gitignored).                                                 |
