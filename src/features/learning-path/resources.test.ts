import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import { allResources } from './resources'

// "Turning a rule into a check": instead of writing "keep LEARNING-PATH.md in sync"
// in CLAUDE.md and hoping, this test fails when the two drift apart.
const learningPathDoc = readFileSync(resolve(process.cwd(), 'docs/LEARNING-PATH.md'), 'utf8')

describe('learning path resources', () => {
  it('has unique ids', () => {
    const ids = allResources.map((resource) => resource.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(allResources.map((resource) => [resource.id, resource.url] as const))(
    '%s is also linked from docs/LEARNING-PATH.md',
    (_id, url) => {
      expect(learningPathDoc).toContain(`(${url})`)
    },
  )
})
