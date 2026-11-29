import { LearningPath } from './features/learning-path/LearningPath'
import { stages } from './features/learning-path/resources'

export function App() {
  return (
    <main>
      <LearningPath stages={stages} />
    </main>
  )
}
