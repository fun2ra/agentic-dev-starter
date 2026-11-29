---
name: fix-bug
description: Fix a bug test-first - reproduce it with a failing regression test, see it fail, then fix the code and verify.
argument-hint: <bug description or steps to reproduce>
disable-model-invocation: true
---

Fix this bug: $ARGUMENTS

1. **Locate.** Find the code involved. State your hypothesis of the cause in one or two sentences.
2. **Reproduce.** Write a regression test at the lowest layer that can show the bug
   (see `docs/testing-philosophy.md`). Run it and confirm it **fails for the right reason**.
   Keep the failing output for the report. If you cannot make it fail, stop and report what you
   tried. Do not fix a bug you could not reproduce.
3. **Fix.** Change the code, not the test. Make the smallest change that fixes the cause, not the
   symptom.
4. **Verify.** Run the regression test (now passing), then `npm run verify`.
5. **Report.** Completion report (`docs/templates/completion-report.md`) including the test's
   failing output from step 2 and the root cause.
