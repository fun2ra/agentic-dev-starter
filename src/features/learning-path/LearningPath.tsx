import { completion } from './progress'
import type { Stage } from './resources'
import { useLearningProgress } from './useLearningProgress'

interface LearningPathProps {
  stages: readonly Stage[]
  storage?: Storage
}

export function LearningPath({ stages, storage }: LearningPathProps) {
  const { progress, toggleResource } = useLearningProgress(storage)
  const { done, total, percent } = completion(stages, progress)

  return (
    <section aria-labelledby="learning-path-title" className="learning-path">
      <header>
        <h1 id="learning-path-title">Claude Code learning path</h1>
        <p>Read the docs in this order. Tick a page off once you have applied it in this repo.</p>
        <label className="overall">
          <span>
            {done} of {total} read ({percent}%)
          </span>
          <progress max={total} value={done} aria-label="Overall progress" />
        </label>
      </header>

      {stages.map((stage) => (
        <article key={stage.id} aria-labelledby={`stage-${stage.id}`} className="stage">
          <h2 id={`stage-${stage.id}`}>{stage.title}</h2>
          <p className="goal">{stage.goal}</p>
          <ul>
            {stage.resources.map((resource) => (
              <li key={resource.id}>
                <input
                  type="checkbox"
                  id={`resource-${resource.id}`}
                  checked={progress.has(resource.id)}
                  onChange={() => {
                    toggleResource(resource.id)
                  }}
                  aria-label={`Mark "${resource.title}" as read`}
                />
                <div>
                  <a href={resource.url} target="_blank" rel="noreferrer">
                    {resource.title}
                  </a>
                  <span className="why">{resource.why}</span>
                </div>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  )
}
