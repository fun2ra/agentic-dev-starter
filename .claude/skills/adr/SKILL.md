---
name: adr
description: Record an architecture decision as a numbered file in docs/decisions/.
argument-hint: <decision title>
disable-model-invocation: true
---

Write a decision record for: $ARGUMENTS

Existing records:

!`ls docs/decisions`

1. Use the next free number (four digits) and a kebab-case slug:
   `docs/decisions/<NNNN>-<slug>.md`.
2. Follow the shape of `docs/decisions/0001-record-decisions.md`: Date (today), Status, Context,
   Decision, Consequences. Keep it under one screen.
3. If the conversation does not make the context or the alternatives clear, ask before writing.
4. If this supersedes an earlier record, set the old one's status to
   `superseded by <NNNN>` and link both ways.
