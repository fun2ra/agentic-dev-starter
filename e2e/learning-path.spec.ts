import { expect, test } from '@playwright/test'

// The user flow, checked in a real browser. Unit tests cannot see layout, routing or
// real storage; this can.
test('ticking off a page survives a reload', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Claude Code learning path')

  const checkbox = page.getByRole('checkbox', { name: 'Mark "Hooks reference" as read' })
  await checkbox.check()
  await expect(page.getByText(/^1 of \d+ read/)).toBeVisible()

  await page.reload()
  await expect(checkbox).toBeChecked()
})
