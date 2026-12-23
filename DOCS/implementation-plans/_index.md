---
version: 43
created: 2026-10-14T15:28Z
updated: 2026-12-23T21:50Z
project: credit-dashboard-sut
type: implementation-plan-index
language: en-GB
---

# Implementation plans

Every implementation plan is written to a file here before implementation starts, and kept (DR-041). One row per plan. Format: [`DOCS/templates/implementation-plan.template.md`](../templates/implementation-plan.template.md).

| Plan | Item | Presented | Status | Delivered |
|---|---|---|---|---|
| [CDS-MAINT-02 parse5 and axios advisories v1](2026-12-23_cds-maint-02-parse5-axios-advisories.md) | CDS-MAINT-02 | 2026-12-23 | implemented, approved by the project owner on 2026-12-23 (v1, D1 (a), D2 (a)). Project remains closed. | 2026-12-23 via [PR #159](https://github.com/GBrooks1970/credit-dashboard-sut/pull/159) (`7655a02`); `CI` run `51442855069`, `Visual` run `51442855005` and `Dependency audit` run `51442871366` passed |
| [CDS-MAINT-01 narrow post-closure maintenance v1](2026-12-15_cds-maint-01-narrow-maintenance.md) | CDS-MAINT-01 (`R-01`, `D6`, `CDS-C3`, `CDS-C4`, `R-03`, `R-04`, `R-08`) | 2026-12-15 | implemented (approved by Gary Brooks on 2026-12-16, v1, D1 to D4 as recommended under XPS-01). Project returns to closed. | 2026-12-21 via [PR #156](https://github.com/GBrooks1970/credit-dashboard-sut/pull/156) (`3f4b974`); `CI` run `50840782380` & `Visual` run `50840782485` passed |
| [CDS-C1 and CDS-C2 empty-input gates v1](2026-12-14_cds-c1-c2-empty-input-gates.md) | CDS-C1, CDS-C2 | 2026-12-14 | implemented, approved by the project owner on 2026-12-14 (D1 to D5 as recommended) as a scoped exception. Project remains closed. | #152, `67f2087`; #153, `1ca9de9` |
| [Standalone documentation workflow v1](2026-12-08_lifecycle-pilots-workflow.md) | LIFECYCLE-PILOTS | 2026-12-08 | implemented within the approved documentation scope. Project remains closed. | [PR 147](https://github.com/GBrooks1970/credit-dashboard-sut/pull/147) merged 2026-12-08 at `8e1f44d`. [Main CI passed](https://github.com/GBrooks1970/credit-dashboard-sut/actions/runs/48107524188). |
| [`2026-10-05_cds-14-prism-mock.md`](2026-10-05_cds-14-prism-mock.md) | CDS-14 Prism mock serves every operation | 2026-10-05 | implemented (recorded after delivery) | #3, `ed63834` |
| [`2026-10-06_cds-15-api-client.md`](2026-10-06_cds-15-api-client.md) | CDS-15 Generated TypeScript client | 2026-10-06 | implemented | #8, `81f16be` |
| [`2026-10-06_cds-16-version-pins.md`](2026-10-06_cds-16-version-pins.md) | CDS-16 Resolve and record the remaining version pins | 2026-10-06 | implemented | #11, `b0fbb3f` |
| [`2026-10-07_cds-17-kanban.md`](2026-10-07_cds-17-kanban.md) | CDS-17 auth-table backlog, Kanban board and Phase 1 closure | 2026-10-07 | implemented | #14, `a15f6a0` |
| [`2026-10-07_cds-18-behaviour-re-review.md`](2026-10-07_cds-18-behaviour-re-review.md) | CDS-18 Independent re-review of Phase 2 behaviour; Phase 2 gate | 2026-10-07 | implemented | #16 to #18, `2746a82` |
| [`2026-10-07_cds-18-fixes-addendum.md`](2026-10-07_cds-18-fixes-addendum.md) | CDS-18 fixes addendum: review findings fixed before the Phase 2 gate | 2026-10-07 | implemented | #16, `dca26ce` |
| [`2026-10-07_cds-18-fixes-addendum-2.md`](2026-10-07_cds-18-fixes-addendum-2.md) | CDS-18 fixes addendum 2: confirmation-pass fixes and a scoped third pass | 2026-10-07 | implemented | #17, #18 |
| [`2026-10-07_cds-19-service-scaffold.md`](2026-10-07_cds-19-service-scaffold.md) | CDS-19 Phase 3 service scaffold: contract types, edge validation, coverage gate | 2026-10-07 | implemented | #21, `1608eac` |
| [`2026-10-07_cds-20-business-rules-library.md`](2026-10-07_cds-20-business-rules-library.md) | CDS-20 Business-rules library with NUnit tests tagged by BR ID | 2026-10-07 | implemented | #26, `7440527`; #27, `b220898` |
| [`2026-10-08_cds-21-test-control.md`](2026-10-08_cds-21-test-control.md) | CDS-21 Test-control endpoints | 2026-10-08 | implemented | #29, `3dfdcaa`; #31, `643e131` |
| [`2026-10-08_cds-27-profile-rules.md`](2026-10-08_cds-27-profile-rules.md) | CDS-27 Profile rules library | 2026-10-08 | implemented | #29, `3dfdcaa`; #30, `4f04d7a` |
| [`2026-10-08_cds-25-serve-operations.md`](2026-10-08_cds-25-serve-operations.md) | CDS-25 Serve the 29 business operations | 2026-10-08 | implemented | #33 to #41; last squash `4128ff0` |
| [`2026-10-08_cds-23-schemathesis.md`](2026-10-08_cds-23-schemathesis.md) | CDS-23 Schemathesis pinned and clean | 2026-10-08 | implemented | #44, `b0884bb`; #45, `3119f4a` |
| [`2026-10-08_cds-22-serenity-harness.md`](2026-10-08_cds-22-serenity-harness.md) | CDS-22 The Serenity/JS harness | 2026-10-08 | implemented | #47, `920441e`; #48, `2b919b9`; #49, `beda9c4`; #50, `c772b8d`; H4 with the records |
| [`2026-10-10_cds-28-detailupdate-per-field.md`](2026-10-10_cds-28-detailupdate-per-field.md) | CDS-28 Contract v16, DetailUpdate per field | 2026-10-10 | implemented | #54, `fa00b2f`; #56, `222af98` |
| [`2026-10-11_cds-30-publish-kanban-board.md`](2026-10-11_cds-30-publish-kanban-board.md) | CDS-30 Publish the Kanban board on Pages | 2026-10-11 | implemented | #59, `6079496` |
| [`2026-10-12_cds-24-review-notes.md`](2026-10-12_cds-24-review-notes.md) | CDS-24 The remaining CDS-18 review Notes | 2026-10-12 | implemented | #61, `fdfc682` |
| [`2026-10-12_cds-29-phase-4-ui.md`](2026-10-12_cds-29-phase-4-ui.md) | CDS-29 Phase 4 plan, the React UI | 2026-10-12 | implemented | 2026-10-13 (CDS-31 to CDS-36, #64 to #69) |
| [`2026-10-14_cds-37-phase-5-defects-and-evidence.md`](2026-10-14_cds-37-phase-5-defects-and-evidence.md) | CDS-37 Phase 5 plan, defects and evidence | 2026-10-14 | implemented | 2026-10-20 (CDS-39 to CDS-45, #73 to #127, DR-067) |
| [`2026-10-14_cds-38-independent-review.md`](2026-10-14_cds-38-independent-review.md) | CDS-38 Independent review of the Phase 3 service, the harness and the Phase 4 UI | 2026-10-14 | delivered 2026-10-18 | outcome appended |
| [`2026-10-15_cds-38-fixes.md`](2026-10-15_cds-38-fixes.md) | CDS-38 Fixes for the signed-off review findings | 2026-10-15 | delivered 2026-10-18 | outcome appended |
| [`2026-10-16_cds-38-confirmation-pass.md`](2026-10-16_cds-38-confirmation-pass.md) | CDS-38 F11 The confirmation pass | 2026-10-16 | delivered 2026-10-17 | outcome appended |
| [`2026-10-16_cds-38-confirmation-fixes.md`](2026-10-16_cds-38-confirmation-fixes.md) | CDS-38 F11a to F11f Fixes from the confirmation pass | 2026-10-16 | delivered 2026-10-18 | outcome appended |
| [`2026-10-18_cds-41-ui-display-flags.md`](2026-10-18_cds-41-ui-display-flags.md) | CDS-41 P3 The eleven UI display and semantics flags | 2026-10-18 | implemented | #103, #104, #105 (`eee78fa`) |
| [`2026-10-18_cds-42-ui-behaviour-flags.md`](2026-10-18_cds-42-ui-behaviour-flags.md) | CDS-42 P4 The eleven remaining behaviour flags | 2026-10-18 | implemented | #108, #109, #110 (`8f3c3fb`) |
| [`2026-10-19_cds-43-visual-regression.md`](2026-10-19_cds-43-visual-regression.md) | CDS-43 P5 Visual regression | 2026-10-19 | implemented | #113, #114, #115 (`3009bf0`) |
| [`2026-10-20_cds-46-flag-proof-reset.md`](2026-10-20_cds-46-flag-proof-reset.md) | CDS-46 The flag proof's reset call crashed on a dropped connection | 2026-10-20 | implemented | #117 (`3860187`) |
| [`2026-10-20_cds-44-serenity-report.md`](2026-10-20_cds-44-serenity-report.md) | CDS-44 P6 The published Serenity report | 2026-10-20 | implemented | #119, #120, #121 (`3bdeefe`) |
| [`2026-10-20_cds-45-phase-5-exit.md`](2026-10-20_cds-45-phase-5-exit.md) | CDS-45 P7 The Phase 5 exit | 2026-10-20 | implemented | #124, #125, #127, gate record DR-067 |
| [`2026-10-21_cds-47-serenity-json-switch.md`](2026-10-21_cds-47-serenity-json-switch.md) | CDS-47 Only a whole run writes the Serenity JSON | 2026-10-20 | implemented | #127 |
| [`2026-10-21_cds-48-phase-5-review.md`](2026-10-21_cds-48-phase-5-review.md) | CDS-48 Independent review of the Phase 5 additions | 2026-10-22 | implemented | #129 to #131; confirmation pass #139 |
| [`2026-10-22_cds-48-fixes.md`](2026-10-22_cds-48-fixes.md) | CDS-48 The fixes from the Phase 5 review | 2026-10-22 | implemented | #132 to #138 |
| [`2026-10-23_cds-48-round-2-fixes.md`](2026-10-23_cds-48-round-2-fixes.md) | CDS-48 Round 2: the fixes after the confirmation pass | 2026-10-23 | implemented | #139 to #142 |
