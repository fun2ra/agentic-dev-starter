# Task brief: Dark mode toggle

## Goal

The user can switch between light, dark and system theme from the page header, and the choice is
remembered on the next visit.

## Context

- Relevant files / areas: `src/index.css`, `src/App.tsx`, `src/features/learning-path/storage.ts`
  (follow the same load/validate/save pattern)
- Related decisions: `docs/decisions/0002-agent-verification-loop.md`
- Background: the app currently follows the OS theme only (`color-scheme: light dark`).

## Limits

- Out of scope: redesigning the page.
- Must not: add dependencies.

## Done when

- [ ] A labelled three-way control (light / dark / system) is in the header
- [ ] The choice persists across reloads; a corrupt saved value falls back to "system"
- [ ] Unit tests for parsing the saved value, a component test for switching
- [ ] `npm run verify:full` passes
- [ ] Completion report written (docs/templates/completion-report.md)
