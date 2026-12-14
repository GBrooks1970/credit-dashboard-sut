---
version: 2
created: 2026-12-14T17:45Z
updated: 2026-12-14T20:35Z
project: credit-dashboard-sut
type: implementation-plan
item: CDS-C1, CDS-C2
status: implemented
approved: "2026-12-14"
approved-by: project owner
merge-authority: owner
delivered: "2026-12-14"
delivered-by: pull-request
pull-request: 153
merge-commit: 1ca9de9
language: en-GB
---

# CDS-C1 and CDS-C2: the bug-flag proof and the report check fail on empty input

**Goal.** Two of the project's gates report success when they have nothing to check. Make each
fail, with a message that names the cause, and prove it with unit tests that fail first.

  - **CDS-C1.** `test-harnesses/harness-serenity/src/flags/prove-flags.ts` exits 0 when the
    registry is empty or no flag is implemented ("0 of 0 caught"). This proof backs the Phase 5
    exit (all 30 flags caught, DR-067), so an emptied or wrongly filtered registry would leave the
    project's main evidence green.
  - **CDS-C2.** `test-harnesses/harness-serenity/scripts/check-report.ts` reports no problems when
    a profile's feature files give no scenarios and the report recorded none, because
    `reportProblems` in `src/report/checks.ts` compares two empty lists.
  - **Out of scope:** CDS-C3 and CDS-C4, the catchers, the bug flags, the service, the UI, the
    feature files, the workflows, the visual baselines and the published site. The Phase 5 result
    (30 of 30 caught) and the project's closure are unchanged.
  - **Acceptance:** the new tests fail against today's code and pass after the change; the harness
    unit tests and type check pass; hosted CI passes, with the bug-flag proof still at 30 of 30
    and `check:report` still passing on the real report.

## Evidence gathered before planning

