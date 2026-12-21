# CDS-MAINT-01: Narrow post-closure maintenance (R-01, D6, CDS-C3, CDS-C4, R-03, R-04, R-08) — 2026-12-16

## Session Summary

Reopened `credit-dashboard-sut` briefly under owner-approved plan [`2026-12-15_cds-maint-01-narrow-maintenance.md`](../implementation-plans/2026-12-15_cds-maint-01-narrow-maintenance.md) (approved by Gary Brooks on 2026-12-16, Decisions D1–D4 as recommended under portfolio umbrella plan `XPS-01 v1`). Cleared live production and dev security advisories (`R-01`), added a weekly scheduled read-only dependency-audit workflow (`D6`), hardened override date validation and edge number parsing (`R-03`), extended the Schemathesis `PATCH /me/profile/preferred-name` hook to resolve `$ref` and validate `application/problem+json` responses (`R-04`), added missing/empty/bad-input negative controls across all 11 remaining checks (`CDS-C3`, `CDS-C4`), and reconciled documentation drift (`R-08`). All 48 Phase 0–5 Kanban items remain Done and unchanged; the project returns to closed upon verified merge and handover `v23`.

---

## Objectives

1. ✅ Commit owner approval of `CDS-MAINT-01 v1` and `_index.md` before any code or lockfile change (`cd80b65`).
2. ✅ `R-01`: Isolated dependency/lockfile commit (`0e874e8`) upgrading `react-router` `8.4.0 -> 8.5.4`, patching `vite` `8.3.4 -> 8.3.7` (for newly disclosed CRITICAL `GHSA-p4f5-76q4-ffq7`), and refreshing fixable lockfiles across 4 Node packages (`SCARF_ANALYTICS=false`, non-forcing).
3. ✅ `D6`: Weekly read-only `.github/workflows/dependency-audit.yml` (Node 24 Action SHAs), `.github/dependency-audit-policy.json`, fail-closed `tools/check-dependency-audit.mjs`, and 9 unit/negative tests (`930871d`).
4. ✅ `R-03` & `R-04`: Override `changes`/`searches` date validation (`422`), `ContractModel.AsJson` finite-number guard, and `tools/schemathesis_hooks.py` v2 `$ref` + `application/problem+json` validation, with must-fail controls verified first (`b0972fe`).
5. ✅ `CDS-C3` & `CDS-C4`: Extracted pure guards and added negative-control tests across all 11 checks, hardened `.github/workflows/visual-baselines.yml` PNG guard while preserving `CDS-48 B-11`, and wired root tests into `tools/verify.mjs` (`bab091f`).
6. ✅ `R-08`: Reconciled `README.md`, `harness-design.md` (v23), `api-specification.md` (v37), `ui-specification.md` (v43), `DOCS/implementation-plans/_index.md` (v40), `CDS-37` delivery metadata, `DOCS/backlog.md` (v90), `CHANGELOG.md`, this log, and the walkthrough.

---

## Empirical Must-Fail Controls & Verification Results

### Mandatory failing negative controls (captured pre-fix vs post-fix)

| Control | Scope | Pre-fix observation | Post-fix result |
|---|---|---|---|
| **Control 1 (`D6` / `R-01`)** | `tools/check-dependency-audit.test.mjs` & live audit | Simulated `react-router@8.4.0` prod high, `packages/api-client` prod low, `harness-serenity` `follow-redirects` dev high, `react-ui` `vite` dev critical, new GHSA on `lodash`, cross-target `lodash`, vulnerable NuGet `System.Text.Json`, malformed JSON, `ENOAUDIT`, missing target, and `NU1900` dotnet problem | All 9 evaluator tests pass (each negative case fails closed and names target/package/advisory); live `check-dependency-audit.mjs` passes with `0` policy breaches |
| **Control 2 (`R-03`)** | `ParsingAndClockTests` & `EdgeValidationTests` | Filtered run of 12 new NUnit tests failed **11 of 12** pre-fix: all 6 `changes`/`searches` bad-date overrides returned `204 NoContent` instead of `422`; `AsJson("NaN"/"Infinity"/"-Infinity"/"+1"/".5", "number")` threw `JsonReaderException` | **12 of 12** pass; full `.NET` suite **688 passed, 0 failed** (239 BusinessRules + 449 Api) |
| **Control 3 (`R-04`)** | `tools/schemathesis_hooks.py` | Direct probe passing corrupted `422` `application/problem+json` (`{"status": 422}`, missing `type`/`title`) to pre-fix `preferred_name_conformance` returned `None` silently | Raises `AssertionError` naming status `422`; all 8 `PreferredNameConformanceTests` pass; live `check:schemathesis` passes (`1294 + 723 = 2017` cases, `0` failures) |
| **Control 4 (`CDS-C3`)** | `run-guards.mjs`, `report-gather.mjs`, `exit/guards.ts` | Pre-fix `scripts/report.mjs` succeeded with `0 Serenity JSON files gathered` when profile folders existed with `0` `.json` files; `scripts/run.mjs` built UI/service before checking missing feature files | **12 new harness unit tests** pass (harness unit tests `107 -> 119`); `gatherSerenityJson` fails closed on empty profile folders; `scripts/run.mjs api does/not-exist` exits `1` immediately |
| **Control 5 (`CDS-C4`)** | All 8 consistency & contract checks | Pre-fix `visual-baselines.yml` PNG guard had no `nullglob` zero-file or nested-directory check; 5 semantic rules had no browser negative-control test; 6 other checks had no bad-input unit tests | All 8 checks covered: `fixtures` (`11/11` tests, `868` checks), `semantic-rules.test.ts` (`12 -> 17` Chrome browser tests), `check-gherkin.py` (`4` tests), `mock-smoke` / `client-smoke` / `contract-drift` / extracted `bash` `visual-baselines.yml` PNG guard (`5` tests), `api-client` drift (`3/3` tests) |

