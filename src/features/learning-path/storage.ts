import { emptyProgress, parseProgress, serializeProgress, type Progress } from './progress'

export const STORAGE_KEY = 'agentic-dev-starter:learning-progress'

type ReadableStorage = Pick<Storage, 'getItem'>
type WritableStorage = Pick<Storage, 'setItem'>

export function loadProgress(storage: ReadableStorage): Progress {
  const raw = storage.getItem(STORAGE_KEY)
  if (raw === null) return emptyProgress

  const result = parseProgress(raw)
  if (result.ok) return result.value

  switch (result.error.kind) {
    case 'invalid-json':
      console.warn('Saved learning progress is not valid JSON; starting fresh.')
      break
    case 'invalid-shape':
      console.warn('Saved learning progress has an unexpected shape; starting fresh.', result.error)
      break
  }
  return emptyProgress
}

export function saveProgress(storage: WritableStorage, progress: Progress): void {
  storage.setItem(STORAGE_KEY, serializeProgress(progress))
}
