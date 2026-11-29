#!/usr/bin/env node
// Headless worker: run one task brief in its own git worktree and branch, and save a JSON report.
//
//   node scripts/agent-task.mjs docs/briefs/example-dark-mode-toggle.md
//
// The worker can edit files in its worktree (acceptEdits) but cannot push, and the repo's
// permission rules, hooks and CLAUDE.md all apply there too. Review the branch like any other.
// Docs: https://code.claude.com/docs/en/headless and https://code.claude.com/docs/en/worktrees
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const briefPath = process.argv[2]
if (!briefPath || !existsSync(briefPath)) {
  console.error('Usage: node scripts/agent-task.mjs <path-to-brief.md>')
  process.exit(1)
}

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const slug = basename(briefPath, '.md')
const branch = `agent/${slug}`
const worktree = resolve(repoRoot, '..', `${basename(repoRoot)}--${slug}`)
const brief = readFileSync(briefPath, 'utf8')

if (!existsSync(worktree)) {
  run('git', ['worktree', 'add', '-b', branch, worktree], repoRoot)
  run('npm', ['ci', '--no-audit', '--no-fund'], worktree)
}

const prompt = [
  'You are a worker agent. Complete the task brief below in this worktree.',
  'Follow CLAUDE.md. Do not commit or push. When done, reply ONLY with the completion report',
  '(docs/templates/completion-report.md).',
  '',
  brief,
].join('\n')

console.log(`Running worker for ${slug} in ${worktree} ...`)
const result = spawnSync(
  'claude',
  // The prompt goes in on stdin: a multi-line argument does not survive Windows shell quoting.
  ['-p', '--output-format', 'json', '--permission-mode', 'acceptEdits'],
  {
    input: prompt,
    cwd: worktree,
    encoding: 'utf8',
    shell: process.platform === 'win32',
    maxBuffer: 64 * 1024 * 1024,
  },
)

const reportDir = join(repoRoot, '.agent-runs')
mkdirSync(reportDir, { recursive: true })
const reportPath = join(reportDir, `${slug}.json`)
writeFileSync(reportPath, result.stdout || JSON.stringify({ error: result.stderr }, null, 2))

console.log(`Exit code: ${String(result.status)}`)
console.log(`Report:    ${reportPath}`)
console.log(`Branch:    ${branch} (worktree ${worktree})`)
console.log('Next: read the report, then run /review-change inside the worktree.')
process.exit(result.status ?? 1)

function run(command, args, cwd) {
  const r = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
  if (r.status !== 0) process.exit(r.status ?? 1)
}
