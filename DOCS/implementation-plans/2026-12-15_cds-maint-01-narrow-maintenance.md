---
version: 1
created: 2026-12-15T20:14Z
updated: 2026-12-21T16:33Z
project: credit-dashboard-sut
type: implementation-plan
item: CDS-MAINT-01
status: implemented
approved: "2026-12-16"
approved-by: Gary Brooks
merge-authority: owner
delivered: "2026-12-21"
delivered-by: Antigravity under Gary Brooks authority
pull-request: https://github.com/GBrooks1970/credit-dashboard-sut/pull/156
merge-commit: 3f4b9749dbb267ae703c0ad3aa01439f24835e7f
language: en-GB
---

# Implementation plan: CDS-MAINT-01 - Narrow post-closure maintenance (R-01, D6, CDS-C3, CDS-C4, R-03, R-04, R-08)

**Goal.** Reopen `credit-dashboard-sut` briefly for one bounded maintenance pull request under approved portfolio umbrella plan `XPS-01 v1` (Decisions D1, D2, D6 and D9) to clear the live HIGH production dependency advisory in `react-router` (`R-01`), add a uniform weekly scheduled dependency-audit workflow (`D6`), deliver the remaining post-closure negative-control candidates (`CDS-C3` and `CDS-C4`), close the two remaining edge/fuzzer correctness gaps (`R-03` and `R-04`), and reconcile the remaining documentation and metadata drift (`R-08`), then return the project to its closed state with an updated paired handover (`v23`) and recorded commit SHA for the private downstream deployment repository.

  - **In scope:**
      - `R-01`: Bump `react-router` from `8.4.0` to `8.5.4` in `demo-apps/demoapp001-react-ui/package.json`; refresh fixable lockfile advisories (without `--force`) across `demo-apps/demoapp001-react-ui`, `test-harnesses/harness-serenity`, `fixtures`, and root `.`; confirm `packages/api-client` and `.NET` remain at `0`; update `README.md` audit claims accurately; record the post-merge `main` commit SHA for the private downstream deployment repository.
      - `XPS-01 D6`: Add a weekly scheduled, read-only dependency-audit workflow (`.github/workflows/dependency-audit.yml`), policy file (`.github/dependency-audit-policy.json`), and unit-tested evaluator (`tools/check-dependency-audit.mjs`, `tools/check-dependency-audit.test.mjs`) modelled on the Sudoku weekly audit pattern, covering all five Node lockfiles and the `.NET` solution.
      - `CDS-C3` (remaining P-15 negative controls): Add missing/empty-input tests for the three evidence gates in `test-harnesses/harness-serenity`: `scripts/run.mjs`, `scripts/report.mjs`, and `src/exit/exit-checks.ts`.
      - `CDS-C4` (remaining P-15 negative controls): Add bad-input tests for all eight consistency and contract checks named in `DOCS/backlog.md`: `fixtures/schema-check.mjs`, the untested rules of `src/exit/semantic-rules.ts`, `tools/check-gherkin.py`, `tools/mock-smoke.mjs`, `tools/client-smoke.ts`, `tools/generate-service-contract.mjs --check`, `packages/api-client/scripts/generate.mjs --check`, and the PNG guard in `.github/workflows/visual-baselines.yml`.
      - `R-03`: Validate `date` (`yyyy-MM-dd`) on `changes` and `searches` overrides in `OverridesValidator.cs` so malformed override dates return `422` instead of causing HTTP `500` on report reads, harden `ContractModel.AsJson` `"number"` handling against `NaN`/`Infinity`/`+1`/`.5`, and add NUnit regression tests.
      - `R-04`: Resolve `$ref` response objects and validate `application/problem+json` error responses (`400`, `401`, `422`) in `tools/schemathesis_hooks.py` for `PATCH /me/profile/preferred-name`, with Python unit and negative tests.
      - `R-08`: Reconcile remaining metadata drift in `DOCS/implementation-plans/_index.md` (`CDS-29`, `CDS-37`), `DOCS/implementation-plans/2026-10-14_cds-37-phase-5-defects-and-evidence.md` (delivery metadata/Outcome note), `DOCS/.design/harness-design.md`, `README.md` (including candid descriptions of unchanged `R-05` and `R-06` boundaries and Phase 5 image count clarification), `DOCS/.design/api-specification.md`, `DOCS/.design/ui-specification.md`, `DOCS/backlog.md`, and `CHANGELOG.md`.
  - **Out of scope (explicit exclusions):**
      - `CDS-C1` and `CDS-C2` (already delivered and verified on `main` in PR #153 `1ca9de9` and PR #154 `0107bc7`).
      - Draft PR #148 (`LIFECYCLE-PILOTS`) and `XPS-01 T0-A` (already merged on `main` as `8304f5a` and `718faa9`).
      - `R-05` (removing or wiring the unused NSwag-generated `Contract.g.cs` DTOs): explicitly excluded per `XPS-01` D9 narrow-maintenance scope; `README.md` will describe actual usage candidly.
      - `R-06` (refactoring `harness-serenity` to add Screenplay `Task`, `Question`, and UI `Target` layers): explicitly excluded per `XPS-01` D9 narrow-maintenance scope; `README.md` and `DOCS/.design/harness-design.md` will describe current Actor/Ability usage candidly.
      - `R-07`, `R-09`, and `R-10` (broader CI caching/canary/deploy-gating refactors, `ChangeMobile` lock / `TokenStore` eviction / `DebugPage` fallback, and local `WebApplicationFactory` / Vitest speed refactors): outside the authorised `XPS-01` D9 narrow-maintenance scope.
      - Previously deferred scope under `DR-067 D2`: stretch profile pages (address, employment, finances), container image / `Dockerfile`, and deferred Phase 5 review items (`A-22`, `R2-B-13`, `R2-B-17`, `R2-B-19`, process-group kill, semantic-rule misses, repository settings).
      - Immutable historical artefacts (`DOCS/implementation-logs/`, `DOCS/walkthroughs/`, prior `.review/` folders, except if the owner explicitly selects Decision D3 option (b)).
  - **Acceptance criteria:**
      - `npm audit --package-lock-only --omit=dev` exits `0` (`0` vulnerabilities) across all five Node packages; `dotnet list demo-apps/demoapp001-dotnet-api/CreditDashboard.sln package --vulnerable --include-transitive` reports `0` across all four `.NET` projects; full `npm audit --package-lock-only` reports `0` in `fixtures`, `packages/api-client`, `demo-apps/demoapp001-react-ui`, and `test-harnesses/harness-serenity`, and only the `8` bounded `DR-051` Prism `5.16.0` dev-only findings (`7` high, `1` moderate) at root.
      - Every new negative-control test (`D6`, `CDS-C3`, `CDS-C4`, `R-03`, `R-04`) fails against pre-fix code (must-fail evidence captured) and passes after implementation.
      - All local checks (`npm ci && npm run verify`, `npm run check:ui`, `npm run check:kanban`, dependency-audit evaluator and tests, Python and Node negative-control tests) pass.
      - All hosted CI workflows on the PR pass (`CI`: `specification`, `ui`, `flags` at 30 of 30 caught, `report`, `site`; `Visual`: 34 images on `ubuntu-24.04`; `Dependency audit`: green on PR trigger).
      - `README.md`, `DOCS/backlog.md`, `DOCS/implementation-plans/_index.md`, `DOCS/.design/harness-design.md`, and the API/UI specification tables hold zero contradictions with live repository state.
      - Zero occurrences of any hidden private repository name appear in any added or modified file in this public repository.

## Evidence gathered before planning

All checks below ran read-only on 2026-12-15 against `credit-dashboard-sut` `main` at `718faa9` (`718faa9a4951ebb19f1fe00a92206472eabca6b7`) with local toolchain Node `v24.18.0`, Python `3.13.1`, and .NET SDK `10.0.405`. Nothing in the repository was modified during evidence gathering; `git status --short` was empty and `gh pr list --state open --repo GBrooks1970/credit-dashboard-sut` returned `0` open pull requests.

### Concurrent-merge delta verified since the 2026-12-13 review (`605494c`)

| Merged PR | Commit | Merged (UTC) | What already landed on `main` | Consequence for `CDS-MAINT-01` |
|---|---|---|---|---|
| #148 | `8304f5a` | 2026-12-14 20:12 | Reconciled `LIFECYCLE-PILOTS` delivery in `2026-12-08_lifecycle-pilots-workflow.md` and `_index.md` | Already done; excluded from this plan |
| #152 | `67f2087` | 2026-12-14 20:34 | Approved plan `2026-12-14_cds-c1-c2-empty-input-gates.md` (v1) and `_index.md` v37 | Already done; establishes local post-closure style |
| #153 | `1ca9de9` | 2026-12-14 20:34 | Delivered `CDS-C1` (`proofProblems` in `src/flags/verdict.ts`) and `CDS-C2` (`reportProblems` in `src/report/checks.ts`); harness unit tests `97 -> 107` passing; `DOCS/backlog.md` v88; `CHANGELOG.md`; log and walkthrough; `main` CI `49386471860` and Visual `49386471754` green (`30/30` flags) | `CDS-C1` and `CDS-C2` already done; do NOT re-plan them; scope only `CDS-C3` and `CDS-C4` |
| #154 | `0107bc7` | 2026-12-14 21:32 | Recorded `CDS-C1`/`CDS-C2` Outcome (`v2`), `_index.md` v38, and `DOCS/backlog.md` v89 (aligning YAML `version: 89` with prose `Version: 89`, `2026-12-14`, and all 4 candidates) | Backlog v86/v87 header contradiction already resolved; only `CDS-29`/`CDS-37` in `_index.md`, `harness-design.md`, `README.md`, and spec `Proposed` rows remain in `R-08` |
| #155 | `718faa9` | 2026-12-15 15:45 | Redacted hidden private repository name in `.review/CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z/01_EXECUTIVE_SUMMARY.md` (`XPS-01 T0-A`) | Already done; note 5 other sub-files in `.review/` still hold 7 references (put to owner as Decision D3) |

### Live read-only dependency audit (`2026-12-15T20:11Z` at `718faa9`)

| Package / Target | Prod (`--omit=dev`) | Full (`--package-lock-only` / NuGet) | Live advisories and fix availability |
|---|---|---|---|
| Root (`.`) | `0` (devDeps only) | `11` (`7` high, `4` moderate) | Fixable via `npm audit fix`: `fast-uri` (mod), `fast-xml-parser` (mod), `qs` (mod). Unfixable without breaking `@stoplight/prism-cli@5.6.0` downgrade (`DR-051`): `@faker-js/faker`, `lodash`, `postman-collection`, `@stoplight/http-spec`, `@stoplight/prism-http`, `@stoplight/prism-http-server`, `@stoplight/prism-cli` (7 high), `uuid` (1 mod) |
| `fixtures` | `0` | `1` (`1` moderate) | `fast-uri` (`3.0.0 - 3.1.8`, 4 GHSAs); fixable via `npm audit fix` |
| `packages/api-client` | `0` | `0` | Clean; no lockfile change needed |
| `demo-apps/demoapp001-react-ui` | **`1` (`1` high)** | `2` (`2` high) | **Prod (`R-01`):** direct pin `react-router@8.4.0` (`GHSA-2rq8-3rm6-2w8f`, `GHSA-qhgm-jj2j-75wj`, fixed in `8.5.4`, non-breaking). **Dev:** transitive `undici` (`8.0.0 - 8.12.1`, 8 GHSAs), fixable via `npm audit fix` |
| `test-harnesses/harness-serenity` | `0` | `2` (`1` high, `1` moderate) | `follow-redirects` (`1.16.0 - 1.16.1`, `GHSA-mrwp-f3q8-3g9p`, high) and `fast-uri` (mod); both fixable via `npm audit fix` |
| `demo-apps/demoapp001-dotnet-api/CreditDashboard.sln` | `0` | `0` | `dotnet list demo-apps/demoapp001-dotnet-api/CreditDashboard.sln package --vulnerable --include-transitive`: zero vulnerable packages across all 4 projects |

### Additional read-only source findings

| Finding | Consequence for the plan |
|---|---|
| `npm view react-router@8.5.4 peerDependencies` returns `react >=19.2.7`, `react-dom >=19.2.7`, `@types/react >=19.2.0`, `@types/react-dom >=19.2.0`; UI pins are `19.3.0` and `19.2.0` | Upgrading `react-router` `8.4.0 -> 8.5.4` is fully peer-compatible with zero React/TypeScript pin churn |
| `OverridesValidator.cs` validates `openedDate`, `closedDate`, `lastUpdated` on `accounts` (`R2-A-03`) but never checks `date` on `changes` or `searches`; `Report.cs` line 51 calls `DateOnly.Parse` unconditionally in `Overview`, `Changes`, and `Searches` | Must validate `date` (`yyyy-MM-dd`) on every `changes` and `searches` item in `OverridesValidator.cs` and add negative API tests in `ParsingAndClockTests.cs` |
| `ContractModel.cs` line 206 parses `"number"` via `double.TryParse` and passes raw text to `JsonDocument.Parse`, which throws `JsonException` on `"NaN"`, `"Infinity"`, `"-Infinity"`, `"+1"`, `".5"` | Require `double.IsFinite(d)` and serialise `d` via `JsonSerializer.Serialize(d)` + add direct unit tests in `EdgeValidationTests.cs` |
| `tools/schemathesis_hooks.py` lines 40-43 neither resolves `$ref` (`#/components/responses/*`) nor checks `application/problem+json`, so `400`, `401`, and `422` responses on `PATCH /me/profile/preferred-name` are never schema-checked | Add internal `#/` `$ref` resolution and media-type matching (`application/json`, `application/problem+json`) with an extracted testable validator and Python unit/negative tests |
| `test-harnesses/harness-serenity/scripts/run.mjs` is executed by plain `node` (not `tsx`) and builds the UI/service before checking missing feature files (lines 142-149); `report.mjs` checks missing folders and duplicate names but does not reject an existing folder with `0` `.json` files | Keep extracted `run.mjs` and `report.mjs` guard helpers as plain `.mjs` modules so plain `node` imports them; validate missing feature paths before building services; fail closed when a profile report folder holds zero `.json` files |
| `test-harnesses/harness-serenity/src/exit/semantic-rules.test.ts` covers `progress-value-matches-text` (draw width), `progress-name-matches-value`, and `chart-table-has-values`, but has zero bad-input cases for `no-placeholder-names`, `no-button-with-href`, `decorative-image-empty-alt`, `form-controls-follow-text-size`, or missing/mismatched adjacent bar percentage text | Add Playwright browser bad-input and clean-control cases for every untested rule in `semantic-rules.test.ts` |
| `.github/workflows/visual-baselines.yml` enforces a strict two-job security boundary (`CDS-48 B-11`): `push` holds `contents: write` and deliberately runs zero project code or Node installs; however its `for image in "$IMAGES"/*.png` loop does not guard against an empty directory (`0` PNG files) or nested subdirectories | Preserve `CDS-48 B-11` strictly: keep the `push` guard inline POSIX shell only (adding an explicit empty-glob / nested-path fail-closed check), and add a negative-control test that verifies the exact workflow guard shell logic against empty, non-PNG, and forged-extension temp folders |
| `DOCS/implementation-plans/_index.md` lines 35-36 still show `CDS-29` (`approved` / `U1 in review`) and `CDS-37` (`approved` / `P1 next`); `DOCS/.design/harness-design.md` still shows `status: draft`, `32` `@api` scenarios (`59` executions), and `Serenity/JS 3.48.1`; `README.md` lines 75, 76, 101, 133 and API/UI spec architecture tables hold stale status/audit claims | Reconcile all remaining `R-08` metadata drift cleanly inside this PR without altering Phase 0-5 Kanban tables |

## Proposed design

### 1. Dependency remediation (`R-01`)

  - **UI runtime and dev fix:** Pin `"react-router": "8.5.4"` in `demo-apps/demoapp001-react-ui/package.json` and run `npm install --package-lock-only` followed by `npm audit fix` (never `--force`, with `SCARF_ANALYTICS=false`) inside `demo-apps/demoapp001-react-ui/` to upgrade `react-router` and transitive `undici`. Expected result: `0` production, `0` full.
  - **Harness, fixtures, and root lockfile refresh:** Run `npm audit fix` (without `--force`, `SCARF_ANALYTICS=false`) in `test-harnesses/harness-serenity/` (clears `follow-redirects` and `fast-uri` -> `0`/`0`), `fixtures/` (clears `fast-uri` -> `0`/`0`), and root `.` (clears `fast-uri`, `fast-xml-parser`, and `qs` -> `0` prod, `8` `DR-051` Prism-only dev findings: `7` high, `1` moderate). Leave `packages/api-client/` untouched (`0`/`0`).
  - **Alternative considered:** Adding npm `overrides` at root to force-patch Prism `5.16.0` transitive dependencies (`lodash`, `uuid`, `@faker-js/faker`). Rejected: `DR-051` already considered and rejected overrides (partial reduction only and risk of breaking Prism runtime); keeping Prism `5.16.0` bounded under `DR-051` while eliminating every non-Prism advisory preserves mock stability and honours `DR-051`.
  - **Downstream deployment tracking:** Keep all files in `credit-dashboard-sut` free of private repository names. After the maintenance PR merges to `main`, record the merged commit SHA in this plan's Outcome and in the private portfolio handover (`v23`) so the private downstream deployment repository can bump its pinned commit.
  - **Risk and mitigation:** `react-router` `8.5.4` or `undici` refresh could subtly affect routing, history, or Vitest `jsdom` behaviour. Mitigated by running the full `npm run check:ui` (216 Vitest component tests + public-build guard), `@ui` Serenity/JS scenarios (59 executions), `check:ui-exit` (128 axe scans + 294 layout checks), `flags` (30/30), and Linux `Visual` regression (34 images) before merge.

### 2. Weekly scheduled dependency-audit workflow (`XPS-01 D6`)

  - **Policy file (`.github/dependency-audit-policy.json`):** Declarative policy modelled on Sudoku's `.github/dependency-audit-policy.json`:
      - Lists all five Node packages (`.`, `fixtures`, `packages/api-client`, `demo-apps/demoapp001-react-ui`, `test-harnesses/harness-serenity`) and the `.NET` solution (`demo-apps/demoapp001-dotnet-api/CreditDashboard.sln`).
      - Production rule (`--omit=dev` on all five Node packages and `.NET` NuGet `--vulnerable --include-transitive`): `prodBlockAtOrAbove: "low"` with zero exceptions allowed.
      - Development rule (full `npm audit` on all five Node packages): `devBlockAtOrAbove: "high"` (Decision D2), with an explicit `DR-051` allowlist scoped strictly to root `.` dev dependencies inside `@stoplight/prism-cli@5.16.0` (exact package names, advisory URLs/GHSAs, and `decision: "DR-051"`). Any high/critical advisory outside that exact allowlist, any advisory in a non-root package, or any production advisory fails the run. Moderate dev advisories are reported in the summary table.
  - **Evaluator (`tools/check-dependency-audit.mjs` + `tools/check-dependency-audit.test.mjs`):**
      - Exports a pure `evaluateAuditReports(policy, reports)` function and a CLI entrypoint that invokes `npm audit --package-lock-only --omit=dev --json`, `npm audit --package-lock-only --json`, and `dotnet list demo-apps/demoapp001-dotnet-api/CreditDashboard.sln package --vulnerable --include-transitive --format json` (using `spawnSync` without shell injection), writes machine-readable JSON plus a Markdown summary under `--out`, and exits non-zero on any policy breach, missing target report, or malformed/unparseable audit output (fail-closed).
      - Uses `--package-lock-only` for Node audits so the weekly job requires no `npm ci` and triggers zero install scripts or Scarf analytics (`DR-059`).
  - **Workflow (`.github/workflows/dependency-audit.yml`):**
      - Triggers: `schedule` (`cron: '0 6 * * 1'`, Mondays 06:00 UTC), `workflow_dispatch`, and `pull_request` filtered by `paths:` on the workflow, policy, evaluator script/tests, all five `package-lock.json` files, and `.NET` `packages.lock.json` / `.csproj` files so this PR and future dependency PRs prove it live.
      - Least privilege: `permissions: contents: read`, `persist-credentials: false`, `runs-on: ubuntu-24.04`, `timeout-minutes: 15`, `concurrency: group: dependency-audit-${{ github.ref }}, cancel-in-progress: false`, and full 40-character SHA-pinned Actions matching `.github/workflows/ci.yml`.
      - Steps: checkout -> setup Node (`.nvmrc`) -> setup .NET (`global.json`) -> `dotnet restore demo-apps/demoapp001-dotnet-api/CreditDashboard.sln --locked-mode` -> `node --test tools/check-dependency-audit.test.mjs` -> `node tools/check-dependency-audit.mjs --out .results/audit` -> append summary to `$GITHUB_STEP_SUMMARY` -> upload `.results/audit/` artifact (`if: always()`, `retention-days: 7`, `if-no-files-found: error`).

### 3. Remaining negative-control candidates (`CDS-C3` and `CDS-C4`)

  - **`CDS-C3` (three harness evidence gates):**
      - `test-harnesses/harness-serenity/scripts/run.mjs`: Extract pure helpers into `test-harnesses/harness-serenity/scripts/run-guards.mjs` (`missingFeaturePaths(featuresDir, requested, features)` and `zeroFinishedScenarioProblem(reportPath)`). Validate missing feature paths before building the UI/service so invalid feature arguments fail fast and deterministically. Add unit tests in `test-harnesses/harness-serenity/src/unit/run-guards.test.ts` (wired into `npm run test:unit`) testing missing feature path, missing NDJSON file, empty NDJSON file, NDJSON with zero `"testCaseFinished"` events, and valid NDJSON with finished scenarios, plus a fast subprocess check of `node scripts/run.mjs api does/not-exist`.
      - `test-harnesses/harness-serenity/scripts/report.mjs`: Extract `gatherSerenityJson({ serenityRoot, profiles })` into `test-harnesses/harness-serenity/scripts/report-gather.mjs`. Fail closed when a profile folder is missing, when a profile folder contains zero `.json` files (closing an empty-folder blind spot), or when both profiles write the same filename. Add unit tests in `test-harnesses/harness-serenity/src/report/gather.test.ts` (wired into `npm run test:unit`) using temporary directories.
      - `test-harnesses/harness-serenity/src/exit/exit-checks.ts`: Extract `selectExitTargets(allTargets, only)` and `exitCountProblems({ only, scans, layoutChecks, expected })` into `test-harnesses/harness-serenity/src/exit/guards.ts`. Add unit tests in `test-harnesses/harness-serenity/src/exit/guards.test.ts` (wired into `npm run test:unit`) covering an unmatched `CDS_EXIT_ONLY` filter, exact/substring matches, wrong scan/layout counts (`0/0`, `127/294`, `128/293`), exact `(128, 294)` pass, and filtered runs skipping the whole-run count check.
  - **`CDS-C4` (all eight consistency and contract checks):**
      1. `fixtures/schema-check.mjs`: Export `runFixtureChecks({ rootDir, fixturesDir })` (preserving exact CLI behaviour when invoked directly) and add `fixtures/schema-check.test.mjs` (added to `fixtures/package.json` `check` script) running disposable temp copies that fail on: empty `personas/` directory, persona rule violation (wrong utilisation), and empty `bug-flags.json` (`{"flags":[]}`).
      2. `test-harnesses/harness-serenity/src/exit/semantic-rules.test.ts`: Add Playwright browser bad-input (and clean control) tests covering all untested rules in `SEMANTIC_RULES`: `no-placeholder-names` (`aria-label="placeholder"`), `no-button-with-href` (`<button href="/x">`), `decorative-image-empty-alt` (`<img data-decorative alt="icon">`), `form-controls-follow-text-size` (mismatched font size on `<input>`), and `progress-value-matches-text` (missing percentage text beside bar and mismatched `aria-valuenow` vs text). Runs automatically in CI `ui` job (`npm run test:rules`).
      3. `tools/check-gherkin.py`: Extract `check_features(features_dir)` returning `(summary, failures)` (preserving exact CLI output/exit code). Test in `tools/test_python_tools.py` for: empty `features-shared/` directory (0 files, 15 missing BR tags), a feature set missing `@BR-15`, and malformed Gherkin syntax.
      4. `tools/mock-smoke.mjs`: Extract pure `evaluateMockOperationResponse(op, response, ajv)` helper into `tools/lib/mock-smoke-check.mjs` (used by `tools/mock-smoke.mjs`) and test in `tools/tools-negative.test.mjs` for: wrong HTTP status, non-empty `sl-violations` header, invalid JSON body against schema, and missing 401 on unauthenticated `/me`.
      5. `tools/client-smoke.ts`: Extract pure `evaluateClientSmokeResults(calls)` helper into `tools/lib/client-smoke-check.mjs` (and replace raw URL `.pathname.replace` on line 8 with `fileURLToPath` so spaces in paths do not break execution). Test in `tools/tools-negative.test.mjs` for failing login status, missing `includedCount`, wrong `account.id`, and non-204 persona bind.
      6. `tools/generate-service-contract.mjs`: Extract pure `findDriftedFiles(committedDir, generatedDir, files)` helper into `tools/lib/contract-drift.mjs` (used by `tools/generate-service-contract.mjs --check`). Test in `tools/tools-negative.test.mjs` for missing committed `contract.json`/`Contract.g.cs`, drifted file content, and CRLF-vs-LF matching pass.
      7. `packages/api-client/scripts/generate.mjs`: Extract pure `checkCommittedSchema(targetPath, fresh)` helper into `packages/api-client/scripts/check-drift.mjs` (used by `generate.mjs --check`). Add `packages/api-client/scripts/generate.test.mjs` (wired into `packages/api-client/package.json` `check` script) proving missing `schema.d.ts` and drifted content both fail while exact LF/CRLF-normalised content passes.
      8. `.github/workflows/visual-baselines.yml` PNG guard: Preserve `CDS-48 B-11` strictly (the `push` job holds `contents: write` and must run zero project code or installs). Harden the inline shell guard in `visual-baselines.yml` (`push` job) so an empty `IMAGES` folder (`0` PNGs) or nested non-PNG path fails closed explicitly (`shopt -s nullglob`, reject `0` files, reject subdirectories/non-PNG files, verify 8-byte PNG signature `89504e470d0a1a0a`). Add a negative-control test in `tools/tools-negative.test.mjs` that extracts the exact guard block from `.github/workflows/visual-baselines.yml` and executes it (when `bash` is available, including Linux CI, plus structural assertion on Windows) against temp directories holding: (i) zero files, (ii) a `.txt` file, (iii) a `.png` file with plain-text bytes, and (iv) a valid PNG signature (must pass).
  - **Wiring into `verify`:** Add a fast root step in `tools/verify.mjs` (for example `tool negative tests`: `node --test tools/check-dependency-audit.test.mjs tools/tools-negative.test.mjs && python -m unittest discover -s tools -p test_*.py`) so every `CDS-C4`, `R-04`, and `D6` test runs automatically on every PR inside `specification`, alongside `fixtures` (`npm run check`), `packages/api-client` (`npm run check`), `harness-serenity` (`npm run test:unit`), and `ui` (`npm run test:rules`).

### 4. Edge date and number hardening (`R-03`)

  - **`demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/OverridesValidator.cs`:**
      - Add a shared `IsIsoDate(JsonNode? node)` helper using `DateOnly.TryParseExact(text, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _)`.
      - Inside `Validate(personaName, merged, fixtures)`, iterate `bureau["changes"]` and `bureau["searches"]` and validate each entry's `date` field; on invalid date append `"{id} date is not a date (yyyy-MM-dd)."` to `problems` (producing `422 /problems/rule-violation/overrides-inconsistent` with zero state change).
      - Reuse `IsIsoDate` in `CheckAccount` for `openedDate`, `closedDate`, and `lastUpdated` so all five date fields obey one rule.
  - **`demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Edge/ContractModel.cs`:**
      - In `AsJson(string raw, string valueType)` line 206, replace the `"number"` arm with:
        `double.TryParse(raw, NumberStyles.Float, CultureInfo.InvariantCulture, out var d) && double.IsFinite(d) ? JsonSerializer.Serialize(d) : null`
      - Ensures `"NaN"`, `"Infinity"`, and `"-Infinity"` return `null` (`400 /problems/validation` instead of `JsonException` `500`), while `"+1"` and `".5"` normalise cleanly to valid JSON numbers (`1`, `0.5`).
  - **Tests:**
      - `demo-apps/demoapp001-dotnet-api/CreditDashboard.Api.Tests/ParsingAndClockTests.cs`: extend the `R2-A-03` override-date section with `[TestCase]` rows for `changes` and `searches` (`"x"`, `"2026-13-01"`, `"2026-01-01x"`), asserting `422`, `"not a date"` in response detail, unchanged persona binding, and `200 OK` on subsequent `GET /reports/bureau-a/overview`, `/changes`, and `/searches?kind=hard`.
      - `demo-apps/demoapp001-dotnet-api/CreditDashboard.Api.Tests/EdgeValidationTests.cs`: add direct NUnit tests for `ContractModel.AsJson(raw, "number")` proving `"NaN"`, `"Infinity"`, `"-Infinity"` return `null`, while `"+1"`, `".5"`, and `"29.9"` produce finite JSON number elements.

### 5. Schemathesis hook `$ref` and `application/problem+json` coverage (`R-04`)

  - **`tools/schemathesis_hooks.py` (bump `# version: 2`):**
      - Add `_resolve_ref(node, document)` resolving internal `#/` JSON Pointer references into `_DOCUMENT`.
      - Add pure function `validate_preferred_name_response(status_code, content_type, body)` invoked by `preferred_name_conformance(ctx, response, case)`:
          - Resolves `declared = _DOCUMENT['paths'][OPERATION[0]][OPERATION[1]]['responses'].get(str(status_code))`; fails with `AssertionError` if `declared is None` (undocumented status).
          - Dereferences `$ref` (covering `'400'`, `'401'`, `'422'` under `#/components/responses/*`).
          - Reads `content = declared.get('content', {})`; if `content` is non-empty, strips parameters from `content_type` (`content_type.split(';', 1)[0].strip().lower()`), requires that media type to exist in `content` (`application/json` or `application/problem+json`), and validates `body` with `jsonschema_rs.Draft202012Validator({**_strip_unicode_class_patterns(media['schema']), 'components': _COMPONENTS})`.
      - Preserves the existing `\p{L}` stripping rationale for Unicode letters such as `"u"` / U+00B5 (`\u00b5`).
  - **Tests (`tools/test_python_tools.py`):**
      - Positive: valid `200` (`application/json` with `\u00b5`), valid `400`, `401`, and `422` (`application/problem+json; charset=utf-8`).
      - Negative (must fail with `AssertionError`): corrupted `422` Problem missing required fields (`type`/`title`/`status`), `422` with wrong field type, `422` or `200` with `text/plain` content-type, `200` with unexpected extra property, and undocumented status `418`.

### 6. Metadata, documentation, and record reconciliation (`R-08`)

  - **`README.md`:**
      - Update React Router version (`8.4.0 -> 8.5.4`, line 75).
      - Update line 101 to accurately report the five-package production audit (`0`), `.NET` NuGet (`0`), four clean full-audit packages (`0`), and root's `8` `DR-051` Prism-only dev findings, plus note the weekly `dependency-audit.yml` workflow.
      - Clarify line 76 (`R-05` candid framing): note that NSwag generates and drift-checks `Contract.g.cs` while route handlers currently construct `JsonObject` payloads validated at the edge and by `OperationResponseTests`.
      - Clarify line 4/71 (`R-06` candid framing): note that the Serenity/JS harness uses Screenplay Actors and Abilities (`CallAnApi`, `ControlTheTestEnvironment`, `BrowseTheWebWithPlaywright`) directly from step definitions without separate Task/Question/Target layers.
      - Clarify line 133: `32 images against Linux CI baselines (CDS-43; expanded to 34 images in CDS-48)`.
      - Note the brief `CDS-MAINT-01` maintenance update under Status while keeping the project closure record intact.
  - **`DOCS/.design/harness-design.md` (v23):**
      - Set `status: accepted`, bump `version: 23`, add `updated:`.
      - Correct line 15: `33 scenarios and outlines in all (60 executions)`.
      - Correct line 44: `Serenity/JS 3.49.0` (matching `package.json` and section 20).
      - Add a brief candid note recording the current Actor/Ability step-layer structure (`R-06` out of scope).
  - **`DOCS/.design/api-specification.md` (v37) and `DOCS/.design/ui-specification.md` (v43):**
      - Reconcile stale `Proposed` statuses on shipped architecture table rows (`Data` and `Auth` in API spec lines 76-77; `Routing`, `Styling`, `Charts`, and `Data` cache note in UI spec lines 80, 82-84) to `Accepted`, and mark `Container` (API spec line 79) as `Deferred (DR-067 D2)`.
  - **`DOCS/implementation-plans/_index.md` and `2026-10-14_cds-37-phase-5-defects-and-evidence.md`:**
      - Reconcile `_index.md` rows for `CDS-29` (`implemented` / `2026-10-13 (CDS-31 to CDS-36, #64 to #69)`) and `CDS-37` (`implemented` / `2026-10-20 (CDS-39 to CDS-45, #73 to #127, DR-067)`), and update `CDS-37` frontmatter/Outcome note cleanly without altering its approved design body (`DR-041`).
  - **`DOCS/backlog.md` (v90), `CHANGELOG.md`, implementation log, and walkthrough:**
      - Mark `CDS-C3` and `CDS-C4` Done under the post-closure section and record `CDS-MAINT-01` without modifying the 48-ticket Phase 0-5 tables (Decision D1 option (a)), so `npm run check:kanban` remains green with the 48-ticket board intact.
      - Add a concise `CHANGELOG.md` entry, an immutable implementation log (`DOCS/implementation-logs/2026-12-15_cds-maint-01-narrow-maintenance.md`), and a walkthrough (`DOCS/walkthroughs/2026-12-15_cds-maint-01-narrow-maintenance.md`).

## Steps

1. **Owner approval and plan commit (prerequisite).** Obtain explicit owner approval of `CDS-MAINT-01 v1` and answers to Decisions D1 to D4. Record the verbatim decision, date, identity, and merge authority in `Owner authorisation` below, update frontmatter (`status: approved`, `approved: "<UTC date>"`, `approved-by`, `merge-authority`) and `_index.md`, and commit the approved plan and index separately before any code or lockfile change (`DR-041`).
2. **Must-fail controls first.** On branch `maint/cds-maint-01-narrow-maintenance`, author the new negative-control tests first (`tools/check-dependency-audit.test.mjs`, `ParsingAndClockTests.cs` changes/searches date cases, `EdgeValidationTests.cs` `AsJson` number cases, `tools/test_python_tools.py` for `R-04` and `check-gherkin.py`, `CDS-C3` and `CDS-C4` tests) against current code and record the empirical must-fail outputs.
3. **Commit `R-01` dependency and lockfile refresh (isolated commit for clean rollback).** Update `demo-apps/demoapp001-react-ui/package.json` (`"react-router": "8.5.4"`) and run non-forcing lockfile refreshes (`SCARF_ANALYTICS=false`) across `demo-apps/demoapp001-react-ui`, `test-harnesses/harness-serenity`, `fixtures`, and root `.`. Capture live `npm audit --package-lock-only` (prod and full) and `dotnet list demo-apps/demoapp001-dotnet-api/CreditDashboard.sln package --vulnerable --include-transitive` outputs.
4. **Commit `D6` weekly dependency-audit workflow and policy.** Create `.github/dependency-audit-policy.json`, `tools/check-dependency-audit.mjs`, `tools/check-dependency-audit.test.mjs`, and `.github/workflows/dependency-audit.yml`; verify all evaluator unit tests and live local audit run pass.
5. **Commit `R-03` and `R-04` correctness fixes.** Update `OverridesValidator.cs`, `ContractModel.cs`, and `tools/schemathesis_hooks.py`; verify `dotnet test`, `python -m unittest discover -s tools -p test_*.py`, and `npm run check:schemathesis` pass.
6. **Commit `CDS-C3` and `CDS-C4` negative-control extractions and tests.** Add `scripts/run-guards.mjs` + `src/unit/run-guards.test.ts`, `scripts/report-gather.mjs` + `src/report/gather.test.ts`, `src/exit/guards.ts` + `src/exit/guards.test.ts`, `fixtures/schema-check.test.mjs`, expanded `src/exit/semantic-rules.test.ts`, `tools/lib/{mock-smoke-check,client-smoke-check,contract-drift}.mjs` + `tools/tools-negative.test.mjs`, `packages/api-client/scripts/{check-drift.mjs,generate.test.mjs}`, hardened PNG guard in `.github/workflows/visual-baselines.yml`, and wire the new unit tests into `tools/verify.mjs` and package `check` / `test:unit` scripts. Bump source `// version:` / `# version:` headers on every edited tool or harness file.
7. **Commit `R-08` documentation reconciliation and records.** Update `README.md`, `DOCS/.design/harness-design.md`, `DOCS/.design/api-specification.md`, `DOCS/.design/ui-specification.md`, `DOCS/implementation-plans/_index.md` (`CDS-29`, `CDS-37`), `DOCS/implementation-plans/2026-10-14_cds-37-phase-5-defects-and-evidence.md`, `DOCS/backlog.md` (v90), `CHANGELOG.md`, implementation log, and walkthrough. If Decision D3 selects option (b), apply the documented repair note to the five `.review/` sub-files. Run `npm run check:kanban` to confirm zero board drift.
8. **Verify, open PR, and pause for owner merge.** Run full local verification, verify zero hidden-repo identifiers in changed/added files, open the PR without merging, verify all hosted CI workflows (`CI`, `Visual`, `Dependency audit`) pass, and present evidence for owner merge authority.
9. **Post-merge close-out.** After owner merges and `main` CI (`CI` + `Visual` + Pages `deploy`) passes, append `Outcome` (including the new `main` commit SHA for the private downstream deployment repository), update `_index.md` to `implemented`, and in the portfolio root support repository author paired handover `v23` (`session-notes/credit-dashboard-sut_session-notes_v23_*.{md,html}`) and rebuild `session-notes/manifest.json` (`XPS-01` D2).

## Verification

### Mandatory failing negative controls (must fail before fix, pass after)

  - **Control 1 (`D6` / `R-01`):** Feed `evaluateAuditReports(policy, reports)` (a) a simulated `react-router@8.4.0` production high advisory, (b) an unexempted high dev advisory in `harness-serenity`, (c) a simulated vulnerable NuGet package, and (d) malformed audit JSON -> each must fail non-zero and name the target/advisory.
  - **Control 2 (`R-03`):** Bind `PUT /__test/users/alex/persona` with `changes[0].date = "x"` and `searches[0].date = "2026-13-01"` against pre-fix code (returns `204` and triggers `500` on `GET /reports/bureau-a/changes` / `/searches`) -> after fix, returns `422` with `"not a date"` and subsequent reads stay `200 OK`. Call `ContractModel.AsJson("NaN", "number")` against pre-fix code (throws `JsonException`) -> after fix, returns `null`.
  - **Control 3 (`R-04`):** Pass a corrupted `422` `application/problem+json` body (missing required `type`/`title`) to `preferred_name_conformance` against pre-fix code (returns silently with no error) -> after fix, raises `AssertionError`.
  - **Control 4 (`CDS-C3`):** Feed missing feature path to `run-guards`, missing/empty/zero-finished NDJSON to `run-guards`, missing/empty/colliding Serenity folders to `report-gather`, and unmatched `CDS_EXIT_ONLY` or wrong `(127, 294)` counts to `exit/guards` -> every negative case fails with a specific message.
  - **Control 5 (`CDS-C4`):** Feed bad inputs to each of the 8 checks (empty `personas/` and empty `bug-flags.json` to `schema-check`; bad HTML fixtures for all 5 previously untested rules to `semantic-rules`; empty folder and syntax error to `check-gherkin.py`; wrong status / `sl-violations` / bad body to `mock-smoke` check; error response to `client-smoke` check; missing/drifted file to service and api-client drift checks; empty dir / `.txt` file / fake `.png` to the `visual-baselines.yml` PNG guard) -> every negative case fails closed.

### Local verification commands

  - `SCARF_ANALYTICS=false npm ci && npm run verify` (all steps including contract lint, fixtures + new `schema-check.test.mjs`, Gherkin, mock smoke, client check + new `generate.test.mjs`, client smoke, service contract drift, `.NET` build and tests, Schemathesis live fuzzing with updated hook, harness `typecheck` + expanded `test:unit` + `@api` scenarios, new root Node/Python tool negative tests, and `check:kanban`).
  - `npm run check:ui` (TypeScript, 216 Vitest component tests, public-build guard tests, `vite build`, public-build guard).
  - `node --test tools/check-dependency-audit.test.mjs && node tools/check-dependency-audit.mjs --out .results/audit` (verifies `0` prod across all 5 packages, `0` `.NET`, `0` full in 4 sub-packages, `8` `DR-051` root Prism-only).
  - `npm --prefix test-harnesses/harness-serenity run test:rules` (when local Chromium is configured via `HARNESS_BROWSER_PATH`; always verified in hosted CI `ui` job).
  - Read-only check that zero occurrences of any hidden repository identifier appear in any modified or newly added tracked file.

### Hosted CI checks on the PR

  - `CI` workflow: `specification`, `ui` (including expanded `test:rules`), `flags` (`30 of 30 implemented flags caught for the stated reason; 0 pending`), `report` (`33 @api` / `60` executions and `44 @ui` / `59` executions), and `site`.
  - `Visual` workflow (`visual.yml` on `ubuntu-24.04`): all 34 visual baselines pass with `react-router@8.5.4`.
  - `Dependency audit` workflow (`dependency-audit.yml` triggered by PR `paths:`): green, uploading `.results/audit/` artifact and printing the five-package + `.NET` summary table.

## Delivery and rollback

  - **Branch and PR boundary:** Branch `maint/cds-maint-01-narrow-maintenance` cut from `origin/main` (`718faa9` or newer fetched head), opening one consolidated PR (Decision D4 option (a)) with clean, reviewable commits: (1) owner-approved plan + `_index.md`, (2) isolated `R-01` dependency/lockfile refresh, (3) `D6` weekly dependency-audit workflow + policy + tests, (4) `R-03`/`R-04` fixes + tests, (5) `CDS-C3`/`CDS-C4` negative controls, (6) `R-08` metadata reconciliation + log + walkthrough. Never push directly to `main`.
  - **Merge authority:** Owner explicitly authorises every merge after inspecting green hosted CI. No autonomous merge.
  - **Follow-up in other repositories:**
      - Portfolio root support repository (`test-automation-portfolio`): after `credit-dashboard-sut` merges and `main` CI passes, author paired handover `v23` (`session-notes/credit-dashboard-sut_session-notes_v23_*.{md,html}`) and rebuild `session-notes/manifest.json` (`XPS-01` D2), recording the new `main` commit SHA for the private downstream deployment repository.
      - Private downstream deployment repository: passive tracking note only (no mutations in that repo during this PR).
  - **Rollback:** Revert the PR merge commit with `git revert -m 1 <merge-sha>` on a revert PR, or revert only the isolated `R-01` dependency commit if an unexpected runtime issue surfaces while keeping correctness fixes intact. Re-run `CI` and `Visual` to verify recovery; GitHub Pages automatically redeploys from `main`. No persistent database or external state is altered.

## Decisions put to the owner

Umbrella decisions D1, D2, D6, and D9 were settled in `XPS-01 v1` (2026-12-14). The four child-level choices below confirm exact local boundaries for `CDS-MAINT-01 v1`:

  - **D1. Post-closure status and Kanban board shape:**
      - (a) (Recommended) Record `CDS-MAINT-01` (closing `CDS-C3` and `CDS-C4` alongside `R-01`, `D6`, `R-03`, `R-04`, and `R-08`) in the post-closure section of `DOCS/backlog.md` outside the Phase 0-5 tables, keeping the published Kanban board at 48 of 48 Done (consistent with `CDS-C1`/`CDS-C2`), and return the project to closed immediately after verified delivery and handover `v23`.
      - (b) Add a new `Maintenance` table under `## Summary` in `DOCS/backlog.md`, expanding the published Kanban board to 49 tickets.
  - **D2. Weekly dependency-audit blocking threshold for dev dependencies (`D6`):**
      - (a) (Recommended) Fail on `>= low` (zero tolerance, zero exceptions) for production (`--omit=dev`) across all five Node packages and `.NET` NuGet; fail on `>= high` for full dev+prod Node audits (matching Sudoku's `blockAtOrAbove: "high"`) with a strict package-and-GHSA allowlist for root's `DR-051` Prism `5.16.0` dev tree, while reporting moderate dev findings in the summary.
      - (b) Fail on `>= moderate` for all four non-Prism Node sub-packages as well as production (stricter, but weekly CI may turn red on transient moderate dev-only advisories).
  - **D3. Remaining private-project name occurrences in five `.review/` sub-files:**
      - (a) (Recommended) Leave the five sub-files inside immutable `.review/CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z/` untouched (PR #155 already redacted `01_EXECUTIVE_SUMMARY.md`, which is what the central review index reads, and `XPS-01` excludes editing historical `.review/` bundles without explicit repair authority).
      - (b) Authorise an explicit repair note redacting the 7 remaining occurrences across those five `.review/` sub-files to "private downstream deployment repository" inside this PR so zero occurrences remain anywhere in the public repository.
  - **D4. PR structure for approved plan vs implementation:**
      - (a) (Recommended) One consolidated PR (`maint/cds-maint-01-narrow-maintenance`) with the approved plan and `_index.md` committed first as its own separate commit before implementation commits (matching `XPS-01` D1 and `project-layout.md` rule 4).
      - (b) Two PRs: merge the plan PR first, then open and merge the implementation PR (matching `CDS-C1`/`CDS-C2` #152 + #153).

| Decision | Options | Recommended | Owner's answer |
|---|---|---|---|
| D1. Post-closure backlog and Kanban board shape | (a) Post-closure section, board stays 48/48; (b) New Maintenance phase table (49 tickets) | (a) | (a) — 2026-12-16 |
| D2. Weekly dependency-audit dev blocking threshold | (a) Prod `>= low` + NuGet `0` + dev `>= high` with strict `DR-051` root Prism allowlist; (b) Dev `>= moderate` on non-Prism sub-packages | (a) | (a) — 2026-12-16 |
| D3. Remaining private-project identifier in 5 `.review/` sub-files | (a) Leave immutable `.review/` sub-files untouched; (b) Redact 7 occurrences with explicit repair note | (a) | (a) — 2026-12-16 |
| D4. PR structure (plan commit vs separate plan PR) | (a) One consolidated PR with separate plan commit first; (b) Two PRs (plan PR then implementation PR) | (a) | (a) — 2026-12-16 |

## Owner authorisation

The project owner (`Gary Brooks`) explicitly approved `CDS-MAINT-01` version `1` and Decisions D1 to D4 as recommended on `2026-12-16`:

> Approve REVIEWS-INDEX-RULE v1 and all 7 Tranche 1 child plans

  - **D1 (a):** Record `CDS-MAINT-01` and close `CDS-C3`/`CDS-C4` in the post-closure section of `DOCS/backlog.md` outside the Phase 0–5 tables; the published Kanban board stays at 48 of 48 Done.
  - **D2 (a):** Weekly dependency audit enforces production `>= low` (zero exceptions) + `.NET` `0` + full dev `>= high` with a strict `DR-051` root Prism `5.16.0` allowlist.
  - **D3 (a):** Leave the five other immutable `.review/` sub-files untouched.
  - **D4 (a):** One consolidated PR (`maint/cds-maint-01-narrow-maintenance`) with this approved plan and `_index.md` committed first before any code or dependency edits.
  - **Merge authority:** `owner` — separate owner merge authority is required after hosted CI passes; no autonomous merge.

## Outcome

Delivered and verified on 2026-12-21; the project returns to closed:

  - **Merged PR:** [PR #156](https://github.com/GBrooks1970/credit-dashboard-sut/pull/156) merged to `main` by owner Gary Brooks at `3f4b9749dbb267ae703c0ad3aa01439f24835e7f` (`3f4b974`).
  - **Exact-merge `main` CI, Visual and Pages:** `CI` run [`50840782380`](https://github.com/GBrooks1970/credit-dashboard-sut/actions/runs/50840782380) passed all six jobs (including `Bug-flag proof` `30/30` and `Deploy (GitHub Pages)`); `Visual` run [`50840782485`](https://github.com/GBrooks1970/credit-dashboard-sut/actions/runs/50840782485) passed (`32/32` Linux screenshots).
  - **Live GitHub Pages verification:** `https://gbrooks1970.github.io/credit-dashboard-sut/` returned HTTP `200` (Kanban board unchanged at `48/48 Done`), and `/report/` returned HTTP `200` (published Serenity BDD report).
  - **Security & controls summary:** `react-router` upgraded `8.4.0 -> 8.5.4`, `vite` upgraded `8.3.4 -> 8.3.7` (`GHSA-p4f5-76q4-ffq7`), fixable Node lockfiles refreshed (`0` production vulnerabilities, `0` `.NET` vulnerabilities, strict `DR-051` Prism 5.16.0 allowlist enforced by weekly `.github/workflows/dependency-audit.yml`), `CDS-C3`/`CDS-C4` negative controls wired into `npm run verify`, `R-03` override dates & finite-number checks and `R-04` Schemathesis `$ref`/`problem+json` guards delivered, and `R-08` documentation reconciled.
  - **Delivery records:** [`DOCS/implementation-logs/2026-12-16_cds-maint-01-narrow-maintenance.md`](../implementation-logs/2026-12-16_cds-maint-01-narrow-maintenance.md), [`DOCS/walkthroughs/2026-12-16_cds-maint-01-narrow-maintenance.md`](../walkthroughs/2026-12-16_cds-maint-01-narrow-maintenance.md), and paired portfolio handover `v23` in `test-automation-portfolio/session-notes/` (which also logs candidate commit `3f4b974` for any private downstream consumer).
