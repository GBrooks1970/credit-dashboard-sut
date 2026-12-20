# Walkthrough — CDS-MAINT-01: Narrow post-closure maintenance (R-01, D6, CDS-C3, CDS-C4, R-03, R-04, R-08)

## Executive Summary

Executed owner-approved Tranche 1 maintenance plan `CDS-MAINT-01 v1` (approved by Gary Brooks on 2026-12-16, Decisions D1–D4 as recommended under `XPS-01 v1`) on branch `maint/cds-maint-01-narrow-maintenance` cut from `main` (`718faa9`). All work is structured in six clean, isolated commits (plan approval first, then isolated dependency remediation, weekly dependency-audit workflow, API/Schemathesis correctness fixes, 11 negative-control gate suites, and documentation reconciliation). All local verification suites, mandatory failing negative controls, and live audits passed. The project's 48-ticket Phase 0–5 Kanban board remains unchanged (`48/48 Done`), and the pull request is opened unmerged for explicit owner merge authority.

---

## 1. Commits Delivered

| Commit | Scope | Summary |
|---|---|---|
| `cd80b65` | Plan approval (Commit 1) | Recorded owner approval of `CDS-MAINT-01 v1` (D1–D4 as recommended) and `_index.md` v39 prior to any code or dependency edits |
| `0e874e8` | `R-01` (isolated deps) | Upgraded `react-router` `8.4.0 -> 8.5.4`, patched `vite` `8.3.4 -> 8.3.7` (`GHSA-p4f5-76q4-ffq7`), and refreshed fixable lockfiles across `demoapp001-react-ui`, `fixtures`, `harness-serenity`, and root `.` (`SCARF_ANALYTICS=false`, non-forcing) |
| `930871d` | `D6` (weekly audit) | Added `.github/workflows/dependency-audit.yml` (Node 24 Action SHAs, `contents: read`, Mondays 06:00 UTC + dispatch + lockfile PR paths), `.github/dependency-audit-policy.json`, fail-closed `tools/check-dependency-audit.mjs`, and 9 tests in `tools/check-dependency-audit.test.mjs` |
| `b0972fe` | `R-03`, `R-04` | Validated `changes`/`searches` override `date` (`yyyy-MM-dd` -> `422`) in `OverridesValidator.cs`; guarded `ContractModel.AsJson` `"number"` against non-finite literals; upgraded `tools/schemathesis_hooks.py` (v2) to resolve `#/` `$ref` and validate `400`/`401`/`422` `application/problem+json` responses; added 12 NUnit and 8 Python tests |
| `bab091f` | `CDS-C3`, `CDS-C4` | Added pure guards and negative-control tests across all 11 checks (`run.mjs`, `report.mjs`, `exit-checks.ts`, `schema-check.mjs`, `semantic-rules.test.ts`, `check-gherkin.py`, `mock-smoke.mjs`, `client-smoke.ts`, `generate-service-contract.mjs`, `packages/api-client/scripts/generate.mjs`, and hardened `.github/workflows/visual-baselines.yml` PNG guard preserving `CDS-48 B-11`); wired root tests into `tools/verify.mjs` (15 steps) |
| Commit 6 | `R-08` (docs & records) | Reconciled `README.md`, `harness-design.md` (v23), `api-specification.md` (v37), `ui-specification.md` (v43), `DOCS/implementation-plans/_index.md` (v40), `CDS-37` plan Outcome/metadata, `DOCS/backlog.md` (v90), `CHANGELOG.md`, implementation log, and this walkthrough |

---

## 2. Verification & Negative-Control Evidence

  - **Dependency audit (`D6` / `R-01`):**
      - Production (`--omit=dev`): `0` across all 5 Node packages; `.NET` NuGet: `0` across all 4 projects.
      - Full (`prod + dev`): `0` in `fixtures`, `packages/api-client`, and `demo-apps/demoapp001-react-ui`; root `.` has `9` (`7` high, `2` moderate — all bounded inside `DR-051` Prism `5.16.0`); `test-harnesses/harness-serenity` has `0` high/critical (`10` moderate `semver` `GHSA-rfgr-cjwv-66j6` chain reported in summary).
      - Evaluator unit tests (`tools/check-dependency-audit.test.mjs`): **9/9 passed**, proving fail-closed rejection of simulated `react-router@8.4.0` prod high, prod low, unexempted high/critical dev advisories, new GHSAs on exempted packages, cross-target exemptions, vulnerable NuGet packages, malformed JSON, `npm audit` errors, missing targets, and `.NET` audit problems.
  - **Edge & fuzzer hardening (`R-03`, `R-04`):**
      - Must-fail before fix: **11 of 12** new `.NET` tests failed (all 6 bad-date overrides returned `204` instead of `422`; `NaN`/`Infinity`/`-Infinity`/`+1`/`.5` threw `JsonReaderException`); pre-fix `preferred_name_conformance` returned `None` silently on corrupted `422` `application/problem+json`.
      - Post-fix: `.NET` **688/688** passed (`239` BusinessRules + `449` Api); Python **12/12** passed (`8` `R-04` + `4` `check-gherkin.py`); live `check:schemathesis` **2,017/2,017** cases passed (`1,294` business + `723` test-control).
  - **Negative controls (`CDS-C3`, `CDS-C4`):**
      - Harness unit tests: **119/119** passed (`107 -> 119`, +12 `CDS-C3` tests) + `tsc --noEmit` clean.
      - Playwright semantic rules (`npm run test:rules`, Chrome): **17/17** passed (`12 -> 17`, covering all 7 rules).
      - Fixtures (`npm --prefix fixtures run check`): **868 checks, 0 failures** + **11/11** tests passed (`7 -> 11`).
      - API client (`npm --prefix packages/api-client run check`): drift current (`2909` lines) + **3/3** drift tests + strict `tsc` clean.
      - Root Node negative tests (`tools/tools-negative.test.mjs`): **5/5** passed (including live `bash` execution of the extracted `visual-baselines.yml` PNG guard against empty, `.txt`, nested-dir, forged-PNG, and valid-PNG temp folders, plus `CDS-48 B-11` structural assertion).
  - **Full verification (`npm run verify` & React UI `check`):**
      - `npm run verify`: **15 of 15 steps passed** (including `60` `@api` Serenity/JS executions and `check:kanban` 48/48 Done).
      - `demoapp001-react-ui` (`npm ci && npm run check` on NTFS): `tsc --noEmit`, **216/216** Vitest tests, **32/32** guard tests, `vite v8.3.7 build` (135 modules, 474 ms), and public-build guard (`0` of `25` markers) passed.

---

## 3. Next Actions

  - Review hosted GitHub Actions PR checks (`CI`, `Visual`, `Dependency audit`) once green on the pull request.
  - Obtain explicit owner merge authority before merging the pull request to `main`.
  - Post-merge (in follow-up close-out): record the merged `main` commit SHA in the plan `Outcome` and private portfolio handover `v23` for the private downstream deployment repository, and update `_index.md` to `implemented`.
