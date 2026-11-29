#!/usr/bin/env node
// Stop hook: before Claude may finish a turn that changed files, `npm run verify` must pass.
// On failure: exit 2 + stderr blocks the stop and feeds the errors back to Claude.
// Docs: https://code.claude.com/docs/en/hooks
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const MAX_ATTEMPTS = 3

const input = readJsonStdin()
const projectDir = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd()
const attemptsFile = join(tmpdir(), `claude-stop-verify-${safe(input.session_id ?? 'unknown')}`)

// Nothing changed (a question, a read-only turn): nothing to verify.
const status = spawnSync('git status --porcelain', {
  cwd: projectDir,
  shell: true,
  encoding: 'utf8',
})
if (status.status === 0 && status.stdout.trim() === '') done()

const result = spawnSync('npm run verify --silent', {
  cwd: projectDir,
  shell: true,
  encoding: 'utf8',
})

if (result.status === 0) done()

const attempts = readAttempts() + 1
if (attempts >= MAX_ATTEMPTS) {
  // Do not loop forever. Let Claude stop; CLAUDE.md requires it to report the failure honestly.
  rmSync(attemptsFile, { force: true })
  process.exit(0)
}
writeFileSync(attemptsFile, String(attempts))

const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`
  .trim()
  .split('\n')
  .slice(-80)
  .join('\n')
process.stderr.write(
  [
    `npm run verify failed (attempt ${attempts} of ${MAX_ATTEMPTS}). Fix the cause before finishing.`,
    'Do not weaken, skip or delete checks. If a check itself is wrong, stop and explain why instead.',
    '',
    output,
  ].join('\n'),
)
process.exit(2)

function done() {
  rmSync(attemptsFile, { force: true })
  process.exit(0)
}

function readAttempts() {
  if (!existsSync(attemptsFile)) return 0
  const n = Number(readFileSync(attemptsFile, 'utf8'))
  return Number.isFinite(n) ? n : 0
}

function readJsonStdin() {
  try {
    return JSON.parse(readFileSync(0, 'utf8') || '{}')
  } catch {
    return {}
  }
}

function safe(value) {
  return String(value).replace(/[^a-zA-Z0-9_-]/g, '_')
}
