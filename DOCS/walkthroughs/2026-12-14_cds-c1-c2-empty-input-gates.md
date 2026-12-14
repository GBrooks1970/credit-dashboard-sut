# Walkthrough — CDS-C1 and CDS-C2: the bug-flag proof and the report check fail on empty input

## Executive Summary

This change is one implementation pull request in `credit-dashboard-sut`, after plan PR #152. The
owner approved it on 14 December 2026 as a scoped exception, and the project stays closed. The
bug-flag proof no longer passes when it judged no flag, and the report check no longer passes
when a profile expects no scenarios. The harness unit tests go from 97 to 107. The Phase 5 result
(30 of 30 flags caught) is unchanged.

---

## 1. Changes Implemented

### 1.1 CDS-C1: the proof's end-of-run decision

- `test-harnesses/harness-serenity/src/flags/verdict.ts`: `proofProblems` decides whether a
  whole run passed. A run with no implemented flag to judge fails, whether the registry is empty,
  every flag is pending, or every named flag is pending. A run that judged fewer flags than it
  should fails too.
- `src/flags/prove-flags.ts` (v6) calls it and prints each problem.

### 1.2 CDS-C2: the report check

- `src/report/checks.ts` (v4): `reportProblems` reports a profile whose feature files give no
  scenarios.

---

## 2. Verification

- **Must-fail:** the new tests, against the old logic moved unchanged, gave 107 tests: 101 passed
  and 6 failed. The 6 were exactly the new empty-input cases.
- **After the fix:** 107 of 107 pass, and the type check passes.
- **Probes:** an empty registry, an all-pending registry and a named pending flag each exit 1 and
  name the cause. Before the fix, the first two exited 0.
- **Hosted CI:** recorded in the plan's Outcome.

---

## 3. Records

- Plan v1, approved, in `DOCS/implementation-plans/` (index v37).
- Backlog v88.
- CHANGELOG.
- Implementation log `DOCS/implementation-logs/2026-12-14_cds-c1-c2-empty-input-gates.md`.
