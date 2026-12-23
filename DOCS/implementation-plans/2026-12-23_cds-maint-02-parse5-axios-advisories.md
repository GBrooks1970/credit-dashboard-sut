---
version: 1
created: 2026-12-23T17:51Z
updated: 2026-12-23T21:50Z
project: credit-dashboard-sut
type: implementation-plan
item: CDS-MAINT-02
status: implemented
approved: "2026-12-23"
approved-by: Gary Brooks
merge-authority: owner
delivered: "2026-12-23"
pull-request: https://github.com/GBrooks1970/credit-dashboard-sut/pull/159
merge-commit: 7655a0298b50e1e0161a075a22d6d362d2925868
language: en-GB
---

# CDS-MAINT-02: clear the parse5 and axios advisories that fail the dependency audit

**Goal.** Return the `Dependency audit` workflow to green with real fixes, so that maintenance pull requests on this closed project show a truthful result.

  - **In scope.** `parse5` in `demo-apps/demoapp001-react-ui`, `axios` in `test-harnesses/harness-serenity`, and the matching records.
  - **Out of scope.** The service, the UI source, scenarios, visual baselines, Serenity/JS and Playwright versions, the audit policy and its `DR-051` exceptions, and the moderate `semver` finding.
  - **Acceptance.** The audit exits 0 with no new exception, and every existing check still passes.

## Evidence gathered before planning

Inspected on 2026-12-23 at `origin/main` `b6fcdec`, in a separate worktree. Trials used scratch copies outside the repository.

### Audit re-run

