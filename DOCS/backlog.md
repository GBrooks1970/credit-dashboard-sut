---
version: 93
created: 2026-10-14T15:28Z
updated: 2026-12-23T21:50Z
project: credit-dashboard-sut
type: backlog
language: en-GB
---

# Credit Dashboard SUT: Backlog

**Project closed (2026-10-23).** Every item above is Done (48 of 48, the board agrees). The independent review of the Phase 5 additions (CDS-48), its two rounds of fixes and the confirmation pass are merged (DR-068); the final commit is the one the published site and its report are stamped with. The narrating terminal handover is v22 (FINAL), in `session-notes/` at the portfolio root. **Deferred, with reasons (nothing is open):** the stretch profile pages and the container image (not part of the exit gate, DR-067 D2; each would be a new project phase); the review items A-22, R2-B-13, R2-B-17 and R2-B-19 (recorded as deferred at the Phase 5 gate, DR-067); the process-group kill of timed-out flag-proof catchers (a hung catcher can leave its children running; found by CDS-48, not needed for the evidence); the semantic-rule misses (UI specification section 9, DR-068: they are limits of the rules, and the real pages pass); and the owner's repository settings (protect `main`, Actions may open pull requests, Dependabot alerts), which are not code.

**Version:** 93 (2026-12-23: `CDS-MAINT-02` merged in [PR #159](https://github.com/GBrooks1970/credit-dashboard-sut/pull/159) at `7655a02` and verified on `main`; the project stays closed and the board is unchanged at 48 of 48 Done). Version 92 added `CDS-MAINT-02`. Version 91 (the project is closed, 2026-10-23: terminal handover v22 FINAL; re-closed 2026-12-21 in paired handover v23 after `CDS-MAINT-01` merged in [PR #156](https://github.com/GBrooks1970/credit-dashboard-sut/pull/156) at `3f4b974`). Version 91 records post-merge `main` verification (`CI` run `50840782380`, `Visual` run `50840782485`, live Pages `/` and `/report/` HTTP `200`, board unchanged at 48 of 48 Done). Version 90 recorded owner-approved narrow post-closure maintenance `CDS-MAINT-01` (`R-01`, `D6`, `CDS-C3`, `CDS-C4`, `R-03`, `R-04`, `R-08`; [plan](implementation-plans/2026-12-15_cds-maint-01-narrow-maintenance.md), Decision D1 option (a)). Version 89 adds the merge of CDS-C1 and CDS-C2 (#153, `1ca9de9`). Version 88 records CDS-C1 and CDS-C2 as done on 2026-12-14 under a scoped exception ([plan](implementation-plans/2026-12-14_cds-c1-c2-empty-input-gates.md), D1); the project stays closed and the board is unchanged. Version 87 added CDS-C3 and CDS-C4. Version 86 lists two unauthorised candidates after closure; the project stays closed and the board is unchanged.
**Last Updated:** 2026-12-23
**Based on:** the Phase 0 pack in this folder and the first session handover (`session-notes/credit-dashboard-sut_session-notes_v1_*`)

This backlog is the source of truth for status. It moved here from the portfolio's Phase 0 pack when this repository was seeded (CDS-09, 5 October 2026); paths below that name Phase 0 files refer to that pack.

**Status vocabulary.** Summary tables: `Done <date>`, `Parked`, `Open` (Ready or Backlog is derived on the board, see below; CDS-17). The item notes below keep the wording of their time (`COMPLETE`, `READY TO START`, `BLOCKED`).

## Summary

**How the board reads this.** Each phase has a table in the portfolio `auth-table` shape, read by the shared generator (`npm run kanban`; drift-checked by `npm run check:kanban` inside `npm run verify`) into `credit-dashboard-sut_implementation-kanban_v1.html`. This backlog authors **Done** (with its date) and **Parked**; every other item reads **Open**, and the board derives Ready (every blocker Done) or Backlog from the 'Blocked by' column. Type is one of Decision, Specification, Behaviour, Tooling, Process, Service, Harness; Tier (HIGH, MEDIUM, LOW) is set for open items, phase-gate work being HIGH; Priority is not used.

### Phase 0 — Specify

| ID | Ticket | Type | Priority | Tier | Blocked by | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `CDS-01` | Owner review of API spec, UI spec, profile spec, README and decision register | Decision | — | — | — | Done 2026-10-05 |
| `CDS-02` | Decide DR-005 (credit-balance display) | Decision | — | — | — | Done 2026-10-04 |
| `CDS-03` | Accept or amend DR-002 (API framework) and DR-003 (UI framework) | Decision | — | — | — | Done 2026-10-04 |
| `CDS-11` | Fold the My Profile API needs into `openapi.yaml` and the API spec; add the profile route to the UI spec page catalogue | Specification | — | — | — | Done 2026-10-04 |
| `CDS-12` | Decide whether to survey the source profile sub-pages (structure only) or keep the proposed designs | Decision | — | — | — | Done 2026-10-04 |

### Phase 1 — Contract

| ID | Ticket | Type | Priority | Tier | Blocked by | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `CDS-04` | Lint `openapi.yaml` with Redocly or Spectral and fix findings | Tooling | — | — | — | Done 2026-10-04 |
| `CDS-05` | Add an example for every response in `openapi.yaml` (API spec principle 1) | Specification | — | — | — | Done 2026-10-04 |
| `CDS-09` | Freeze Phase 0 and lift into `credit-dashboard-sut/` at the portfolio root as its own repo, per the README 'Phase 1 target layout' | Process | — | — | — | Done 2026-10-05 |
| `CDS-10` | Onboard to the portfolio: `portfolio-prompts/registry.yml` row, portfolio README row, worklist | Process | — | — | — | Done 2026-10-05 |
| `CDS-14` | Prism mock serves every operation from the contract examples (Phase 1 exit gate) | Tooling | — | — | — | Done 2026-10-06 |
| `CDS-15` | Generate the typed TypeScript client into `packages/api-client` from the contract | Tooling | — | — | — | Done 2026-10-06 |
| `CDS-16` | Pin the remaining versions as each project is created: .NET SDK (`global.json`), React, Vite (DR-009) | Decision | — | — | — | Done 2026-10-06 |
| `CDS-17` | Convert this backlog's summary table to the portfolio `auth-table` dialect so the shared Kanban generator can build a board | Tooling | — | — | — | Done 2026-10-07 |

### Phase 2 — Behaviour

| ID | Ticket | Type | Priority | Tier | Blocked by | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `CDS-06` | Scenarios for uncovered business rules: BR-01, BR-06, BR-07, BR-09, BR-11, BR-12, BR-13 | Behaviour | — | — | — | Done 2026-10-04 |
| `CDS-07` | Step glossary and three-amigos review of all feature files | Behaviour | — | — | — | Done 2026-10-05 |
| `CDS-08` | Persona fixtures (7) written and validated against the contract schemas | Behaviour | — | — | — | Done 2026-10-04 |
| `CDS-13` | Arrange data no persona holds: test-control overrides (DR-020) | Specification | — | — | — | Done 2026-10-04 |
| `CDS-18` | Independent re-review of the feature files and step glossary against contract v9, then owner sign-off; records the Phase 2 gate (DR-046) | Behaviour | — | — | `CDS-17` | Done 2026-10-07 |
| `CDS-24` | Address the CDS-18 review Notes (boundary rows, contract 404s, clock time of day, hook casing and email sub-page hooks, money precision, stale text, current accounts in `{accountType}`, rule tags, bug-flag catches for Phase 5) | Specification | — | LOW | `CDS-18` | Done 2026-10-12 |

### Phase 3 — API

| ID | Ticket | Type | Priority | Tier | Blocked by | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `CDS-19` | Phase 3 plan and service scaffold: ASP.NET Core minimal API (DR-017), `global.json` (DR-044), C# types generated from the contract | Service | — | — | `CDS-17`, `CDS-18` | Done 2026-10-07 |
| `CDS-20` | Business-rules library with NUnit tests tagged by BR ID (DR-017) | Service | — | MEDIUM | `CDS-19` | Done 2026-10-08 |
| `CDS-21` | Test-control endpoints as API specification section 6.5 specifies: reset, persona binding with overrides (DR-020), clock, bug flags | Service | — | MEDIUM | `CDS-19` | Done 2026-10-08 |
| `CDS-22` | Serenity/JS harness: `CallAnApi` and `ControlTheTestEnvironment` abilities; `@api` and `@security` scenarios green with every response validated against the contract (DR-006, DR-042) | Harness | — | HIGH | `CDS-20`, `CDS-21`, `CDS-25` | Done 2026-10-10 |
| `CDS-23` | Schemathesis pinned and run clean against the service (Phase 3 gate) | Service | — | HIGH | `CDS-19` | Done 2026-10-08 |
| `CDS-25` | Serve the contract operations from the fixture store: store and clock, session, report, accounts, profile, supporting; each removed from the coverage test's pending list as it is served | Service | — | HIGH | `CDS-19`, `CDS-20`, `CDS-21`, `CDS-27` | Done 2026-10-08 |
| `CDS-27` | Profile rules library: PR-01, PR-02, PR-04, PR-06, PR-07 and PR-09 to PR-11 as the API enforces them (API specification 6.6), with case tables first and NUnit tests tagged by PR ID | Service | — | MEDIUM | `CDS-20` | Done 2026-10-08 |
| `CDS-26` | Risk: the development-dependency audit reports 15 vulnerabilities (9 high, 6 moderate), all through Prism 5.16.0; owner to accept, wait for a fixed Prism release, or apply npm overrides | Tooling | — | MEDIUM | — | Done 2026-10-07 |
| `CDS-28` | Contract v16: model `DetailUpdate` per field (decision brief 10 D3); the details-edit 500 probe must then be caught | Specification | — | MEDIUM | `CDS-22` | Done 2026-10-10 |
| `CDS-30` | Publish the Kanban board on GitHub Pages (workflow as `auth-separation`; the board only) | Tooling | — | LOW | — | Done 2026-10-11 |

### Phase 4 — UI

| ID | Ticket | Type | Priority | Tier | Blocked by | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `CDS-29` | Phase 4 plan: the React UI against the live service; a spike, slices and the harness `@ui` profile (decision briefs 10 D2 and 11) | UI | — | HIGH | `CDS-28`, `CDS-24` | Done 2026-10-12 |
| `CDS-31` | U1 foundation: the UI package, app shell, the service serves the UI, the harness `ui` profile, login green (3 scenarios), the `ui` CI job | UI | — | HIGH | `CDS-29` | Done 2026-10-13 |
| `CDS-32` | U2 report overview (5 scenarios) | UI | — | HIGH | `CDS-31` | Done 2026-10-13 |
| `CDS-33` | U3 report pages: payment history, report changes, searches, personal details, debt (14 scenarios) | UI | — | HIGH | `CDS-32` | Done 2026-10-13 |
| `CDS-34` | U4 accounts: lists, closed, detail, edit form, open-redirect guard (9 scenarios) | UI | — | HIGH | `CDS-33` | Done 2026-10-13 |
| `CDS-35` | U5 profile: profile, email and mobile sub-pages (10 scenarios) | UI | — | HIGH | `CDS-34` | Done 2026-10-13 |
| `CDS-36` | U6 exit: axe-core on every page, layouts, the full `@ui` run against the live service, the Phase 4 gate | UI | — | HIGH | `CDS-35` | Done 2026-10-13 |

### Phase 5 — Defects and evidence

| ID | Ticket | Type | Priority | Tier | Blocked by | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `CDS-37` | Phase 5 plan: bug flags and the scenarios that catch each, visual regression, the published Serenity report, the three bug-flag catches from the CDS-18 notes (a plan first, stop point at each flag group) | UI | — | HIGH | `CDS-36` | Done 2026-10-20 |
| `CDS-38` | Independent review of the Phase 4 UI and the Serenity/JS harness by a fresh-context agent, findings handled as CDS-24 was (decision brief 12 D1 option 2; runs after CDS-40, brief 13 D6) | UI | — | MEDIUM | `CDS-36`, `CDS-40` | Done 2026-10-18 |
| `CDS-39` | P1 the flag mechanism and the proof runner: `Flags` in the service, the test build of the UI reads the flags, the debug panel, `bug-flags.json`, `check:bug-flags` | Tooling | — | HIGH | `CDS-37` | Done 2026-10-14 |
| `CDS-40` | P2 the seven API flags implemented and proved | Service | — | HIGH | `CDS-39` | Done 2026-10-14 |
| `CDS-41` | P3 the eleven UI display and semantics flags, with exit-check catchers for six | UI | — | HIGH | `CDS-40`, `CDS-38` | Done 2026-10-18 |
| `CDS-42` | P4 the twelve UI behaviour flags, with component-test catchers for three | UI | — | HIGH | `CDS-41` | Done 2026-10-18 |
| `CDS-43` | P5 visual regression: 32 screenshots, Linux CI baselines | Tooling | — | MEDIUM | `CDS-42` | Done 2026-10-19 |
| `CDS-44` | P6 the published Serenity report on Pages beside the board; DR-060 amended | Tooling | — | MEDIUM | `CDS-43` | Done 2026-10-20 |
| `CDS-45` | P7 Phase 5 exit: 30 of 30 flags caught for the stated reason in CI, the report linked, the gate brief | UI | — | HIGH | `CDS-44` | Done 2026-10-20 |
| `CDS-46` | The flag proof's reset call crashed on a dropped connection (main CI red twice, 2026-10-19); retry on a new connection, a named stop, service logs kept on failure | Tooling | — | HIGH | — | Done 2026-10-20 |
| `CDS-48` | Independent review of the Phase 5 additions (P3 to P6: the UI flags, the visual check, the report and site jobs) by a fresh-context agent, findings handled as CDS-38 was (decision brief 14 D1 option 2); the project is closed after it (D2) | Tooling | — | HIGH | `CDS-45` | Done 2026-10-23 |
| `CDS-47` | The Serenity JSON is overwritten by any other Cucumber run (the flag proof, a named-feature run): only a whole `api` or `ui` run should write it (found by the Phase 5 gate's full run; decision brief 14 D4) | Tooling | — | MEDIUM | — | Done 2026-10-21 |

## Post-closure maintenance and candidates (outside Phase 0–5 board)

Raised on 2026-12-12 by the portfolio verdict-script survey (P-15), [section 2.1](https://github.com/GBrooks1970/test-automation-portfolio/blob/main/portfolio-docs/PORTFOLIO_VERDICT_SCRIPT_NEGATIVE_CONTROLS_SURVEY_2026-12-12.md#21-gates-found-to-pass-on-empty-or-missing-input), read at main `8e1f44d`. CDS-C3 and CDS-C4 were added on 2026-12-13 by batch 2. On 2026-12-14 the owner approved CDS-C1 and CDS-C2 as a scoped exception (merged in #153, `1ca9de9`). On 2026-12-16 the owner approved narrow maintenance plan `CDS-MAINT-01` v1 (Decisions D1 to D4 as recommended under `XPS-01`), delivering `R-01`, `D6`, `CDS-C3`, `CDS-C4`, `R-03`, `R-04`, and `R-08` while keeping all post-closure items outside the Phase 0–5 tables so the published Kanban board stays at 48 of 48 Done.

| ID | Ticket | Type | Tier | Status |
| --- | --- | --- | --- | --- |
| `CDS-C1` | The bug-flag proof passes with an empty registry or none implemented | Tooling | MEDIUM | Done 2026-12-14 (scoped exception; #153, `1ca9de9`) |
| `CDS-C2` | `check-report` passes when the manifest and the report are both empty | Tooling | LOW | Done 2026-12-14 (scoped exception; #153, `1ca9de9`) |
| `CDS-C3` | The run, report and UI-exit gates are untested with missing or empty input | Tooling | MEDIUM | Done 2026-12-21 (`CDS-MAINT-01`; #156, `3f4b974`) |
| `CDS-C4` | Eight consistency and contract checks have no bad-input test | Tooling | LOW | Done 2026-12-21 (`CDS-MAINT-01`; #156, `3f4b974`) |
| `CDS-MAINT-01` | Narrow post-closure maintenance: `R-01` (`react-router` 8.5.4, `vite` 8.3.7, lockfile refresh), `D6` weekly dependency-audit workflow, `CDS-C3`/`CDS-C4`, `R-03` override dates & `AsJson` numbers, `R-04` Schemathesis `$ref`/`problem+json`, `R-08` docs reconciliation | Maintenance | HIGH | Done 2026-12-21 (#156, `3f4b974`; `CI` `50840782380`, `Visual` `50840782485`; [plan](implementation-plans/2026-12-15_cds-maint-01-narrow-maintenance.md)) |
| `CDS-MAINT-02` | Clear the `parse5` and `axios` advisories that fail the dependency audit | Maintenance | LOW | Done 2026-12-23 (#159, `7655a02`; `CI` `51442855069`, `Visual` `51442855005`, `Dependency audit` `51442871366`; [plan](implementation-plans/2026-12-23_cds-maint-02-parse5-axios-advisories.md), [log](implementation-logs/2026-12-23_cds-maint-02-parse5-axios-advisories.md)) |

- **CDS-C1.** Done 2026-12-14: `proofProblems` in `src/flags/verdict.ts` fails a run that judged no implemented flag ([log](implementation-logs/2026-12-14_cds-c1-c2-empty-input-gates.md)). As found: `test-harnesses/harness-serenity/src/flags/prove-flags.ts` judges every flag that `fixtures/bug-flags.json` marks implemented and sets the exit code from the flags it judged. With no flags, or none marked implemented, it prints `0 of 0` caught and exits 0. Phase 5's exit (30 of 30 caught, CDS-45) is the project's main evidence, so an emptied or mis-filtered registry would leave that proof green. Suggested: fail when fewer flags are judged than the registry's implemented count, and when that count is zero without a named filter; add a test that feeds an empty registry and expects failure.
- **CDS-C2.** Done 2026-12-14: `reportProblems` reports a profile whose features give no scenarios. As found: `test-harnesses/harness-serenity/scripts/check-report.ts` builds its expected scenarios from the feature files each profile's paths match, and reads the recorded results from `reports/serenity/<profile>`, returning nothing when that folder is missing. If the paths match no feature files and no results were recorded, expected and recorded are both empty and it reports no problems. Suggested: fail when a profile expects zero scenarios, with a test that passes empty inputs and expects failure.
- **CDS-C3.** Done 2026-12-20 under `CDS-MAINT-01` ([log](implementation-logs/2026-12-16_cds-maint-01-narrow-maintenance.md)): extracted pure guard helpers (`scripts/run-guards.mjs`, `scripts/report-gather.mjs`, `src/exit/guards.ts`), closed the empty profile-folder blind spot in `scripts/report.mjs`, validated missing feature paths before builds in `scripts/run.mjs`, and added 12 negative-control tests across `run-guards.test.ts`, `gather.test.ts`, and `guards.test.ts` (harness unit tests `107 -> 119`).
- **CDS-C4.** Done 2026-12-20 under `CDS-MAINT-01` ([log](implementation-logs/2026-12-16_cds-maint-01-narrow-maintenance.md)): added missing/bad-input negative-control tests across all eight consistency and contract checks (`fixtures/schema-check.test.mjs`, expanded `src/exit/semantic-rules.test.ts` `12 -> 17` browser tests, `tools/test_python_tools.py` for `check-gherkin.py`, `tools/tools-negative.test.mjs` for `mock-smoke`, `client-smoke`, `generate-service-contract --check`, and the hardened `visual-baselines.yml` PNG guard preserving `CDS-48 B-11`, plus `packages/api-client/scripts/generate.test.mjs`), wired into `tools/verify.mjs` and package `check` scripts.
- **CDS-MAINT-01.** Owner-approved on 2026-12-16 (`XPS-01`, D1–D4 as recommended). Merged on 2026-12-21 in [PR #156](https://github.com/GBrooks1970/credit-dashboard-sut/pull/156) (`3f4b974`); exact-merge `main` `CI` run [`50840782380`](https://github.com/GBrooks1970/credit-dashboard-sut/actions/runs/50840782380) (all 6 jobs incl. `Bug-flag proof` `30/30` and Pages deploy) and `Visual` run [`50840782485`](https://github.com/GBrooks1970/credit-dashboard-sut/actions/runs/50840782485) passed, and live Pages `/` and `/report/` return HTTP `200`: cleared `R-01` (`react-router` `8.4.0 -> 8.5.4`, `vite` `8.3.4 -> 8.3.7` for `GHSA-p4f5-76q4-ffq7`, and fixable lockfiles across 4 Node packages), added `D6` weekly `.github/workflows/dependency-audit.yml` + `.github/dependency-audit-policy.json` + fail-closed `tools/check-dependency-audit.mjs`, closed `R-03` (`OverridesValidator.cs` changes/searches dates + `ContractModel.AsJson` finite-number guard), closed `R-04` (`tools/schemathesis_hooks.py` `$ref` + `application/problem+json`), delivered `CDS-C3` and `CDS-C4`, and reconciled `R-08` documentation drift ([walkthrough](walkthroughs/2026-12-16_cds-maint-01-narrow-maintenance.md)). Project returned to closed.

## Items

### CDS-01: Owner review

**COMPLETE (2026-10-05, decision brief 5).** DR-001, DR-004 and DR-006 to DR-010 accepted; no decision remains Proposed. Open questions closed: one aggregate overview call (DR-034), no general rate limit (DR-035), `greetingName` on `GET /me` (DR-036, contract v7), debug panel local and test builds only (DR-037). The Phase 0 baseline is accepted (DR-038): contract v7, API spec v8, UI spec v6, My Profile spec v4, README v13. CDS-09 is unblocked.

Review `credit-dashboard-sut_api-spec_v4_20261004T1809Z.md`, `credit-dashboard-sut_ui-spec_v3_20261004T1809Z.md`, `credit-dashboard-sut_ui-feature-spec-profile_v2_20261004T1809Z.md`, `README.md` (v7), `DOCS/decision-register.md` and `DOCS/glossary.md` (latest versions as of 2026-10-04; the item originally named API spec v2, UI spec v2, profile spec v1 and README v4). Every decision is `Proposed`; acceptance moves each to `Accepted` with the date.

### CDS-02: DR-005

**COMPLETE (2026-10-04, decision brief 2 D2, D3; merged in #258, squash `c238dd2`).** An account in credit displays as `£44 in credit` (DR-018, superseding DR-005); the `negative-balance` flag is a UI bug flag (DR-019, UI spec v4 section 8). The UI scenario 'A card in credit says so' (`@BR-06`) is in `ui/account-drilldown.feature`.

How a negative (credit) balance displays: `-£44`, '£44 in credit', or £0. Affects BR-06, the `negative-balance` flag and the `drilldown` persona.

**Update (2026-10-04).** The API side of BR-06 is now covered (`features-shared/api/credit-balances.feature`) and the `drilldown` persona holds a card at -44.00. When DR-005 is decided, add one UI scenario for the chosen display.

### CDS-03: DR-002 and DR-003

**COMPLETE (2026-10-04, decision brief 2 D5, D6).** API: ASP.NET Core minimal API in C# on the current .NET LTS, pinned at Phase 1 (DR-017, superseding DR-002; chosen against the Fastify recommendation, whose argument is kept in the brief). UI: React + Vite + TypeScript (DR-003 accepted). README v9 target layout: `demoapp001-dotnet-api` with `CreditDashboard.Rules` and NUnit tests; `packages/domain-rules` removed.

Proposed: Node.js + TypeScript (Fastify or Express) for the API; React + Vite for the UI. Alternatives recorded in the decision register.

### CDS-04: Contract lint

**COMPLETE (2026-10-04; merged in #249, squash `511a874`; branch commit `f0ac8a3`).** Redocly CLI 2.57.0, `recommended` ruleset, on contract v1: 30 errors and 11 warnings (29 missing operation summaries, 5 missing tag descriptions, 3 test-control operations with no 4xx, 2 localhost servers, no licence, and one real defect: an unquoted comma in the `/__test/reset` 204 description split it into a stray key). All fixed in contract v2. House ruleset `redocly.yaml` at the pack root: `recommended`, with `no-server-example.com` and `info-license` off (reasons in the file; re-enable `info-license` at CDS-09) and example validation raised to error. Result: clean. Run from the pack root: `npx --yes @redocly/cli@2.57.0 lint`. Contract v1 kept at `DOCS/.architecture/superseded/openapi_v1_20261003T1715Z.yaml`.

**Original item.**

Status of the contract on 2026-10-03: parses as YAML (PyYAML), 29 paths, 35 schemas, every internal `$ref` resolves. **Not yet linted** with an OpenAPI linter. Run `npx @redocly/cli lint DOCS/.architecture/openapi.yaml` and fix findings.

### CDS-05: Response examples

**COMPLETE (2026-10-04; merged in #249, squash `511a874`; branch commit `c3a5ca8`).** All 87 response bodies (of 93 responses) and all 10 request bodies carry an example, written as one consistent synthetic `excellent` persona whose figures obey BR-03, BR-04, BR-05, BR-07 and BR-12. An Ajv 2020 check validated all 97 against their schemas, and the Redocly example rules (now errors) agree. A mutation probe with three planted bad values was rejected by both. Next consumer: CDS-08 persona fixtures.

**Original item.**

Only 10 `example` entries exist. API spec section 2 requires at least one example per response before implementation, so the Prism mock returns realistic data.

### CDS-06: Rule coverage

**COMPLETE (2026-10-04; merged in #251, squash `64011e5`).** 13 new feature files, 30 new scenarios. API: `score` (BR-01), `credit-balances` (BR-06, API only), `debt` (BR-07), `masking` (BR-09), `report-changes` (BR-11), `payment-history` (BR-12), `closed-accounts` (BR-13). UI, one per uncovered page, each naming its UI spec v2 section: `login`, `payment-history`, `report-changes`, `searches`, `personal-details`, `debt`. Figures come from the CDS-08 fixtures. `gherkin-official` parses all 17 files (53 scenarios), and every rule BR-01 to BR-15 now has a tagged scenario. Findings for review are under CDS-07.

**Original item.**

Rules tagged in `features-shared/` on 2026-10-03: BR-02, BR-03, BR-04, BR-05, BR-08, BR-10, BR-14, BR-15. Untagged: BR-01, BR-06, BR-07, BR-09, BR-11, BR-12, BR-13. UI spec pages without a feature file yet: login, payment history, report changes, searches, personal details, debt.

### CDS-11: My Profile contract

**COMPLETE (2026-10-04, Release 3 scope; merged in #261, squash `52f6663`).** Decision brief 3 set the verification rules (DR-024 to DR-027): PR-04 amended, PR-09 resend limit, PR-10 one-time code, PR-11 lock-out. Contract v6 (`info.version` 0.5.0; 36 paths, 50 schemas) adds `PUT /me/profile/email`, `POST /me/profile/email/verification`, `PUT /me/profile/mobile`, `POST /me/profile/mobile/verification`, `POST /__test/verify-email` and a reusable `429` response. Profile spec v4, API spec v7, UI spec v5 (catalogue rows; the stale API spec v5 link fixed). New `api/profile-contact.feature` covers PR-04, PR-06, PR-09, PR-10 and PR-11. Address, employment and finances stay stretch (DR-022), not in the contract. Rule coverage after this change: every PR rule has a tagged scenario except PR-05 (address, stretch) and PR-08 (no profile data in URLs, titles or logs). PR-08's gap predates CDS-11; its bug flag `pii-in-title` names a privacy scenario that does not exist yet. Raise at the CDS-07 review.

**IN PROGRESS (2026-10-04; page-level part merged in #249, squash `511a874`; branch commit `cf91db2`).** Done: `GET /me/profile` and `PATCH /me/profile/preferred-name` with their schemas in the contract; API spec v2 section 6.6; UI spec v2 page catalogue and section 6.9. **Update (2026-10-04, decision brief 2).** Scope settled: Release 3 adds the email and mobile operations and `POST /__test/verify-email` (DR-022); address, employment and finances are stretch. Next: those five operations into the contract, specification first. Remaining: the eight sub-page operations, listed as proposed in API spec v2 section 6.6, which wait on CDS-01 (sub-page scope) and CDS-12. Profile spec v2 (2026-10-04) has already corrected its section 6 sentence about the contract.

**Original note.**

**Update (2026-10-04).** `credit-dashboard-sut_ui-feature-spec-profile_v1_20261004T1129Z.md` and `features-shared/ui/profile.feature` added. The spec's section 6 lists ten proposed endpoints under `/me/profile`. Per the SDD principles they go into `openapi.yaml` and the API spec before any profile UI work. The UI spec v1 page catalogue does not yet list the profile route; add it in the next UI spec revision.

### CDS-12: Profile sub-pages

**COMPLETE (2026-10-04, decision brief 2 D4).** No survey; the proposed designs stand (DR-021). Release 3 builds email and mobile; address, employment and finances are stretch (DR-022). Explicit save confirmed (DR-023).

The source sub-pages (email, mobile, address, employment, finances) were not opened on 2026-10-04 because they hold the owner's real contact, address and financial details. Spec section 4 proposes designs instead. Owner decides whether a structure-only survey is wanted.

### CDS-07: Step glossary and three-amigos review

**COMPLETE (2026-10-05, decision brief 4; merged in #263, squash `e0cbc9e`).** The three-amigos review was held by interview between the owner and the agent (two parties, stated in the brief). Outcomes DR-028 to DR-033: contradicted Givens rewritten to match their personas, with three new scenarios arranged by overrides (sort order, 20-per-page boundary, current-account exclusion); Sam on `thin-file` for the missing mobile; five phrasing proposals; long-form dates; a PR-08 title-and-address scenario; the glossary (v6) and step glossary (v5) are normative. Every BR rule and every PR rule except PR-05 (stretch) now has a tagged scenario. **Phase 2 evidence is ready** (review recorded, every BR tagged, fixtures passing); phases run in order, so Phase 2 closes formally after Phase 1 (CDS-09).

**Update (2026-10-04, mechanical part; merged in #257, squash `01652c7`).** Points 1, 2, 3 and 8 done. Point 1: `api/account-totals.feature` writes money as bare numbers. Point 2: every UI feature file names its UI spec v3 section (`profile.feature` names the profile spec v2). Point 3: the three edit-form scenarios moved, unchanged, into `ui/account-details-form.feature`, matching the UI spec catalogue. Point 8: `ui/account-drilldown.feature` gains 'A card over its limit shows its real utilisation' (`@BR-03`, Sam on `struggling`). `DOCS/step-glossary.md` v1 drafted from all 18 files (54 scenarios, 160 distinct steps). It found five Givens that contradict their bound persona (step glossary section 6.2) and five Given patterns no mechanism can arrange (section 6.1, now CDS-13). What remains: the three-amigos review, which settles sections 6.2 to 6.4 of the step glossary and makes the glossary normative.

**Update (2026-10-04, decision brief 1; merged in #255, squash `867aac2`).** Points 4 to 7 are settled by the owner: BR-07 exactly 1% is steady (DR-011); BR-13 drops off on the sixth anniversary (DR-012); BR-03 utilisation has no upper bound, with an over-limit UI state and a 115% card on `struggling` (DR-013); BR-12 mixed years are on time (DR-014). Two glossary decisions were taken with them: *Release* replaces the page catalogue's *Phase* (DR-015), and report-change hooks say *change* (DR-016). Applied in contract v4, API spec v4, UI spec v3, profile spec v2, the fixtures, four API feature files and glossary v2. Points 1 to 3 (money format, section naming, edit-form catalogue) and the three-amigos review remain.

**New point 8 (2026-10-04).** No UI scenario covers the over-limit display (DR-013, UI spec v3 section 7). No UI feature file uses `struggling` account figures, so one is needed. Add it with the step glossary.

**Update (2026-10-04, glossary; merged in #254, squash `458ecdf`).** `DOCS/glossary.md` v1 drafted from `templates/glossary.template.md`: one meaning per term, mapped to contract names, with collisions counted across the current documents. It is a draft until the owner reviews it with the feature files. Its section 3 holds points 4 to 7 below plus two new decisions: the clash between SDD phases and the page catalogue's *Phase* column, and the `signal-*` / `list-updates` hook names. Its section 6.1 lists the planned conformance changes (API spec v4, UI spec v3), not yet made, and one finding: the `negative-balance` flag named under CDS-02 is in no bug-flag table. The step glossary should use these terms.

**Update (2026-10-04).** Unblocked by CDS-06. Points raised while writing CDS-06, for the review:

1. **Money format.** The new files write money as bare numbers (`423.60`), per the portfolio Gherkin style guide. The 2026-10-03 files (`account-totals`, `account-drilldown`) use `£`. Pick one and align the glossary.
2. **Section naming.** The new UI files name their UI spec section; `report-overview` and `account-drilldown` do not. README 'Traceability chain' asks for either a rule tag or a section.
3. **Catalogue mismatch.** UI spec v2 section 5 names `ui/account-details-form.feature`, but the edit-form scenarios live in `account-drilldown.feature`. Either split the file or correct the catalogue (a UI spec change).
4. **BR-07 boundary.** Is a change of exactly 1% 'steady'? The trend scenarios avoid it.
5. **BR-13 boundary.** Is an account closed exactly six years ago still listed? API spec v3 section 12; the scenarios avoid it.
6. **BR-03 above the limit.** Utilisation over 100 does not fit `Percent` (0 to 100). API spec v3 section 12; no persona exceeds its limit.
7. **BR-12 mixed years.** A year with on-time and no-data months is read as 'on time'. The rule implies it but does not say so.

### CDS-13: Arranging data no persona holds

**COMPLETE (2026-10-04; merged in #259, squash `c8b71c8`).** Contract v5 (`info.version` 0.4.0): `PUT /__test/users/{username}/persona` takes optional `overrides` (`PersonaOverrides`), with a `422` for rule breaks and an example; `GET /__test/state` reports `overridden`; `FixtureAccount` moves into the contract and the fixture schema (v2) references it. API spec v6 section 6.5 states the rules, including the two persona conventions that do not apply to overrides (BR-11 order, BR-13 window). Five samples in `fixtures/overrides/`, one per former gap pattern; the fixture check (v3) applies each to its base persona and re-runs the rules: 7 personas, 2 users, 5 samples, 309 checks, 0 failures. Probes: wrong utilisation (BR-03), another persona's account ID (BR-15), unknown bureau, and an empty bureau entry each fail the check; a bad contract example fails the lint.

**Decided (2026-10-04, decision brief 2 D1).** Test-control overrides on `PUT /__test/users/{username}/persona` (DR-020; shape in API spec v5 section 6.5). Next: the contract change, specification first, then the fixture schema gains an overrides definition and the fixture check validates a sample.

Found 2026-10-04 while building the step glossary. Five Given patterns, mostly Scenario Outline rows for BR-03, BR-07, BR-09, BR-12 and BR-13, state account data no persona holds, and test control cannot create or change account data (API spec v4 section 6.5). Options in step glossary section 6.1: a test-control data endpoint (contract change), rule outlines pushed down to `packages/domain-rules` unit tests, or more personas. An owner decision; candidate for decision brief 2. Blocks Phase 3 (`@api` scenarios green), not Phase 1.

### CDS-08: Persona fixtures

**COMPLETE (2026-10-04; merged in #251, squash `64011e5`).** Format specified first in API spec v3 section 9.1: personas hold source data, test users (`fixtures/users.json`) hold identity, so any user can hold any persona. Contract v3 changes the example username to `alex` for the same reason. All seven personas are in `fixtures/personas/`, each with a `profile` block, 28 accounts in total. `fixtures/persona.schema.json` references the contract schemas directly. Run from `fixtures/`: `npm ci && npm run check`. Result: 7 personas, 2 users, 241 checks, 0 failures. A mutation probe with seven planted defects (utilisation, mask, history gap, closed balance, duplicate ID, preferred name, unknown field) was caught 7 of 7, each with the right rule ID.

### CDS-09 and CDS-10

**CDS-09 COMPLETE (2026-10-05; seed commit `ed6e9f9`; portfolio root freeze merged as test-automation-portfolio #266, squash `0a34a8e`).** CI on the seed passed on attempt 2 of run 37371747846; attempt 1 was cancelled by GitHub because no hosted runner picked the job up ('not acquired by Runner of type hosted'), so none of its steps ran. This repository was seeded from the accepted Phase 0 pack: current files only, renamed to their Phase 1 paths, cross-links rewritten (three links that pointed at older versions now resolve to the current files), security scenarios moved to `features-shared/security/`, contract v8 with `info.license` (MIT) and the `info-license` rule re-enabled, Node pinned (`.nvmrc` 24.18.0), CI running the three checks. Deviation from the Phase 0 README: the lint config stays `redocly.yaml`, because Redocly CLI 2.57.0 does not read `.redocly.yaml`. **CDS-10** (portfolio onboarding) is next.

### CDS-10: Portfolio onboarding

**COMPLETE (2026-10-05).** Onboarded with the portfolio `onboard-project` workflow, the owner's contract approved: registry row in NeoCognitus70/portfolio-prompts#109 (`1c191a3`): `active`, `showcase`, `sdd`, `orchestration_target: false` until the Phase 1 exit gate, the three CI checks as gates, and deviations for the upper-case `DOCS/` layout (backlog, decision register, implementation logs). Landing card in GBrooks1970/portfolio#54 (`51c5e08`) with two verified evidence links: the CI workflow and the API specification. No scaffold PR was needed here. Worklists are not part of onboarding; `derive-worklist` creates one when wanted.

**Fan-outs (2026-10-06).** The owner set `orchestration_target: true`, because the trigger set at onboarding (the Phase 1 exit gate) is met and the gate is the single command `npm ci && npm run verify`. This was done in NeoCognitus70/portfolio-prompts#114 (`9c582d7`). The same PR adopted this project's DR-041 plan convention portfolio-wide: `project-layout.md` Working norms, a default `implementation_plans` path, and this project's `DOCS/implementation-plans/` deviation. The shared template is at the portfolio root (`templates/implementation-plan.template.md`, test-automation-portfolio#271, `dea15ed`).

**Timestamp correction (2026-10-06).** Some `created` stamps were written before the clock was read. Backlog v26 and the plans index v3 said 16:50Z; the commit that made them is from 16:47Z, and the index now says so (v26's header was replaced by this version). Four tool files said 16:33Z, the time the plan was written, but were committed at 16:41Z (`tools/lib/prism.mjs`, `tools/client-smoke.ts`, `tools/verify.mjs`, `tools/mock-smoke.mjs` v2). Each stamp is now its commit time.

### Decision brief 7: phase gates

**Decided (2026-10-07).** The Phase 1 gate is met (DR-045). Phase 1 closes with CDS-17, which stays in Phase 1 (D1 option 2, against the recommendation). The Phase 2 gate is recorded only after CDS-18, an independent re-review against contract v9 by a separate agent and then the owner's sign-off (D2 option 2, against the recommendation). The gates are in the README 'SDD workflow' table (D3). Phase 3 follows both (D4). CDS-19 to CDS-23 are an outline of the pack's Phase 3 work; the first Phase 3 plan sets their content.

### CDS-18: Phase 2 re-review and gate

**COMPLETE (2026-10-07). The Phase 2 exit gate is met (DR-049).** Implemented to the plan and its two addenda (`DOCS/implementation-plans/2026-10-07_cds-18-*.md`). Three independent passes, each by a fresh agent: blind (5 Blocker, 12 Change, 8 Note), confirmation (1, 10, 11) and scoped to the fixes (0, 3, 6), with two re-checks ending at no Blocker or Change. Fixes in #16 (contract v10; DR-046 to DR-048), #17 and #18. Record: `.review/2026-10-07_cds-18-behaviour-re-review.md`. Signed off by the owner. Plan Outcomes and implementation log in #19. CDS-24 holds the remaining Notes; CDS-19 (Phase 3) is ready.

**Update (2026-10-07).** Portfolio status follows the gate, as brief 7 required: registry label "Phases 1 and 2 complete 2026-10-07" (NeoCognitus70/portfolio-prompts#115, `63f31ae`), landing card summary (GBrooks1970/portfolio#60, `a49da0a`; its first CI run failed on a transient HTTP 500 for another project's URL and passed on re-run), capability matrix (test-automation-portfolio#290, `a10ba69`). Handover v11 written.

### CDS-22: The Serenity/JS harness

**COMPLETE (2026-10-10).** Implemented to the approved plan (`DOCS/implementation-plans/2026-10-08_cds-22-serenity-harness.md`) in a specification pull request and four slices: the design note and glossary v8 (#47, `920441e`), H1 foundation (#48, `2b919b9`), H2 arrange and act (#49, `beda9c4`), H3 assert (#50, `c772b8d`) and H4 security, the gate and the records. All 58 scenarios of the 12 `@api` files (31 scenarios and outlines) pass against the live service, every response validated against the contract, and the harness is the 13th check (14th step) of `npm run verify`. The three Phase 3 exit conditions (every operation served, Schemathesis clean, the harness green) are now met; recording the gate (a decision register entry, as for Phases 1 and 2) is the owner's decision.

**Update (2026-10-10).** Decision brief 10 (#53, `DOCS/decision-briefs/credit-dashboard-sut_decision-brief-10_v1_20261010T1108Z.md`) put the gate record (D1), what closure covers (D2) and the residual items (D3) to the owner; it was decided on 2026-10-10 as recommended (DR-058). The walkthrough for #44 to #50 is `DOCS/walkthroughs/2026-10-10_cds-23-to-cds-22-h3.md` (#51). Contract v16 is CDS-28.

### CDS-28: Contract v16, `DetailUpdate` per field

**COMPLETE (2026-10-10; merged in #54 `fa00b2f` and #56 `222af98`; #55 was closed by GitHub when #54's base branch was deleted and its content merged as #56).** Plan `DOCS/implementation-plans/2026-10-10_cds-28-detailupdate-per-field.md`; decided by brief 10 D3. The specification pull request (#54) types the request body per field by kind (contract v16, `info.version` 0.9.3, API specification v23); the code pull request removes the route's own kind checks, refuses a number that rounds to zero (422; found by Schemathesis) and adds 11 tests (309 service tests). The details-edit 500 probe from CDS-23 is now caught. 

### CDS-29: Phase 4 plan

**COMPLETE (2026-10-12).** Plan `DOCS/implementation-plans/2026-10-12_cds-29-phase-4-ui.md` (status proposed, for the owner's approval) and decision brief 11 (D1 to D6 answered; DR-062). The slices are CDS-31 to CDS-36 (3, 5, 14, 9, 10 and 0 scenarios: 41 in all); about 7 to 8 sessions.

**Update (2026-10-10).** Decision brief 10 is decided (all as recommended): the Phase 3 gate is recorded as met (DR-058), the project continues to Phase 4, and CDS-28 and CDS-24 come before it.

### CDS-24: The remaining CDS-18 review Notes

**COMPLETE (2026-10-12; #61 `fdfc682`, CI run 38233159852).** Plan `DOCS/implementation-plans/2026-10-12_cds-24-review-notes.md`. Of the 25 Notes across the three passes, 14 were already closed or deliberate; this item closed ten specification and documentation Notes (glossary v11, UI specification v12, My Profile v8 with the email sub-page hooks, contract v17, DR-061), tagged two UI scenarios (`@BR-04`, `@BR-11`) and added the BR-15 'change' scenario (73 scenarios; the harness runs 59). Left to later plans: the three bug-flag catches (Phase 5) and the changes-toggle page size (CDS-29). Public counts updated in `portfolio-prompts#120`, `portfolio#69` and `test-automation-portfolio#316`. Implementation log `DOCS/implementation-logs/2026-10-12_cds-24-review-notes.md`.

### CDS-31: U1, the UI foundation

**COMPLETE (2026-10-13; #64 `5ba9fa1`, CI run 38379711704).** Plan `DOCS/implementation-plans/2026-10-12_cds-29-phase-4-ui.md` (approved 2026-10-13). `demo-apps/demoapp001-react-ui/` (app shell, login, a report placeholder showing the bureau name, `SectionState`, formatting; 16 Vitest tests); the service serves the built UI (`UI_DIRECTORY`, 9 service tests, API specification v25); the harness gains a `ui` profile, Serenity/JS 3.49.0 with Playwright 1.64.0 and the login steps (3 of 3 scenarios green); a separate `ui` CI job. The U1 implementation log is written with U2's records.

### CDS-32: U2, the report overview

**COMPLETE (2026-10-13; #65 `fafb137`, CI run 38382528342).** The report overview to UI specification 6.2: score and comparison, summary with feedback (BR-10) and the chat drawer, the history chart (BR-02), the report changes and the toggle (BR-11, DR-047; 100 a page, following pages), impact, debt, accounts, payments and the tiles. 37 Vitest tests; the `ui` profile runs 8 scenarios (12 executions) green. Status is Done when merged.

### CDS-33: U3, the report pages

**COMPLETE (2026-10-13; #66 `741958f`, CI run 38409514129).** Payment history (the shared `PaymentHistoryWidget`, BR-12), report changes (kind and page in the address, 20 a page), searches, personal details (read-only) and the debt overview (BR-07, DR-046); sign-in returns the visitor to the address they asked for. 55 Vitest tests; the `ui` profile runs 22 scenarios (30 executions) green. Status is Done when merged.

### CDS-34: U4, the accounts

**COMPLETE (2026-10-13; #67 `e6519c4`, CI run 38448281441).** The account-type list with its summary, bar and excluded loans (BR-04, BR-05, BR-06, DR-013, DR-018), closed accounts (BR-13), account detail, the detail edit form with the BR-14 copy, and the open-redirect guard. 102 Vitest tests; the `ui` profile runs 31 scenarios (39 executions) green. **Left to the owner:** `list-changes` and the utilities and telecoms sub-groups of UI specification 6.4 are not built, because the contract has no account-type filter on changes and no field that tells a utility from a telecoms account; each needs a contract change. Status is Done when merged.

### CDS-35: U5, the profile

**COMPLETE (2026-10-13; #68 `b29a066`, CI run 38475665352).** My profile (identity, the name information dialog, the preferred name, five tiles), the email sub-page and the mobile sub-page with its code step (PR-01 to PR-04, PR-06 to PR-11), and nothing from the profile in the page title or the address (PR-08). 135 Vitest tests; the `ui` profile runs 41 scenarios (51 executions) green. The address, employment and finances sub-pages are stretch (DR-022) and stay unbuilt. Status is Done when merged.

### CDS-36: U6, the exit checks

**COMPLETE (2026-10-13; #69 `6cbda4f`, CI run 38479216316; the first run, 38477792933, failed on a real layout defect and was fixed).** `npm run check:ui-exit` runs axe-core (`@axe-core/playwright` 4.13.0) on 37 pages and states, and 24 layout checks (12 with this machine's text and 12 with wider text) at 375, 768 and 1280 px, against the live service; 0 problems. It runs in the `ui` CI job. The Phase 4 gate is the owner's to record (decision brief 12). Implementation log: `DOCS/implementation-logs/2026-10-13_cds-29-phase-4-ui-u1-to-u6.md`; plan Outcome written.

### CDS-37: Phase 5 plan

**PLAN APPROVED (2026-10-14; plan v2, brief 13 answered and confirmed, brief 13 answered, DR-064; slices CDS-39 to CDS-45).** Plan `DOCS/implementation-plans/2026-10-14_cds-37-phase-5-defects-and-evidence.md` and decision brief 13 (D1 to D6, awaiting the owner). The spike found that none of the 30 bug flags changes any behaviour yet, so the phase implements them as well as proving them: eight slices (P0 to P7, tickets CDS-39 to CDS-45 once approved), a stop point after each flag group. Nine flags have no committed catcher today. **Original note:** the owner chose to continue to Phase 5 (decision brief 12 D2, DR-063). A plan comes first, as for Phase 4: the bug flags and the scenario that catches each, visual regression, the published Serenity report, and the three bug-flag catches left from the CDS-18 notes, with a stop point at each flag group. Implementation does not start before the plan is approved.

### CDS-38: Independent review of the Phase 4 UI and the harness

**COMPLETE (2026-10-18; plans `DOCS/implementation-plans/2026-10-14_cds-38-independent-review.md`, `2026-10-15_cds-38-fixes.md`, `2026-10-16_cds-38-confirmation-pass.md` and `2026-10-16_cds-38-confirmation-fixes.md`; decision DR-065).** Two fresh-context review rounds, each with its prompts hashed and its reports kept verbatim, the author's verification kept apart and the owner's sign-off by interview (`.review/`). Round one (on `409249e`): 62 Blockers and Changes and 26 Notes accepted, fixed in F1 to F10 (#78 to #90). Round two, a fix-aware confirmation pass (on `20ecebc`): 12 Blockers and 27 Changes accepted, 16 Notes (11 accepted, 3 deferred, 2 no action), fixed in F11a to F11f (#94 to #100). At the close (`88e44a8`): 435 service tests, 239 rules tests, 198 component tests, 20 guard tests, 21 harness unit tests, 59 `@api` and 59 `@ui` executions, 124 axe scans and 288 layout checks, 8 of 8 implemented flags caught for the stated reason. Deferred, each to a named place: C-23 (the `ui` job's time limit) to CDS-43 (P5), A-24 and C-26 to CDS-42 (P4), and A-22, R2-B-13, R2-B-17 and R2-B-19 stay open as low-priority backlog items, recorded in section 5 of the two review records. **CDS-41 (P3) is unblocked.**

**PLAN APPROVED (2026-10-15; `DOCS/implementation-plans/2026-10-14_cds-38-independent-review.md`, six choices awaiting the owner).** The owner chose to record the Phase 4 gate and to commission the review that Phases 3 and 4 have not had, as Phase 2 had its three passes (decision brief 12 D1 option 2, DR-063). Scope: the React UI, the `@ui` steps, the exit checks and the harness, read by a fresh-context agent against the specifications and the 41 scenarios, with findings triaged and handled as CDS-24 was. The review is the quality check after the gate, not its condition. A short plan comes first; the Phase 5 plan (CDS-37) says where it falls in the order.

### CDS-39: P1, the flag mechanism and the proof runner

**COMPLETE (2026-10-14; #73 `0117333`, CI run 38545013647).** `Flags` and `Defects` in the service (`rounding-down` is the first API flag); `FlagsProvider`, `useFlag` and the `/debug` panel in a test build of the UI (`plural` is the first UI flag); `fixtures/bug-flags.json` (all 30 flags) checked against the contract in `verify`; `ControlTheTestEnvironment.setBugs` and `HARNESS_BUGS`; `npm run check:bug-flags` (the proof runner), in the `ui` CI job. 332 service tests, 142 Vitest tests, 51 `@ui` executions and 59 `@api` executions green with every flag off; the two implemented flags are caught for the stated reason (3 catchers). Status is Done when merged.

### CDS-48: independent review of the Phase 5 additions

**COMPLETE (2026-10-23; DR-068; plans `2026-10-21_cds-48-phase-5-review`, `2026-10-22_cds-48-fixes`, `2026-10-23_cds-48-round-2-fixes`; the review #129 to #131, the fixes #132 to #138 with #136 (CI limits), the confirmation pass and round 2 #139 to #142; every CI job read as `pass` before each merge).** Two fresh-context Opus reviewers read `1f87a06`: 2 Blockers, 15 Changes, 16 Notes; the owner accepted 17 and N-3 and A-14 were fixed. The confirmation pass found a regression of my own (the tab bar's place lost from the visual check), eight Changes and four Notes; fixed in round 2. The known limits that remain are in DR-068. **Update (2026-10-23):** the project is closed (see the note at the top); the stretch pages, the container image and the deferred review items are listed there as deferred. **Deferred to the backlog from this review:** the process-group kill of timed-out catchers (a hung catcher can leave its children running); the semantic-rule misses (UI specification section 9); protecting `main` (a repository setting, the owner's); Dependabot alerts (disabled, the owner's). Records: `.review/2026-10-22_cds-48-phase-5-review.md`, `.review/2026-10-23_cds-48-confirmation-report.md`, `.review/2026-10-23_cds-48-confirmation-verification.md`; log `DOCS/implementation-logs/2026-10-23_cds-48-review-and-fixes.md`.

### CDS-45: P7, the Phase 5 exit

**COMPLETE (2026-10-20; plan `DOCS/implementation-plans/2026-10-20_cds-45-phase-5-exit.md`; #123 the plan, P7a #124 `5b3a452`, P7b #125 `e66219b`, P7c the gate record; CDS-47 #127 `74d8bce`; every CI job green on each).** The gate is met and recorded with its exceptions (DR-067; decision brief 14 D1 option 2, D2 option 1, D3 option 1, D4 option 1). The full local run and CI on `5b3a452` are in the brief (B2 to B5); CDS-47 was found by that run and fixed first. **Commissioned and open: CDS-48** (the independent review of the Phase 5 additions); after it and its fixes the project is closed with `close-project`; the landing card links the report when it moves to "Phase 5 complete". Log: `DOCS/implementation-logs/2026-10-20_cds-45-phase-5-exit-p7a-p7c.md`.

### CDS-44: P6, the published Serenity report

**COMPLETE (2026-10-20; plan `DOCS/implementation-plans/2026-10-20_cds-44-serenity-report.md`; #118 the plan, P6a #119 `3866e0a`, P6b #120 `89c74c9`, P6c #121 `3bdeefe`, P6d the records; every CI job green on each).** The Serenity BDD report of the 60 `@api` and 59 `@ui` executions (77 scenarios, 119 test cases, all passing) is published at `/report/` beside the Kanban board at `/`, built from the runs that gate each pull request (Java 21, the CLI pinned at 4.3.4), checked before it is deployed (every execution, the counts, no control key or token, the board payload, a commit stamp) and deployed from `main` only by the `deploy` job of `ci.yml`; `pages.yml` is manual-only. DR-066 amends DR-060. The first deployment was checked live. Log: `DOCS/implementation-logs/2026-10-20_cds-44-serenity-report-p6a-p6d.md`. **CDS-45 (P7, the Phase 5 exit) is unblocked; the owner decides first.**

### CDS-46: the flag proof's reset call crashed on a dropped connection

**COMPLETE (2026-10-20; plan `DOCS/implementation-plans/2026-10-20_cds-46-flag-proof-reset.md`; #117 `3860187`; log `DOCS/implementation-logs/2026-10-20_cds-46-flag-proof-reset.md`).** The landing page showed the project red: the `flags` job crashed on the pushes of `2642c3a` and `c69c8a7` to `main`, each time after `pii-in-title` (28 of 30), with an uncaught `fetch failed: other side closed` from the proof runner's reset call. A re-run of `CI` on `c69c8a7` passed (run 39375128700), so it is intermittent; the pull-request runs of the same code passed. A stale pooled connection is the likely cause and is not proved, because the job kept no service log. The fix: each reset on a connection of its own, one retry, a named stop with the log tail instead of a crash, and the service logs uploaded when the proof fails. Whether the flakiness is gone shows only over the next runs on `main`.

### CDS-43: P5, visual regression

**COMPLETE (2026-10-19; plan `DOCS/implementation-plans/2026-10-19_cds-43-visual-regression.md`; #112 the plan, P5a #113 `1999d2e`, P5b #114 `2642c3a` and #115 `3009bf0`, P5c the records; every CI job green on each).** `npm run check:visual`: eight pages at 375 and 1280 px, light and dark, 32 images against Linux CI baselines made by the manual `visual-baselines.yml` and accepted by the owner; the `Visual` workflow runs when the UI, service or harness changes, on `ubuntu-24.04`. It passed twice running on Linux; a changed colour failed 16 of 32 and a wider margin 32 of 32, each uploading the diff images. `util-mismatch` and `currency-format` are also caught by one image each (the visual-check catcher kind); `check:bug-flags` stays 30 of 30. CDS-38 C-23 closed with the limit unchanged (the `ui` job 3m50s to 5m01s of 15). Known limit: a one-channel colour change of 10 steps is inside the colour distance and passes. Log: `DOCS/implementation-logs/2026-10-19_cds-43-visual-regression-p5a-p5c.md`. **CDS-44 (P6, the published Serenity report) is unblocked; the owner decides first.** Two plan decisions were revised by the owner on 2026-10-19: D3 (the matcher needs `@playwright/test`, a new pinned dev dependency) and D4 (no pixel difference allowed beyond a colour distance of 0.2, because 0.1% hid `util-mismatch`).

### CDS-42: P4, the eleven remaining behaviour flags

**COMPLETE (2026-10-18; plan `DOCS/implementation-plans/2026-10-18_cds-42-ui-behaviour-flags.md`; P4a #108 `c3547c0`, P4b #109 `642f4e2`, P4c #110 `8f3c3fb`; `Verify`, `UI` and `flags` green on each).** `preferred-no-trim` and `email-stays-verified` (service `Defects` call sites); `range-stale`, `like-both`, `open-redirect`, `negative-balance`, `preferred-on-report` and `pii-in-title` (UI, test build only, each caught by the `@ui` scenario the registry planned); `toggle-label`, `truncate-summary` and `lost-edit` (UI, caught by component tests, after the summary expander and the unsaved-name warning were specified and built). **`check:bug-flags`: 30 of 30 implemented flags caught for the stated reason, none pending (stop point 3).** One planned catcher failed to catch (`preferred-no-trim`, the UI trims first); the owner chose a new `@api` scenario (60 `@api` executions). CDS-38 items closed here: A-24 (no flag is pending) and C-26 (the specific `errors[0]` message is shown). The `flags` CI job takes 16m41s (limit 30). Log: `DOCS/implementation-logs/2026-10-18_cds-42-ui-behaviour-flags-p4a-p4c.md`. **CDS-43 (P5, visual regression) is unblocked; the owner decides first.**

### CDS-41: P3, the eleven UI display and semantics flags

**COMPLETE (2026-10-18; plan `DOCS/implementation-plans/2026-10-18_cds-41-ui-display-flags.md`; P3a #103 `30e3168`, P3b #104 `9c86205`, P3c #105 `eee78fa`; CI jobs `Verify`, `UI` and the new `flags` all green on each).** `duplicate-nav`, `nested-button`, `util-mismatch`, `minor-units-label`, `placeholder-aria`, `chart-no-values`, `button-href`, `decorative-alt`, `currency-format`, `double-render` and `ph-a11y` built in the UI's test build only (`TEST_BUILD && flagOn(...)`, guarded by the public-build guard) and each caught for its stated reason: eight by the exit run (a third catcher kind in the proof runner, seven semantic rules in `src/exit/semantic-rules.ts`) and three by the `@ui` scenarios the registry planned, with no scenario changed. `check:bug-flags` 19 of 19 implemented flags caught, 11 pending. The rule `form-controls-follow-text-size` also proves the CDS-38 fix R2-C-04. The flag proof moved to its own CI job (`flags`, 7m39s). UI specification v32, harness design v6. Log: `DOCS/implementation-logs/2026-10-18_cds-41-ui-display-flags-p3a-p3c.md`. **CDS-42 (P4) is unblocked.**

### CDS-40: P2, the seven API flags

**COMPLETE (2026-10-14; #74 `67ded09`, CI run 38586369033; the first run failed on a fuzzed flag and was fixed).** `excluded-in-total`, `history-carry-forward`, `idor`, `problem-json-missing`, `mask-format` and `currency-float` implemented (`rounding-down` was P1's tracer), each at its own call site with the BusinessRules library untouched; each caught for its stated reason by a scenario that already existed. 339 service tests (7 new); `check:bug-flags` 8 of 8 implemented flags caught, 22 pending; `verify` 14 of 14. **Stop point 1 of the plan: the API half of the proof.** Next: CDS-38, the independent review, before CDS-41 (decision brief 13 D6). `tools/schemathesis-run.mjs` v2 stops fuzzing `PUT /__test/bugs` (the first CI run failed when a fuzzed `problem-json-missing` turned later errors into plain text). Status is Done when merged.

### CDS-30: Publish the Kanban board

**COMPLETE (2026-10-11; #59 `6079496`; the Pages run 38130860560 succeeded in 11 s).** Plan `DOCS/implementation-plans/2026-10-11_cds-30-publish-kanban-board.md`, approved by the owner. Pages was enabled (source: GitHub Actions) at the owner's request; `.github/workflows/pages.yml` deploys the committed board on a push to `main`. Live check: `https://gbrooks1970.github.io/credit-dashboard-sut/` returns HTTP 200 and is byte-for-byte the committed board (after line-ending normalisation), carrying 30 tickets (27 Done, 2 Ready, 1 Backlog). The landing card link is left alone (owner's choice).

### CDS-23: Schemathesis pinned and clean

**COMPLETE (2026-10-08).** Implemented to the approved plan (`DOCS/implementation-plans/2026-10-08_cds-23-schemathesis.md`): the plan, API specification v22 and DR-056 in #44 (`b0884bb`), the run in #45 (`3119f4a`, CI run 37807279334). Schemathesis 4.29.4 is pinned in `tools/requirements.txt` and runs as the 12th `verify` step (examples, coverage and fuzzing, a fixed seed, every operation but `logout`, then the test-control operations but the latency control; about 30 s locally, 18.6 s in CI). It found two real service differences, both fixed: a path the contract has with a method it does not is now 405 with `Allow` (it was 404), and a page number beyond int64 is now a valid, empty page (it was a 400). The remaining differences are configured and recorded in `schemathesis.toml`. Ten consecutive local runs passed. CDS-22 (the harness) is the one Phase 3 gate condition left.

### CDS-25: Serve the contract operations

**COMPLETE (2026-10-08).** Implemented to the approved plan (`DOCS/implementation-plans/2026-10-08_cds-25-serve-operations.md`) and decision brief 9 (DR-055). The plan and brief #33, the decisions and specification #35 (`d84fc3c`: operation cases, API specification v19, contract v13, UI specification v11); then five slices, each its own pull request: **S1** foundation #36 (`273cfb5`), **S2** report #37 (`9ad62c7`), **S3** accounts #38 (`6f44b40`, contract v14, specification v20), **S4** supporting #40 (`0403739`, contract v15, specification v21) and **S5** profile #41 (`4128ff0`). All 36 contract operations are served and the contract coverage test's pending list is empty, the Phase 3 coverage condition. 290 service tests (68 before) and 234 rule tests; every served operation has a sample whose response is checked against the contract. CDS-22 (the harness) and CDS-23 (Schemathesis) are Ready.

### CDS-21: Test-control endpoints

**COMPLETE (2026-10-08; plan, case tables, contract v11 and specification v17 in #29, squash `3dfdcaa`; code in #31, squash `643e131`, CI run 37748925204).** Implemented to the approved plan (`DOCS/implementation-plans/2026-10-08_cds-21-test-control.md`). The seven `/__test/*` operations are served from an in-memory store loaded from the fixtures; gated by `TEST_CONTROL` and `TEST_CONTROL_KEY` (no default key); the `BugFlag` enum (30 flags) makes an unknown flag a 400; the overrides rules (BR-03/06, 05, 09, 12, 13, 15) are checked in C# over the CDS-20 library; latency is global. 68 service tests (52 new); all 12 override samples accepted; the pending list is 29. DR-053. API specification v18, contract v12.

### CDS-27: Profile rules library

**COMPLETE (2026-10-08; plan and cases in #29, squash `3dfdcaa`; code in #30, squash `4f04d7a`, CI run 37709106361).** PR-02, 03, 04, 06, 07, 09, 10 and 11 are pure functions in `CreditDashboard.BusinessRules/Profile/`, with 75 new tests tagged `PR-nn` (234 in all) and the traceability gate extended; PR-01, 05 and 08 are exempt. Spaces are ignored in a mobile number (the CDS-24 Note F-15 is closed here). DR-054. The six Readings in `profile-rules-cases.md` stand.

**Added (2026-10-08, CDS-20 plan decision D3).** CDS-20 covers the business rules BR-01 to BR-15. The profile rules the API enforces (PR-01, PR-02, PR-04, PR-06, PR-07 and PR-09 to PR-11, API specification 6.6) need verification state, resend timing on the controlled clock and one-time-code handling that no case table describes yet, so they are a separate item: case tables first (`DOCS/.design/`), then the library and NUnit tests tagged by PR ID, in the same pattern as CDS-20. CDS-25's profile operations wait on it.

### CDS-20: Business-rules library

**COMPLETE (2026-10-08; plan and case tables merged in #26, squash `7440527`; code in #27, squash `b220898`, CI run 37706799351; plan Outcome and implementation log in the records PR).** Implemented to the approved plan (`DOCS/implementation-plans/2026-10-07_cds-20-business-rules-library.md`). `CreditDashboard.BusinessRules`: pure functions over integer minor units and a `DateOnly` today, no ASP.NET or contract dependency; `CreditDashboard.BusinessRules.Tests`: 159 NUnit tests tagged `[Category("BR-nn")]`, a traceability gate over API specification section 7, and a parity test over the seven personas' 28 accounts. DR-052. Negative exact halves round towards positive infinity (D2); the three Readings in `business-rules-cases.md` stand (owner, 2026-10-08). CDS-27 added for the profile rules (D3).

### CDS-26: Prism development-dependency audit risk

**Recorded (2026-10-07).** Found while gathering evidence for the walkthrough `DOCS/walkthroughs/2026-10-07_phase-1-close-to-phase-3-start.md` (#23). Previously unrecorded.

**Problem:** `npm audit`, including development dependencies, at the repository root reports 15 vulnerabilities: 9 high and 6 moderate, none critical. All sit inside the dependency tree of `@stoplight/prism-cli` 5.16.0, the pinned mock server (CDS-14). The vulnerable packages are:
- **High:** `@faker-js/faker`, `@stoplight/http-spec`, `@stoplight/prism-http`, `@stoplight/prism-http-server`, `braces`, `chokidar`, `lodash`, `postman-collection`, and `@stoplight/prism-cli` itself.
- **Moderate:** `argparse`, `js-yaml`, `json-schema-faker`, `json-schema-ref-parser`, `sprintf-js`, `uuid`.

npm's only offered fix is `@stoplight/prism-cli` 3.1.1, a semver-major downgrade, so nothing has been applied.

**Exposure:** development only. Prism runs locally and in CI as the contract mock (`npm run mock`, the mock smoke and the client smoke), bound to `127.0.0.1`. It is not part of any deployed artefact. The production audit (`npm audit --omit=dev`) reports 0, and so do the `fixtures/` and `packages/api-client/` audits.

**Options (owner):**
1. Accept and record, watching for a Prism release that clears the tree.
2. Add npm `overrides` for the vulnerable transitive packages, then prove the mock smoke and client smoke still pass.
3. Replace Prism with another mock server, which reopens DR-039 and CDS-14.

**Success Criteria:**
- [x] The owner's choice is recorded (DR-051, decision brief 8).
- [x] Not applicable: the risk is accepted, not mitigated.

**COMPLETE (2026-10-07, decision brief 8 D1, option 1).** Accepted and recorded as DR-051. The gate-relevant audit is `npm audit --omit=dev` (0 findings; README 'Checks'). Revisit triggers: a new Prism release, each phase gate, and Prism ever run with credentials or on a non-loopback address. Dependabot alerts remain off on the repository; enabling them is the owner's setting.

### CDS-19: Service scaffold

**COMPLETE (2026-10-07; merged in #21, squash `1608eac`, CI run 37639330056; plan Outcome and implementation log in #22).** Implemented to the approved plan (`DOCS/implementation-plans/2026-10-07_cds-19-service-scaffold.md`) after a spike and an owner interview. DR-050: NSwag 14.7.1 C# types and the embedded contract, generated and drift-checked; edge validation with JsonSchema.Net 9.4.0 (400 `/problems/validation` with `errors[]`; 404 outside the contract); only implemented operations mapped, a contract coverage test holding the other 36 as pending. `demo-apps/demoapp001-dotnet-api/` (`global.json` 10.0.401, NUnit 5.0.0 tests, NuGet lock files); `npm run verify` gains two service steps (11); CI sets up .NET from `global.json`. API specification v15. CDS-25 added for the operations themselves, which no Phase 3 item covered (owner's choice).

### CDS-17: Kanban dialect

**COMPLETE (2026-10-07; merged in #14, squash `a15f6a0`, CI run 37597905679; plan Outcome and implementation log in #15). Phase 1 is closed** (brief 7 D1, DR-045). Implemented to the approved plan (`DOCS/implementation-plans/2026-10-07_cds-17-kanban.md`). The summary is now one `auth-table` table per phase. `portfolio-kanban-generator` 1.2.0 is pinned as an exact root devDependency, and builds `credit-dashboard-sut_implementation-kanban_v1.html` (header-only cards, not published). `npm run verify` gains the drift check as its ninth step. CDS-04 was placed in Phase 1 and CDS-11 in Phase 0, where the summary had said "0 or 1"; CDS-18 is now blocked by CDS-17, the order brief 7 set. Backlog v31's header said 09:05Z, written before the clock was read; its commit is from 09:02Z.

**Was:**

Added at onboarding (owner's choice). The summary table above (ID, Item, Phase, Status, Blocked by) matches neither Kanban dialect (`auth-table` needs seven columns with backticked IDs; `risk-block` needs scored risk headings), so the shared generator would build an empty board. Convert when a board is wanted, and set the registry's `backlog_dialect` to match.

### CDS-14: Prism mock

**COMPLETE (2026-10-06; merged in #3, squash `ed63834`; implementation log in #4, `64c8c8f`; plan written to file in #5, `7a08fdf`).** Planned and approved before implementation. A spike showed Prism 5.16.0 serves the contract without its `/api/v1` base path (DR-039), answers malformed requests with 422 where the specification says 400, and must be started with `node` rather than through `npx` and a shell, or it outlives its caller. Delivered: contract v9 (path-parameter examples; Prism server entry), API specification v9 (sections 3, 11), root `package.json` with exact pins, `tools/mock-smoke.mjs`, a CI step. Evidence: 36 of 36 operations pass, and a call without a token gets 401; a planted bad example (`greetingName: ''`) fails the run on exactly `GET /me`; port 4010 is free after both passing and failing runs. **The Phase 1 exit gate is met**: lint clean, every example valid, the mock serves every operation. CDS-15 and CDS-16 remain Phase 1 work outside the gate.

### CDS-15: Generated TypeScript client

**COMPLETE (2026-10-06; merged in #8, squash `81f16be`, CI run 37497743081; registry NeoCognitus70/portfolio-prompts#113, `9b1547f`; plan Outcome and implementation log in #9).** Implemented to the approved plan (`DOCS/implementation-plans/2026-10-06_cds-15-api-client.md`). Delivered: the standalone package `packages/api-client` (DR-043) with committed generated types (2,672 lines), a drift check and strict `tsc` with three negative type cases; `tools/client-smoke.ts` (four typed calls against Prism, all pass); `tools/lib/prism.mjs` shared with the mock smoke; `npm run verify` running eight steps (two installs, six checks), now the single CI step; API specification v10, UI specification v7. Probes: a contract description changed without regenerating fails exactly the client check (verify exits 1) and the restore is byte-identical; removing one `@ts-expect-error` fails `tsc` with TS2741, and making a negative case valid fails it with TS2578; no Prism process and port 4010 free after passing and failing runs. The registry gate is now `npm ci && npm run verify`.

**Unblocked (2026-10-06).** Decision brief 6 decided: the harness is independent of the client (DR-042), and the client is a standalone package with its own lock and scripts (DR-043); a root `npm run verify` runs all five checks and becomes the registry gate. Next: the revised plan for approval, written to file (DR-041).

**Was BLOCKED (2026-10-06) by decision brief 6.** The plan was presented with spike evidence (`openapi-typescript` 7.13.0 generates all 36 operations; strict `tsc` with TypeScript 5.9.3 catches a wrong enum and a wrong type; an `openapi-fetch` 0.17.0 client called the Prism mock under Node 24.18.0). Three decisions are agreed: TypeScript 5.9.3 (the generator requires `^5.x`; revisit when it supports 7), generated types committed with a CI drift check, and a root `npm run verify` that becomes the registry gate. The package layout (npm workspaces or standalone) is deferred to decision brief 6 (#6). The plan is written to `DOCS/implementation-plans/` once fully agreed (DR-041).

### CDS-16: Remaining version pins

**COMPLETE (2026-10-06; merged in #11, squash `b0fbb3f`, CI run 37511724429; plan Outcome and implementation log in #12).** Implemented to the approved plan (`DOCS/implementation-plans/2026-10-06_cds-16-version-pins.md`) after an owner interview. DR-044 resolves the versions now and creates the files when each project is scaffolded: .NET SDK 10.0.401 with `rollForward: latestPatch` (service, Phase 3); `react` and `react-dom` 19.3.0, `vite` 8.3.3, `@vitejs/plugin-react` 6.1.2 and TypeScript 5.9.3, aligned with the client (UI, Phase 4). On scaffold day the latest patch of the same major.minor is taken. Versions were queried live from npm and the .NET releases index, then queried again before implementation, unchanged. The .NET 10 SDK is not yet installed on the owner's machine (8 and 9 only); install before Phase 3. API specification v11, UI specification v8. Backlog v28 and the three specification headers said 18:30Z, written before the clock was read; their commit is from 18:29Z, and the specification headers are corrected (v28's header was replaced by this version). **Every Phase 1 item is complete except CDS-17** (Kanban dialect, owner's timing).

### Process: implementation plans (DR-041)

**Recorded 2026-10-06 (#5, `7a08fdf`).** Every plan is written to `DOCS/implementation-plans/` before implementation, indexed and kept; the CDS-14 plan was recorded after delivery.

### CDS-14 to CDS-16: Phase 1

The README's Phase 1 work that remains after the seed: a Prism mock that serves every operation (the Phase 1 exit gate: lint clean, every example valid, mock serves every operation), the generated client, and the version pins DR-009 defers to each project's creation.

As in the summary table. See README 'SDD workflow' for each phase's exit gate.