### Post-fix live dependency audit (`2026-12-20`)

| Ecosystem | Target | Production (`--omit=dev`) | Full (`prod + dev`) | Exempted (`DR-051`) | Status |
|---|---|---|---|---|---|
| Node | `.` | `0` | `9` (`7` high, `2` moderate — all Prism `5.16.0` tree) | `7` | PASS |
| Node | `fixtures` | `0` | `0` | `0` | PASS |
| Node | `packages/api-client` | `0` | `0` | `0` | PASS |
| Node | `demo-apps/demoapp001-react-ui` | `0` | `0` | `0` | PASS |
| Node | `test-harnesses/harness-serenity` | `0` | `10` (`0` high/critical, `10` moderate `semver` chain) | `0` | PASS |
| `.NET` | `demo-apps/demoapp001-dotnet-api/CreditDashboard.sln` | `0` across 4 projects | n/a | `0` | PASS |

### Local verification summary

| Suite / Command | Result |
|---|---|
| `SCARF_ANALYTICS=false npm run verify` | **15 of 15 steps passed** (contract lint, fixtures 868 checks + 11 tests, Gherkin 23 files/77 scenarios/15 BR, mock smoke 36/36 + 401, api-client drift + 3 tests + `tsc`, client smoke 4/4, service contract drift 1940 lines, `.NET` 239 + 449 = 688 tests, Schemathesis 1294 + 723 = 2017 cases, harness `typecheck` + 119 unit tests + 60 `@api` executions, root 14 Node + 12 Python negative tests, Kanban 48/48 Done) |
| `demo-apps/demoapp001-react-ui` `npm ci && npm run check` (NTFS) | **PASS**: `tsc --noEmit`, **216/216** Vitest tests, **32/32** public-build guard tests, `vite v8.3.7 build` (135 modules, 474 ms), public-build guard (0 of 25 markers) |
| `npm --prefix test-harnesses/harness-serenity run test:rules` (Chrome) | **17/17** Playwright semantic-rules tests passed (6.98 s) |
| `node --test tools/check-dependency-audit.test.mjs && node tools/check-dependency-audit.mjs --out .results/audit` | **9/9** unit tests passed; live audit **PASS** (0 policy breaches, 0 warnings) |

---

## Differences & Empirical Notes

  - **Live advisory delta between 2026-12-15 plan and execution (`2026-12-16` / `2026-12-20`):**
      - A newly disclosed CRITICAL dev advisory (`GHSA-p4f5-76q4-ffq7`, `vite >=8.3.0 <8.3.7`) affected `demo-apps/demoapp001-react-ui`. Patching `"vite": "8.3.4"` to `"vite": "8.3.7"` (non-breaking patch in `8.3.x`) inside isolated commit `0e874e8` cleared it completely (`0` prod, `0` full) with all 216 Vitest tests and production build green.
      - A newly disclosed moderate advisory (`GHSA-rfgr-cjwv-66j6`, `semver >=7.0.0 <7.8.6`) affected `postman-collection` in root `.` (bringing root Prism dev count from `8` to `9`: `7` high, `2` moderate) and `@cucumber/cucumber@13.3.0` / `@serenity-js/core@3.49.0` in `test-harnesses/harness-serenity` (`10` moderate entries, unfixable without breaking downgrade to `@cucumber/cucumber@7.3.2`). Under owner-approved Decision D2 option `(a)` (`devBlockAtOrAbove: "high"`), moderate dev advisories are reported transparently in the audit summary without blocking CI.
  - **Schemathesis `TRACE` coverage method:** Live Schemathesis coverage sends `TRACE /me/profile/preferred-name` with `case.operation.method == 'PATCH'` and `case.method == 'TRACE'`, receiving the expected `405 Method Not Allowed`. `preferred_name_conformance` checks `(getattr(case, 'method', None) or case.operation.method).lower()` so unsupported-method coverage probes remain handled by Schemathesis's own check while every `PATCH` response (`200`, `400`, `401`, `422`, or any unexpected status) is strictly validated.
  - **Local FAT32 `F:` symlink constraint:** `demo-apps/demoapp001-react-ui` references `"file:../../packages/api-client"`, which requires symlinks unsupported on FAT32 `F:`. Full `npm ci && npm run check` for `demoapp001-react-ui` was verified locally on an NTFS temp copy (216/216 Vitest + 32/32 guard + `vite build`) and runs natively on Linux ext4 in hosted CI.
  - **Private downstream deployment repository:** Zero private repository names appear in any added or modified file. The post-merge `main` commit SHA will be recorded in the plan Outcome and private portfolio handover `v23` after owner merge.

---

## Lessons Learned

  - Running live Schemathesis immediately after tightening a custom hook catches coverage-phase nuances (like `case.method = 'TRACE'` on a `PATCH` operation) that unit tests alone may not anticipate.
  - Avoiding `shell: true` with `spawnSync` (invoking `npm-cli.js` directly under `process.execPath` on Windows and `npm` directly on POSIX) eliminates Node 24's `DEP0190` warning and removes shell-quoting fragility.
  - Checking live advisories on the exact day of execution catches newly disclosed advisories (`vite` CRITICAL, `semver` moderate) before opening a PR against a strict audit workflow.
