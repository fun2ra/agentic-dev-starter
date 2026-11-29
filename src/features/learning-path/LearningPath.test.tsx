import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { LearningPath } from './LearningPath'
import { stages } from './resources'
import { loadProgress } from './storage'

describe('<LearningPath />', () => {
  it('renders every stage with its links', () => {
    render(<LearningPath stages={stages} />)

    for (const stage of stages) {
      expect(screen.getByRole('heading', { level: 2, name: stage.title })).toBeInTheDocument()
    }
    expect(screen.getByRole('link', { name: 'Hooks reference' })).toHaveAttribute(
      'href',
      'https://code.claude.com/docs/en/hooks',
    )
  })

  it('updates the counter and persists progress when a page is ticked off', async () => {
    const user = userEvent.setup()
    render(<LearningPath stages={stages} />)
    const total = stages.flatMap((stage) => stage.resources).length

    expect(screen.getByText(`0 of ${String(total)} read (0%)`)).toBeInTheDocument()

    await user.click(screen.getByRole('checkbox', { name: 'Mark "Overview" as read' }))

    expect(screen.getByText(new RegExp(`^1 of ${String(total)} read`))).toBeInTheDocument()
    expect(loadProgress(window.localStorage).has('overview')).toBe(true)
  })

  it('restores saved progress on the next visit', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<LearningPath stages={stages} />)
    await user.click(screen.getByRole('checkbox', { name: 'Mark "Skills" as read' }))
    unmount()

    render(<LearningPath stages={stages} />)
    expect(screen.getByRole('checkbox', { name: 'Mark "Skills" as read' })).toBeChecked()
  })
})
