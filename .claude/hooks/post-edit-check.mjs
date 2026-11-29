#!/usr/bin/env node
// PostToolUse hook for Edit|Write: format and lint the file Claude just changed, and reject
// edits that weaken checks. Exit 2 + stderr shows the problem to Claude right after the edit.
// Docs: https://code.claude.com/docs/en/hooks
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'

const input = readJsonStdin()
const projectDir = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd()
const filePath = input.tool_input?.file_path
if (typeof filePath !== 'string' || !existsSync(filePath)) process.exit(0)

const rel = relative(projectDir, resolve(filePath)).replaceAll('\\', '/')
if (rel.startsWith('..') || rel.startsWith('node_modules/')) process.exit(0)

const problems = []
const source = readFileSync(filePath, 'utf8')

// 1. Check-weakening patterns. These are what an agent reaches for when a check is in the way.
if (/\.(test|spec)\.[cm]?[jt]sx?$/.test(rel)) {
  if (/\b(it|test|describe)\.(only|skip|todo)\s*\(|\bx(it|describe)\s*\(/.test(source)) {
    problems.push(`${rel}: focused or skipped test (.only / .skip / .todo / xit). Remove it.`)
  }
}
if (/\.[cm]?[jt]sx?$/.test(rel)) {
  if (/@ts-(ignore|nocheck)|eslint-disable/.test(source)) {
    problems.push(
      `${rel}: @ts-ignore / @ts-nocheck / eslint-disable found. Fix the underlying problem instead.`,
    )
  }
}

// 2. Format, then lint the single file (fast feedback instead of waiting for the Stop hook).
run(`npx prettier --write --ignore-unknown --log-level warn "${filePath}"`)
if (/\.(ts|tsx|js|mjs)$/.test(rel)) {
  const lint = run(`npx eslint --max-warnings=0 --no-warn-ignored "${filePath}"`)
  if (lint.status !== 0) problems.push(`ESLint errors in ${rel}:\n${lint.stdout}${lint.stderr}`)
}

if (problems.length > 0) {
  process.stderr.write(problems.join('\n\n'))
  process.exit(2)
}

function run(command) {
  return spawnSync(command, { cwd: projectDir, shell: true, encoding: 'utf8' })
}

function readJsonStdin() {
  try {
    return JSON.parse(readFileSync(0, 'utf8') || '{}')
  } catch {
    return {}
  }
}
