# 0001. Record architecture decisions

Date: 2026-11-29
Status: accepted

## Context

Agents start every session with no memory of why the code looks the way it does. Without the "why",
they reasonably "fix" deliberate choices.

## Decision

Record each significant decision as a short numbered file in `docs/decisions/` (context, decision,
consequences). Create them with `/adr <title>`. `CLAUDE.md` tells agents to read the relevant ADRs
before changing an approach they cover.

## Consequences

- Reviewers (human or agent) can check a change against the recorded decisions.
- A decision is changed by writing a new ADR that supersedes the old one, never by silent edits.
