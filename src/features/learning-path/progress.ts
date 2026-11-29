import { z } from 'zod'

import type { Stage } from './resources'

/** Set of completed resource ids. Immutable: every change returns a new set. */
export type Progress = ReadonlySet<string>

export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E }

/** Typed errors: callers must handle each kind, so a bad saved value cannot crash the app. */
export type ProgressError = { kind: 'invalid-json' } | { kind: 'invalid-shape'; issues: string[] }

const storedProgressSchema = z.object({
  version: z.literal(1),
  done: z.array(z.string().min(1)),
})

export const emptyProgress: Progress = new Set()

export function toggle(progress: Progress, resourceId: string): Progress {
  const next = new Set(progress)
  if (next.has(resourceId)) {
    next.delete(resourceId)
  } else {
    next.add(resourceId)
  }
  return next
}

export interface Completion {
  done: number
  total: number
  percent: number
}

/** Counts only ids that exist in the given stages, so stale saved ids never inflate the result. */
export function completion(stages: readonly Stage[], progress: Progress): Completion {
  const ids = stages.flatMap((stage) => stage.resources.map((resource) => resource.id))
  const done = ids.filter((id) => progress.has(id)).length
  const total = ids.length
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) }
}

export function serializeProgress(progress: Progress): string {
  return JSON.stringify({ version: 1, done: [...progress].sort() })
}

export function parseProgress(raw: string): Result<Progress, ProgressError> {
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return { ok: false, error: { kind: 'invalid-json' } }
  }
  const parsed = storedProgressSchema.safeParse(data)
  if (!parsed.success) {
    return {
      ok: false,
      error: { kind: 'invalid-shape', issues: parsed.error.issues.map((issue) => issue.message) },
    }
  }
  return { ok: true, value: new Set(parsed.data.done) }
}
