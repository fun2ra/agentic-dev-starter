import { useCallback, useEffect, useState } from 'react'

import { toggle, type Progress } from './progress'
import { loadProgress, saveProgress } from './storage'

export function useLearningProgress(storage: Storage = window.localStorage) {
  const [progress, setProgress] = useState<Progress>(() => loadProgress(storage))

  useEffect(() => {
    saveProgress(storage, progress)
  }, [storage, progress])

  const toggleResource = useCallback((resourceId: string) => {
    setProgress((current) => toggle(current, resourceId))
  }, [])

  return { progress, toggleResource }
}
