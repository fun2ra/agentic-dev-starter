import { afterEach, describe, expect, it, vi } from 'vitest'

import { loadProgress, saveProgress, STORAGE_KEY } from './storage'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('loadProgress', () => {
  it('returns empty progress when nothing is saved', () => {
    expect(loadProgress(window.localStorage).size).toBe(0)
  })

  it('loads what saveProgress wrote', () => {
    saveProgress(window.localStorage, new Set(['memory', 'hooks']))
    expect(loadProgress(window.localStorage)).toEqual(new Set(['hooks', 'memory']))
  })

  it('starts fresh and warns when the saved value is corrupt', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    window.localStorage.setItem(STORAGE_KEY, '{corrupt')

    expect(loadProgress(window.localStorage).size).toBe(0)
    expect(warn).toHaveBeenCalledOnce()
  })
})
