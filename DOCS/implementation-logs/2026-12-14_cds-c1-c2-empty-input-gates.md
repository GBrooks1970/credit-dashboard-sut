# CDS-C1 and CDS-C2: the bug-flag proof and the report check fail on empty input — 2026-12-14

## Session Summary

Two gates reported success when they had nothing to check. With an empty registry, or one with
every flag pending, the bug-flag proof printed "0 of 0 caught" and exited 0. The report check
found no problems when a profile's features gave no scenarios and its report was empty too.
Both now fail, with a message that names the cause. The new tests were written first and failed
against the old logic. The work was approved as a scoped exception under the
[plan](../implementation-plans/2026-12-14_cds-c1-c2-empty-input-gates.md) (D1 to D5 as
recommended), and the project stays closed.

---

## Objectives

1. ✅ Record the owner's approval and commit the plan before any code (`df75ef2`, #152).
2. ✅ CDS-C1: a pure `proofProblems` in `src/flags/verdict.ts`, used by `prove-flags.ts`.
3. ✅ CDS-C2: a rule in `reportProblems` (`src/report/checks.ts`) for a profile with no expected scenarios.
4. ✅ Tests first, with a must-fail run, then the type check, unit tests and probes.
5. ✅ Records: backlog v88, CHANGELOG, this log, the walkthrough and the plan's Outcome.
6. ⏸️ CDS-C3 and CDS-C4 stay candidates, not authorised.

---

## Test Results

| Check | Before (`main` `68b5142`) | After (this branch) | Status |
|---|---|---|---|
| Harness unit tests (`npm run test:unit`) | 97 | 107 | ✅ PASS |
| Must-fail run (new tests, old logic moved unchanged into `proofProblems`) | — | 107 tests: 101 pass, 6 fail (the 3 empty-input `proofProblems` cases and the 3 CDS-C2 cases) | ✅ as expected |
| Harness type check (`npm run typecheck`) | pass | pass | ✅ PASS |
| Proof, registry `{"flags":[]}` | "0 of 0 … 0 pending", exit 0 | "the registry has no implemented flag: nothing was proved", exit 1 | ✅ FIXED |
| Proof, all 30 flags `pending` | "0 of 0 … 30 pending", exit 0 | the same message, exit 1 | ✅ FIXED |
| Proof, one named flag, pending | not tried | "none of the named flags is implemented: nothing was proved", exit 1 | ✅ PASS |
| `reportProblems`, both profiles empty on both sides | 0 problems | 2 problems, one for each profile | ✅ FIXED |

The registry probes edited `fixtures/bug-flags.json` temporarily and restored it from a copy.
`git status` showed only the intended source changes afterwards. The full proof (30 of 30) and
`check:report` need the live service and Java, so they are checked in hosted CI on the pull
request.

At first the CDS-C1 tests could not load at all, because `proofProblems` did not exist yet
(`SyntaxError: … does not provide an export named 'proofProblems'`). So today's end-of-run
logic was first moved into `proofProblems` unchanged. The six failures above came from that
version.

---

## Changes Implemented

### Change 1 — the proof's end-of-run decision is a tested function (CDS-C1)

**Files changed:** `test-harnesses/harness-serenity/src/flags/verdict.ts`,
`src/flags/prove-flags.ts` (v6), `src/flags/verdict.test.ts`.

`proofProblems({ named, implemented, judged, notCaught, stoppedBecause })` returns one message for
each reason the run fails:
  - no implemented flag (or none among the named flags): nothing was proved;
  - each flag not caught, with its verdict, as before;
  - an early stop, as before;
  - otherwise, fewer flags judged than implemented.

The proof counts the implemented flags it should judge from the registry and the names it was
given. It prints each problem and exits 1 when there is any. The summary line and the proof
table are unchanged.

One message changed. The early-stop line now counts against the implemented flags the run should
judge, not every flag in the registry, and it is printed with the other problems as "  - …". All
30 flags are implemented, so the numbers are the same today.

### Change 2 — a profile with no expected scenarios is a problem (CDS-C2)

**Files changed:** `test-harnesses/harness-serenity/src/report/checks.ts` (v4),
`src/report/checks.test.ts` (v4).

```ts
if (input.expected[profile].length === 0) problems.push(`${profile}: the feature files give no scenarios, so the report proves nothing`);
```

`scripts/check-report.ts` is unchanged: it already passes the expected list built from the
profile globs.

---

## Technical Decisions

  - Plan D2: the CDS-C1 rule lives in a pure function next to `verdictOf`, not in a subprocess
    test with a temporary registry.
  - Plan D3: named flags that are all pending fail.
  - The "fewer judged than implemented" rule does not fire after an early stop, which is already
    reported, so one cause gives one message.

---

## Documentation Updates

  - `DOCS/backlog.md` v88: CDS-C1 and CDS-C2 marked done under the scoped exception.
  - `CHANGELOG.md`: a new entry.
  - `DOCS/implementation-plans/2026-12-14_cds-c1-c2-empty-input-gates.md` and `_index.md`.
  - `DOCS/walkthroughs/2026-12-14_cds-c1-c2-empty-input-gates.md`.

---

## Lessons Learned

  - When a test needs a function that doesn't exist yet, move the current logic into it unchanged
    before adding the fix. A suite that fails to load proves nothing about the rule.
  - An empty input should be its own case in every count-based gate. Comparing two empty lists
    always agrees.
