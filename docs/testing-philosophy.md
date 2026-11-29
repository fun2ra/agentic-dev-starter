# Testing philosophy

Agents (and people) read this before writing or changing tests.

## Test layers

| Layer      | Tool                     | Tests                                           | Speed   |
| ---------- | ------------------------ | ----------------------------------------------- | ------- |
| Types      | `tsc` (strict)           | Shapes, null handling, exhaustive switches      | instant |
| Lint       | ESLint (type-aware)      | Unsafe patterns, hooks rules, floating promises | seconds |
| Unit       | Vitest                   | Pure logic in `*.ts`                            | ms each |
| Component  | Vitest + Testing Library | What a user sees and does, via roles/labels     | ms each |
| End-to-end | Playwright               | Real browser, real storage, the full user flow  | seconds |

Push each test down to the lowest layer that can catch the bug. Keep one e2e test per critical flow.

## Rules

1. **Test behavior, not implementation.** Query by role and accessible name, not by class or test id.
   If a refactor that keeps behavior breaks a test, the test was wrong.
2. **A regression test fails first.** For a bug, write the test, run it, and see it fail for the
   right reason. Only then fix the code. Put the failing output in the completion report.
3. **Never weaken a check to make it pass.** No `.skip`, `.only`, deleted assertions, looser matchers
   (`toBeTruthy` instead of a value), raised timeouts to mask races, or relaxed lint/TS settings.
   `.only` and `.skip` are also caught by the post-edit hook, and `allowOnly`/`forbidOnly` are off.
4. **Every expected-error path has a test.** If a function returns a typed error, test each `kind`.
5. **Flaky is broken.** A test that passes on retry is a bug report. Fix or quarantine it with an
   issue, never silently retry.

## Limits of automated tests

Green checks do not prove the feature is right. They cannot see:

- whether the UI looks right or is usable (open it: `npm run dev`, or the Playwright MCP server)
- whether the change does what was asked (that is what the review step is for)
- semantic conflicts between two branches that are each green (re-run `verify:full` on the merge)