Read on 14 December 2026 at `main` `68b5142`, in a separate worktree (`C:\_dev\GitHub\cds-plan`).
No project file was changed; the one temporary registry edit below was restored, and
`git status` was clean afterwards.

  - **Status.** The project is closed (backlog v87, README "Ask the owner before reopening
    work"). CDS-C1 and CDS-C2 are listed under "Candidates after closure (not authorised)",
    outside the phase tables, so the board does not show them.
  - **Baseline.** `npm ci` then `npm run test:unit` in the harness: 97 tests, 97 passed.
  - **CDS-C1 as found.** The registry has 30 flags, all `implemented`. The proof reads
    `fixtures/bug-flags.json` when the module loads, judges each implemented flag, and sets the
    exit code only from the flags it judged and from an early stop.
      - Registry `{"flags":[]}`: printed "0 of 0 implemented flags caught for the stated reason;
        0 pending", exit 0.
      - All 30 flags set to `pending`: "0 of 0 … 30 pending", exit 0.
      - Neither run needed the service: pending flags are skipped before any catcher or reset.
      - An implemented flag with no catchers already fails (`verdictOf([])` is `not-caught`).
  - **CDS-C2 as found.** Run through `tsx` against `src/report/checks.ts`:
      - Both suites expecting nothing and recording nothing: 0 problems.
      - One expected scenario and an empty report: 1 problem, naming the missing scenario. So the
        gap is only the case where both sides are empty.
      - `check-report.ts` builds the expected list from the profile globs in `cucumber.mjs` and
        reads `reports/serenity/<profile>`, returning an empty list when that folder is missing.
  - **Where the checks run.** `run.mjs` runs `typecheck` and `test:unit` before every harness
    run (line 132), so CI runs the new tests in every job that uses the harness. CI runs the proof
    (`npm run test:flags`, ci.yml line 177) and `npm run check:report` (line 257).

## Proposed design

**CDS-C1.** Move the end-of-run decision out of `prove-flags.ts` into a pure function in
`src/flags/verdict.ts`, beside `verdictOf`, so a unit test can call it. Today the decision is
two lines at the end of a script that reads a fixed registry path, so it cannot be tested without
running the whole proof.

  - `proofProblems({ implemented, named, judged, notCaught, stoppedBecause })` returns a list of
    messages; the proof exits 1 when the list is not empty and prints each message, as now.
      - `implemented`: the implemented flags the run should judge (all of them, or those among the
        named flags).
      - `judged`: the flags the run judged.
  - **New rules:**
      - No flag named and none implemented: "the registry has no implemented flag: nothing was
        proved".
      - Flags named and none of them implemented: "none of the named flags is implemented:
        nothing was proved" (D3).
      - Fewer flags judged than should be: "N of M implemented flags were judged". Today only an
        early stop can cause this, and it is already reported; the rule keeps the count honest if
        the loop changes.
  - **Unchanged rules:** a flag that is not caught, and an early stop, still fail with today's
    messages. The summary line and the proof table are unchanged.

**CDS-C2.** Add one rule inside `reportProblems`, where the comparison already lives and is
tested: a profile whose feature files give no scenarios is a problem,
"<profile>: the feature files give no scenarios, so the report proves nothing". An empty report
with expected scenarios is already caught, so nothing else changes. `check-report.ts` needs no
change.

  - **Alternative considered:** a subprocess test that runs `prove-flags.ts` against a temporary
    registry. Rejected: the registry path is fixed, and a subprocess test is slower and harder to
    read than a pure function, which is how the project already tests `verdictOf`.
  - **Risk:** a rule that fires on the real data would break CI. Mitigation: the real registry has
    30 implemented flags and both profiles have scenarios, and hosted CI runs both gates on
    the real data before merge.

**Tests.** In `src/flags/verdict.test.ts`, a new `describe` for `proofProblems`:

  - an empty registry;
  - every flag pending;
  - named flags that are all pending;
  - a full run with every flag caught (no problem);
  - a flag not caught;
  - an early stop;
  - fewer judged than implemented.

In `src/report/checks.test.ts`:

  - both profiles empty on both sides;
  - one profile empty on both sides while the other is complete;
  - one profile expecting nothing but holding a recorded scenario, which still names that scenario.

**Records.** Bump the `// version:` header of each changed source file, and:

  - backlog v88: both candidates marked done under a scoped exception;
  - a CHANGELOG entry;
  - an implementation log and a walkthrough in the project's own formats;
  - this plan's Outcome.

The board and the closure stay as they are, because the candidates sit outside the phase tables
(`npm run check:kanban` must still pass).

## Steps

1. Record the owner's decision on D1 to D5 in this plan and the index, and commit them before any
   code change.
2. On a branch cut from the plan branch, write the new tests first. Run `npm run test:unit` and
   record the failures against today's code (the must-fail control).
3. Add `proofProblems` to `verdict.ts` and call it from `prove-flags.ts`. Add the empty-profile
   rule to `checks.ts`. Bump the version headers.
4. Run `npm run typecheck` and `npm run test:unit` in the harness, then `npm run check:kanban` at
   the root.
5. Update the records listed above, open the pull request, and check hosted CI.

## Verification

  - **Must-fail control.** Before the fix, every new empty-input test fails and the existing
    97 pass. After the fix, all pass. The counts go in the implementation log.
  - **Local:**
      - `npm run typecheck` and `npm run test:unit` in `test-harnesses/harness-serenity`.
      - The two empty-registry probes run again: each must now exit 1 and name its cause.
      - `npm run check:kanban` at the root.
      - The proof and the report check need the live service and Java, so they run in hosted CI,
        not locally.
  - **Hosted CI on the pull request:**
      - every job passes;
      - the bug-flag proof prints "30 of 30 implemented flags caught for the stated reason";
      - `check:report` passes;
      - the unit-test count in the run logs is 97 plus the new tests.

## Delivery and rollback

  - **Pull requests:**
      - **Plan:** `docs/cds-c1-c2-plan`, this plan and its index row.
      - **Implementation:** `fix/cds-c1-c2-empty-input-gates`, cut from the plan branch, in one PR
        (D4).
  - **Merge:** the owner decides each merge, the plan PR first.
  - **Rollback:** revert the implementation merge commit. Nothing else depends on the new
    function, and no data or published output changes.

## Decisions put to the owner

  - **D1. Authority for work in a closed project.**
      - (a) Record a scoped exception for CDS-C1 and CDS-C2 only; the project stays closed.
      - (b) Reopen the project.
      - Recommended (a): this is a small tooling fix with no change to a phase result, as was
        done for TradeBlotter TB-CAND-01 and TB-CAND-02.
  - **D2. Where the CDS-C1 rule lives.**
      - (a) A pure `proofProblems` function in `verdict.ts`, unit-tested.
      - (b) A subprocess test of `prove-flags.ts` with a temporary registry.
      - Recommended (a): it matches how `verdictOf` is tested and runs in milliseconds.
  - **D3. Named flags that are all pending.**
      - (a) Fail: nothing was proved.
      - (b) Pass with a note.
      - Recommended (a): any run that proves nothing should not be green. CI always runs the full
        registry, so only a local run can name flags.
  - **D4. Pull requests.**
      - (a) One implementation PR for both items.
      - (b) One per item.
      - Recommended (a): about 30 lines of code, both in the harness, with one CI run to check.
  - **D5. Decision register.**
      - (a) Record the exception in this plan and the backlog only.
      - (b) Also add DR-069.
      - Recommended (a): the register records project decisions and phase gates, and this changes
        neither. The plan and backlog record the exception.

## Owner authorisation

The project owner approved version 1 in full on 2026-12-14:

> Approve as recommended

  - **D1 (a):** a scoped exception for CDS-C1 and CDS-C2 only. The project stays closed.
  - **D2 (a):** a pure `proofProblems` function in `verdict.ts`, unit-tested.
  - **D3 (a):** named flags that are all pending fail.
  - **D4 (a):** one implementation PR.
  - **D5 (a):** the exception is recorded in this plan and the backlog only.
  - **Merge authority:** not given here; each merge needs the owner's own decision.

## Outcome

Delivered on 2026-12-14 as designed, with no change of scope. Both merges were made on the
owner's instruction "Merge both once green".

| Pull request | Content | Merged (UTC) | Merge commit |
|---|---|---|---|
| #152 | This plan, the approval and index v37 | 2026-12-14 20:34 | `67f2087` |
| #153 | CDS-C1 and CDS-C2, the tests and the records | 2026-12-14 20:34 | `1ca9de9` |

  - **Must-fail:** with the new tests and the old logic moved unchanged, 107 tests gave 101 pass
    and 6 fail (the new empty-input cases). After the fix, 107 of 107 pass.
  - **Probes after the fix:** an empty registry, an all-pending registry and a named pending flag
    each exit 1 and name the cause.
  - **Hosted CI on #153 (run 49382903801):** every job passed.
      - The bug-flag proof printed "30 of 30 implemented flags caught for the stated reason; 0
        pending".
      - `check-report` printed "33 @api scenarios (60 executions) and 44 @ui (59) are those of the
        feature files, all successful, no key or token".
      - The harness unit tests ran 107 and passed 107.
  - **Main CI at `1ca9de9`:** CI run 49386471860 and Visual run 49386471754 passed every job, including Deploy (GitHub Pages): the proof printed "30 of 30 implemented flags caught for the stated reason; 0 pending", and `check-report` printed the same 33 @api (60) and 44 @ui (59).
  - **Difference from the design:** the early-stop message now counts against the implemented
    flags to judge, not every flag in the registry. Its wording is unchanged; with 30 of 30
    implemented, the numbers are the same.
  - **Merge conflict:** while CI ran, #148 merged and also bumped the plan index. The conflict
    was resolved on the plan branch (index v37), and both PRs passed CI again before merging.
  - **Remaining:** CDS-C3 and CDS-C4 stay candidates, not authorised. The project stays closed.
  - **Evidence:** the
    [implementation log](../implementation-logs/2026-12-14_cds-c1-c2-empty-input-gates.md) and the
    [walkthrough](../walkthroughs/2026-12-14_cds-c1-c2-empty-input-gates.md).
