import { describe, expect, it } from 'vitest'

import { completion, emptyProgress, parseProgress, serializeProgress, toggle } from './progress'
import type { Stage } from './resources'

const stages: Stage[] = [
  {
    id: 's1',
    title: 'Stage 1',
    goal: 'goal',
    resources: [
      { id: 'a', title: 'A', url: 'https://code.claude.com/docs/en/a', why: '' },
      { id: 'b', title: 'B', url: 'https://code.claude.com/docs/en/b', why: '' },
      { id: 'c', title: 'C', url: 'https://code.claude.com/docs/en/c', why: '' },
    ],
  },
]

describe('toggle', () => {
  it('adds a missing id and removes a present one', () => {
    const once = toggle(emptyProgress, 'a')
    expect(once.has('a')).toBe(true)
    expect(toggle(once, 'a').has('a')).toBe(false)
  })

  it('never mutates the input', () => {
    const before = new Set(['a'])
    toggle(before, 'b')
    expect([...before]).toEqual(['a'])
  })
})

describe('completion', () => {
  it('rounds the percentage', () => {
    expect(completion(stages, new Set(['a']))).toEqual({ done: 1, total: 3, percent: 33 })
  })

  it('ignores saved ids that no longer exist', () => {
    expect(completion(stages, new Set(['a', 'removed-page']))).toEqual({
      done: 1,
      total: 3,
      percent: 33,
    })
  })

  it('returns 0% for an empty path instead of NaN', () => {
    expect(completion([], emptyProgress).percent).toBe(0)
  })
})

describe('parseProgress', () => {
  it('round-trips through serializeProgress', () => {
    const result = parseProgress(serializeProgress(new Set(['b', 'a'])))
    expect(result).toEqual({ ok: true, value: new Set(['a', 'b']) })
  })

  it('reports invalid JSON as a typed error', () => {
    expect(parseProgress('{not json')).toEqual({ ok: false, error: { kind: 'invalid-json' } })
  })

  it('reports an unknown version as an invalid shape', () => {
    const result = parseProgress(JSON.stringify({ version: 2, done: [] }))
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error.kind).toBe('invalid-shape')
  })
})
