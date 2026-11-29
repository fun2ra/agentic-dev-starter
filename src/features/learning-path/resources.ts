/**
 * The Claude Code docs reading list, ordered as a learning path.
 * docs/LEARNING-PATH.md explains each stage in prose. resources.test.ts checks that
 * every URL here also appears there, so the two cannot drift apart.
 */

export interface Resource {
  readonly id: string
  readonly title: string
  readonly url: `https://code.claude.com/docs/en/${string}`
  readonly why: string
}

export interface Stage {
  readonly id: string
  readonly title: string
  readonly goal: string
  readonly resources: readonly Resource[]
}

export const stages: readonly Stage[] = [
  {
    id: 'foundations',
    title: '1. Ways of working with an agent',
    goal: 'Know when to guide an agent, when to delegate one goal, and when to coordinate several.',
    resources: [
      {
        id: 'overview',
        title: 'Overview',
        url: 'https://code.claude.com/docs/en/overview',
        why: 'What Claude Code is and where it runs.',
      },
      {
        id: 'quickstart',
        title: 'Quickstart',
        url: 'https://code.claude.com/docs/en/quickstart',
        why: 'Your first session, end to end.',
      },
      {
        id: 'best-practices',
        title: 'Best practices',
        url: 'https://code.claude.com/docs/en/best-practices',
        why: 'The workflow habits this repo is built around.',
      },
      {
        id: 'common-workflows',
        title: 'Common workflows',
        url: 'https://code.claude.com/docs/en/common-workflows',
        why: 'Recipes for bugs, refactors, tests and PRs.',
      },
    ],
  },
  {
    id: 'steering',
    title: '2. Delegating and steering a task',
    goal: 'Write a brief, plan before editing, pick a model and effort, manage long sessions.',
    resources: [
      {
        id: 'permission-modes',
        title: 'Permission modes (incl. plan mode)',
        url: 'https://code.claude.com/docs/en/permission-modes',
        why: 'Plan mode is how you review an approach before any file changes.',
      },
      {
        id: 'model-config',
        title: 'Model configuration',
        url: 'https://code.claude.com/docs/en/model-config',
        why: 'Choosing the model and reasoning effort for the task size.',
      },
      {
        id: 'checkpointing',
        title: 'Checkpointing',
        url: 'https://code.claude.com/docs/en/checkpointing',
        why: 'Rewinding when a session goes the wrong way.',
      },
      {
        id: 'costs',
        title: 'Costs',
        url: 'https://code.claude.com/docs/en/costs',
        why: 'Context, compaction and keeping sessions lean.',
      },
    ],
  },
  {
    id: 'safety',
    title: '3. Permissions and execution environments',
    goal: 'Give the agent exactly the access the task needs, and keep secrets out of reach.',
    resources: [
      {
        id: 'permissions',
        title: 'Permissions',
        url: 'https://code.claude.com/docs/en/permissions',
        why: 'allow / ask / deny rules, as used in .claude/settings.json.',
      },
      {
        id: 'security',
        title: 'Security',
        url: 'https://code.claude.com/docs/en/security',
        why: 'Prompt injection and what the agent should never trust.',
      },
      {
        id: 'sandboxing',
        title: 'Sandboxing',
        url: 'https://code.claude.com/docs/en/sandboxing',
        why: 'Enforcement that does not depend on matching command text.',
      },
      {
        id: 'devcontainer',
        title: 'Development containers',
        url: 'https://code.claude.com/docs/en/devcontainer',
        why: 'An isolated place for unattended runs.',
      },
    ],
  },
  {
    id: 'repo',
    title: '4. Preparing a repository for agents',
    goal: 'Project instructions, rules turned into checks, skills, tools.',
    resources: [
      {
        id: 'memory',
        title: 'Memory and CLAUDE.md',
        url: 'https://code.claude.com/docs/en/memory',
        why: 'How CLAUDE.md files load and what belongs in them.',
      },
      {
        id: 'settings',
        title: 'Settings',
        url: 'https://code.claude.com/docs/en/settings',
        why: 'Shared vs local settings files and precedence.',
      },
      {
        id: 'skills',
        title: 'Skills',
        url: 'https://code.claude.com/docs/en/skills',
        why: 'Turning a repeated procedure into /plan, /fix-bug, /review-change.',
      },
      {
        id: 'mcp',
        title: 'MCP',
        url: 'https://code.claude.com/docs/en/mcp',
        why: 'When a tool server beats a CLI (see .mcp.json).',
      },
    ],
  },
  {
    id: 'feedback',
    title: '5. Building the feedback loop',
    goal: 'The agent checks its own work before it says it is done.',
    resources: [
      {
        id: 'hooks-guide',
        title: 'Hooks guide',
        url: 'https://code.claude.com/docs/en/hooks-guide',
        why: 'Getting started with hooks.',
      },
      {
        id: 'hooks',
        title: 'Hooks reference',
        url: 'https://code.claude.com/docs/en/hooks',
        why: 'Stop and PostToolUse details used in .claude/hooks/.',
      },
      {
        id: 'statusline',
        title: 'Status line',
        url: 'https://code.claude.com/docs/en/statusline',
        why: 'Keeping branch, model and context visible.',
      },
    ],
  },
  {
    id: 'review',
    title: '6. Reviewing and delivering a checked change',
    goal: 'Independent review, then a human decides how deep to look.',
    resources: [
      {
        id: 'sub-agents',
        title: 'Subagents',
        url: 'https://code.claude.com/docs/en/sub-agents',
        why: 'The reviewer, test-auditor and researcher agents in .claude/agents/.',
      },
      {
        id: 'code-review-local',
        title: 'Local code review',
        url: 'https://code.claude.com/docs/en/code-review-local',
        why: 'The built-in /code-review on your branch.',
      },
      {
        id: 'code-review',
        title: 'Code review on PRs',
        url: 'https://code.claude.com/docs/en/code-review',
        why: 'Automated review on GitHub pull requests.',
      },
    ],
  },
  {
    id: 'parallel',
    title: '7. Parallel and background work',
    goal: 'Several sessions at once without stepping on each other.',
    resources: [
      {
        id: 'worktrees',
        title: 'Git worktrees',
        url: 'https://code.claude.com/docs/en/worktrees',
        why: 'One worktree per session, one branch per task.',
      },
      {
        id: 'headless',
        title: 'Headless / programmatic use',
        url: 'https://code.claude.com/docs/en/headless',
        why: 'claude -p, as used by scripts/agent-task.mjs.',
      },
      {
        id: 'github-actions',
        title: 'GitHub Actions',
        url: 'https://code.claude.com/docs/en/github-actions',
        why: 'Running the agent as a CI step.',
      },
    ],
  },
  {
    id: 'coordination',
    title: '8. Coordinating agents and sharing a setup',
    goal: 'Orchestrate workers, then share the whole setup with a team.',
    resources: [
      {
        id: 'agent-sdk',
        title: 'Agent SDK overview',
        url: 'https://code.claude.com/docs/en/agent-sdk/overview',
        why: 'Building your own orchestrator when scripts are not enough.',
      },
      {
        id: 'plugins',
        title: 'Plugins',
        url: 'https://code.claude.com/docs/en/plugins/overview',
        why: 'Bundling these skills, agents and hooks for other repos.',
      },
      {
        id: 'settings-reference',
        title: 'Settings reference',
        url: 'https://code.claude.com/docs/en/settings-reference',
        why: 'Every key, for team and managed policies.',
      },
      {
        id: 'cli-reference',
        title: 'CLI reference',
        url: 'https://code.claude.com/docs/en/cli-reference',
        why: 'All flags for scripted runs.',
      },
    ],
  },
]

export const allResources: readonly Resource[] = stages.flatMap((stage) => stage.resources)