Unchanged from failing run [51395211892](https://github.com/GBrooks1970/credit-dashboard-sut/actions/runs/51395211892). Four breaches come from two advisories: `@serenity-js/rest` and `@serenity-js/serenity-bdd` are listed only because they depend on `axios`. Production findings are 0 in all five Node packages, and .NET reports 0.

| | parse5 | axios |
|---|---|---|
| Advisory | [GHSA-wp8c-jm64-5g84](https://github.com/advisories/GHSA-wp8c-jm64-5g84), CVE-2026-133245 | [GHSA-6746-99mh-37fc](https://github.com/advisories/GHSA-6746-99mh-37fc), CVE-2026-139876 |
| Severity | High, CVSS 7.5 (availability only) | High, no CVSS score published |
| Installed | `8.0.1`, through `jsdom` `30.1.2` | `1.20.0`, pinned exactly by Serenity/JS `3.49.0` |
| Affected | `7.0.0` up to, not including, `8.1.1` | `1.7.6` up to, not including, `1.21.0` |
| First fixed | `8.1.1` | `1.21.0` |
| Reviewed by GitHub | 2026-12-21T19:30Z | 2026-12-22T18:38Z |

The last green audit (run 50676630926) was on 2026-12-20, before both reviews. No repository change caused the failure.

### parse5: the defect is present, but no untrusted input reaches it

  - **Defect.** Two consecutive low surrogates in the input make the parser throw. A probe confirmed it: `8.0.1` threw `RangeError`, `8.1.1` parsed the same input.
  - **Exposure.** `jsdom` is only the Vitest environment (`vite.config.ts`). A search of the UI package found no `innerHTML`, `DOMParser` or `dangerouslySetInnerHTML`. The parser therefore sees only markup that the tests and their tools supply.
  - **Worst case.** A component test fails. The built UI does not include `parse5`.

### axios: not reachable

The advisory needs all of these conditions together: another flaw has already polluted `Object.prototype.unsubscribe`, the request uses the `fetch` adapter, and it passes a real `AbortSignal`.

  - **The harness does not use axios for tests.** Its `CallAnApi` ability uses the built-in `fetch` (`DR-057`).
  - **One command does use it.** `serenity-bdd update`, called by `scripts/report.mjs`, downloads a pinned report tool from Maven Central.
  - **That use does not meet the conditions.** Neither Serenity package sets an adapter or passes a signal, so axios uses its default Node HTTP adapter.

### Why a Serenity/JS update is not the smallest fix

  - `3.49.1` still pins `axios` `1.20.0`. The first release with a fixed version is `3.49.2`, which pins `1.22.0`.
  - `@serenity-js/playwright` `3.49.2` requires `playwright-core` `~1.65.1`. The harness pins Playwright `1.64.0`, and `DR-062` moves the two together.
  - In a trial, updating Serenity alone changed 16 lockfile entries and installed two versions of `playwright-core` side by side.
  - Moving Playwright too would change the Chromium build, so the 34 visual baselines would need checking and perhaps regenerating.

### Trial of the proposed fix

| Check | Result |
|---|---|
| UI lockfile | Two entries change: `parse5` `8.0.1` to `8.1.1`, `entities` `8.1.0` to `9.0.0` |
| UI audit, type check, component tests | 0 vulnerabilities, clean, 216 of 216 passed |
| Harness lockfile | One entry changes: `axios` `1.20.0` to `1.21.0` |
| Harness audit at the policy threshold | Exit 0. The 10 known moderate `semver` entries remain |
| Harness unit tests | 119 of 119 passed |
| Report tool download through axios `1.21.0` | Completed, checksum verified |

The scenarios, bug-flag proof, visual check and full report were not run in the trial. They are part of verification.

## Proposed design

  - **parse5: refresh the lockfile only.** `jsdom` accepts `^8.0.1`, so `8.1.1` is already allowed. `package.json` does not change.
  - **axios: add an npm override in the harness.** Add `"overrides": { "axios": "1.21.0" }` to `test-harnesses/harness-serenity/package.json` and refresh its lockfile.
  - **Remove the override later.** It should go when the harness next moves to Serenity/JS `3.49.2` or later. Left in place, it would hold axios below the version Serenity expects. A new decision, `DR-069`, records this condition.

| Alternative for axios | Reason not chosen |
|---|---|
| Update Serenity/JS and Playwright together | A real fix, but it reopens the visual baselines on a closed project |
| Update only `@serenity-js/serenity-bdd` | It pins its own core version, so the reporter and the harness would run on different cores |
| Override to `1.22.0` | Matches later Serenity releases, but is a larger change than needed and was not tried |
| Add a policy exception | A fix exists |

**Main risk.** Serenity/JS `3.49.0` was released against axios `1.20.0`. The override affects only the download command, which the trial exercised and the CI `report` job repeats.

## Steps

1. After approval, record the decision here and in the index, then commit both on `maint/parse5-axios-advisories` before any other change.
2. In `demo-apps/demoapp001-react-ui`, run `npm update parse5 --package-lock-only --ignore-scripts`.
3. In `test-harnesses/harness-serenity`, add the override and run `npm install --package-lock-only --ignore-scripts`.
4. Confirm that the lockfiles contain only the three version changes above.
5. Run the verification below.
6. Record the result: `DR-069`, the README's decision range, the pins in `DOCS/.design/harness-design.md`, the backlog, the changelog and an implementation log. The README's audit figures become correct again and need no change.
7. Push and open one pull request.

Pause for a new decision if any other version changes, a visual baseline differs, or the audit reports a new finding.

## Verification

  - **Local.** `npm ci && npm run verify`, `npm run check:ui`, `npm run check:ui-scenarios`, then `node tools/check-dependency-audit.mjs --out .results/audit`.
  - **Negative control.** Run the audit with each old lockfile restored in turn: it must exit 1 and name that advisory. Restore the new lockfiles: it must exit 0.
  - **Hosted.** All `CI` jobs pass, including 30 of 30 bug flags and the Serenity report. `Dependency audit` passes. `Visual` passes with no baseline change.

## Delivery and rollback

One pull request, merged only on the owner's separate decision. After the merge, check `CI` on the merged commit and the published site, then run `Dependency audit` on `main` by manual dispatch, since it does not run on pushes.

**Pull request #158.** The two can merge in either order. Both add to `CHANGELOG.md`, so the second needs a small reconciliation. #158 turns green on the audit once it includes this fix.

**Rollback.** Revert the merge commit. The old versions return, and with them the audit failure.

## Decisions put to the owner

  - **D1. Reopen the closed project for this one maintenance item?**
      - (a) Yes, as `CDS-MAINT-02` with the scope above. **Recommended.**
      - (b) No. The weekly audit then keeps failing.
  - **D2. How should axios be fixed?**
      - (a) Override axios to `1.21.0` in the harness. **Recommended**, as the smallest tested change.
      - (b) Update Serenity/JS and Playwright together, with a visual baseline review. This needs a revised plan.

## Owner authorisation

The project owner approved version 1 on 2026-12-23, replying "Approve both" to this plan and its sibling in the other repository, with the recommended options: D1 (a) and D2 (a). The approval covers the scope above, the push and one pull request. The merge needs a separate owner decision.

The owner authorised that merge separately on 2026-12-23, replying "Merge PR 159".

## Outcome

**2026-12-23, implemented, merged and verified on `main`.** Only the three planned versions changed. All local checks passed, and both negative controls failed as intended. Details are in the [implementation log](../implementation-logs/2026-12-23_cds-maint-02-parse5-axios-advisories.md).

  - **Difference from the plan.** Pull request #158 merged before this work was pushed, so the branch was rebased onto `4b8c698`. Nothing needed reconciling.
  - **Hosted review.** All seven applicable checks passed on `d508fcf`, including the bug-flag proof, the visual check and the Serenity report ([`CI`](https://github.com/GBrooks1970/credit-dashboard-sut/actions/runs/51404247536), [`Visual`](https://github.com/GBrooks1970/credit-dashboard-sut/actions/runs/51404246814), [`Dependency audit`](https://github.com/GBrooks1970/credit-dashboard-sut/actions/runs/51404247266)).
  - **Merge.** [#159](https://github.com/GBrooks1970/credit-dashboard-sut/pull/159) merged at 2026-12-23T21:31:28Z as `7655a02`. The merged tree is identical to the reviewed head.
  - **Main verification.** On `7655a02`, [`CI`](https://github.com/GBrooks1970/credit-dashboard-sut/actions/runs/51442855069) passed, with 30 of 30 bug flags caught and the site deployed. [`Visual`](https://github.com/GBrooks1970/credit-dashboard-sut/actions/runs/51442855005) passed with no baseline change. The manual [`Dependency audit`](https://github.com/GBrooks1970/credit-dashboard-sut/actions/runs/51442871366) reported 0 policy breaches.
  - **Published site.** `/` and `/report/` returned HTTP 200. Both files were last modified at 21:38 UTC, after the merge, and the report was generated at 21:37.
  - **Remaining condition.** The axios override stays until the harness moves to Serenity/JS `3.49.2` or later (`DR-069`).
