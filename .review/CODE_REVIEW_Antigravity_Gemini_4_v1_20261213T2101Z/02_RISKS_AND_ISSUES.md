# Risks and Issues

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z.md) | [Next: Project Review ->](03_PROJECT_REVIEWS/PROJECT_001_CREDIT_DASHBOARD_SUT.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T21:01Z

Findings are numbered from highest to lowest priority. Contradictions with [backlog.md](DOCS/backlog.md) or [README.md](README.md) are stated explicitly.

---

## R-01 (High): Unreported HIGH-severity production dependency vulnerability in `react-router` (`8.4.0`), contradicting README and backlog audit claims

- **Risk Description/Explanation:** Running `npm audit --omit=dev` across all five Node packages reveals **1 HIGH production vulnerability** in `demo-apps/demoapp001-react-ui` (`react-router` `8.4.0`, a direct runtime dependency) covering two published advisories (`GHSA-2rq8-3rm6-2w8f` and `GHSA-qhgm-jj2j-75wj`, fixed in `>=8.5.1`; non-breaking `8.5.4` available). In addition, development dependencies across root, `fixtures`, `demoapp001-react-ui`, and `harness-serenity` have accumulated new advisories (`undici` high, `follow-redirects` high, `fast-uri` moderate, `fast-xml-parser` moderate, `qs` moderate) that are not covered by DR-051's Prism-only risk acceptance. Neither [ci.yml](.github/workflows/ci.yml) nor [verify.mjs](tools/verify.mjs) runs a dependency audit, and Dependabot alerts remain disabled.
- **Evidence Outline:**
  - [package.json](demo-apps/demoapp001-react-ui/package.json) (line 20): `"react-router": "8.4.0"` under `dependencies`.
  - [README.md](README.md) (line 101): claims `"The gate-relevant dependency audit is the production one, npm audit --omit=dev, which reports 0. The full npm audit reports 15 development-only findings, all inside Prism 5.16.0's dependency tree"`. Root [package.json](package.json) (lines 31-38) has only `devDependencies`, so running `npm audit --omit=dev` only at the repository root misses `demo-apps/demoapp001-react-ui`.
  - [backlog.md](DOCS/backlog.md) (lines 11, 357-363, 374): records 15 root findings (now 11: 7 high, 4 moderate, including non-Prism `fast-uri`, `fast-xml-parser`, `qs`), claims `fixtures/` reports `0` (now 1 moderate via `fast-uri`), and records Dependabot alerts as disabled.
  - Full empirical audit output in [ANNEX/DEPENDENCY_SECURITY_LICENCE.md](ANNEX/DEPENDENCY_SECURITY_LICENCE.md).
- **Impact Analysis:** **Contradicts [README.md](README.md) (line 101) and [backlog.md](DOCS/backlog.md) (lines 357-363).** Although client-only SPA usage mitigates immediate SSR/turbo-stream exploitability in this synthetic demo, leaving a HIGH production vulnerability unrecorded while publicly claiming "0 production findings" erodes portfolio credibility and can break security gates in downstream consumers (the portfolio registry notes `azure-dotnet-platform` builds its container from a pinned commit of this repository).
- **Refactor Recommendation and Strategy:**
  1. Seek owner approval (reopening or narrow maintenance plan per DR-041) to bump `react-router` from `8.4.0` to `8.5.4` and refresh fixable lockfile advisories (`undici`, `follow-redirects`, `fast-uri`, `fast-xml-parser`, `qs`).
  2. Add a non-mutating advisory check workflow (scheduled weekly plus PR advisory summary) running `npm audit --omit=dev` across every package with a lockfile and `dotnet list package --vulnerable --include-transitive`.
  3. If the owner chooses to keep the project strictly frozen without upgrades, update [README.md](README.md) (line 101) and DR-051 to record the scope boundary (`root` vs `demoapp001-react-ui`) and non-SSR risk rationale transparently.

---

## R-02 (High): Silent pass on empty or missing gate inputs in `prove-flags.ts` and `check-report.ts` (corroborates `CDS-C1` and `CDS-C2`)

- **Risk Description/Explanation:** Two core evidence gates treat an empty input set as a green pass (`exit 0`). First, [prove-flags.ts](test-harnesses/harness-serenity/src/flags/prove-flags.ts) proves every flag marked `implemented` in [bug-flags.json](fixtures/bug-flags.json), but if the registry has zero implemented flags (or an empty array), it prints `0 of 0 implemented flags caught` and exits `0`. Second, [check-report.ts](test-harnesses/harness-serenity/scripts/check-report.ts) and [checks.ts](test-harnesses/harness-serenity/src/report/checks.ts) return zero problems if both feature globs and Serenity JSON folders resolve to empty sets. [backlog.md](DOCS/backlog.md) (lines 103-117) already logs these as unauthorised post-closure candidates `CDS-C1` and `CDS-C2` (alongside negative-control test gaps `CDS-C3` and `CDS-C4`), and this review independently verifies both code paths.
- **Evidence Outline:**
  - [prove-flags.ts](test-harnesses/harness-serenity/src/flags/prove-flags.ts) (lines 179-185):
```typescript
// test-harnesses/harness-serenity/src/flags/prove-flags.ts (lines 179-185)
const proved = rows.filter((r) => r.verdict !== 'pending');
const bad = proved.filter((r) => r.verdict !== 'caught');
console.log(`\nbug flags: ${proved.filter((r) => r.verdict === 'caught').length} of ${proved.length} implemented flags caught for the stated reason; ${rows.length - proved.length} pending`);
// ...
process.exitCode = bad.length > 0 || stoppedBecause ? 1 : 0;
```
  - [check-report.ts](test-harnesses/harness-serenity/scripts/check-report.ts) (lines 19-29) and [checks.ts](test-harnesses/harness-serenity/src/report/checks.ts) (lines 81-118): `read(profile)` returns `[]` when `reports/serenity/<profile>` is absent, and `reportProblems` iterates over `expected.keys()` and `recorded.keys()` without checking `expected.size === 0`.
  - [backlog.md](DOCS/backlog.md) (lines 109-117): records `CDS-C1` to `CDS-C4` as unauthorised candidates after closure.
- **Impact Analysis:** A broken glob pattern, mis-edited registry, or failed artifact download could turn the Phase 5 bug-flag proof or the Pages Serenity report check into a vacuous pass, allowing empty evidence to gate green.
- **Refactor Recommendation and Strategy:**
  1. In [prove-flags.ts](test-harnesses/harness-serenity/src/flags/prove-flags.ts), fail non-zero whenever `proved.length === 0` (unless an explicit named filter targets a pending flag, which should itself be rejected) and assert that an unfiltered run judged every `implemented` entry in `registry.flags`.
  2. In [checks.ts](test-harnesses/harness-serenity/src/report/checks.ts), emit a problem whenever `input.expected[profile].length === 0` or `input[profile].length === 0`.
  3. Add unit tests with empty/missing inputs across `prove-flags`, `checks.ts`, `run.mjs`, `report.mjs`, and `exit-checks.ts` (`CDS-C1` to `CDS-C4`).

---

## R-03 (Medium): Unvalidated `format: date` on `changes` and `searches` overrides triggers HTTP 500 faults, and `ContractModel.AsJson` throws on non-JSON `double` literals

- **Risk Description/Explanation:** Because JsonSchema.Net does not assert `format: date` at the edge, `CDS-38` (`R2-A-03`) added explicit `yyyy-MM-dd` date checks in [OverridesValidator.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/OverridesValidator.cs) for `accounts` (`openedDate`, `closedDate`, `lastUpdated`) so malformed dates fail with `422` at bind time rather than crashing reads with `500`. However, `OverridesValidator` omits the same validation for `changes[].date` and `searches[].date`, even though [openapi.yaml](DOCS/.architecture/openapi.yaml) declares both as `{ type: string, format: date }` without a regex pattern and [Report.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Routes/Report.cs) parses them unconditionally with `DateOnly.Parse`. Separately, [ContractModel.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Edge/ContractModel.cs) parses `"number"` query/path parameters with `double.TryParse` and feeds the raw string into `JsonDocument.Parse`, which throws `JsonException` (HTTP 500) on `"NaN"`, `"Infinity"`, `"-Infinity"`, `"+1"`, or `".5"`.
- **Evidence Outline:**
  - [openapi.yaml](DOCS/.architecture/openapi.yaml) (line 1525: `Change.date: { type: string, format: date }`; line 1796: `Search.date: { type: string, format: date }`).
  - [OverridesValidator.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/OverridesValidator.cs) (lines 22-33, 40-46): checks `openedDate`, `closedDate`, `lastUpdated` inside `CheckAccount`, but never iterates `bureau["changes"]` or `bureau["searches"]` for date validity.
  - [Report.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Routes/Report.cs) (line 51, called by lines 73, 122, 151):
```csharp
// demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Routes/Report.cs (line 51)
private static DateOnly DateOf(JsonNode change) => DateOnly.Parse(change["date"]!.GetValue<string>(), CultureInfo.InvariantCulture);
```
  - [ContractModel.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Edge/ContractModel.cs) (lines 201-211): `"number" => double.TryParse(raw, NumberStyles.Float, CultureInfo.InvariantCulture, out var d) ? raw : null;` followed by `JsonDocument.Parse(json)`.
- **Impact Analysis:** Sending `PUT /__test/users/alex/persona` with an invalid `date` inside `overrides.bureaux[].changes` or `searches` returns `204 No Content`, poisoning subsequent calls to `GET /reports/{bureauId}/overview`, `/changes`, and `/searches` with unhandled `FormatException` (`500 /problems/internal`). The `AsJson` `"number"` branch is latent today (no current contract path/query parameter uses `type: number`), but will fault if one is introduced.
- **Refactor Recommendation and Strategy:**
  1. In [OverridesValidator.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/OverridesValidator.cs), validate `date` with `DateOnly.TryParseExact(..., "yyyy-MM-dd", ...)` on every element of `bureau["changes"]` and `bureau["searches"]`, adding a `422` problem message on failure.
  2. Add negative unit tests in [TestControlTests.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api.Tests/TestControlTests.cs) binding bad dates in `changes` and `searches` overrides.
  3. In [ContractModel.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Edge/ContractModel.cs) (line 206), require `double.IsFinite(d)` and serialise `d` via `JsonSerializer.Serialize(d)` rather than passing raw input to `JsonDocument.Parse`.

---

## R-04 (Medium): Schemathesis custom hook silently skips 4xx `application/problem+json` response validation on `PATCH /me/profile/preferred-name`

- **Risk Description/Explanation:** Because Python's regex engine rejects `\p{L}`, [schemathesis.toml](schemathesis.toml) disables `response_schema_conformance` for the entire `PATCH /me/profile/preferred-name` operation and delegates response validation to [schemathesis_hooks.py](tools/schemathesis_hooks.py). However, `preferred_name_conformance` only checks inline `declared.get('content', {}).get('application/json')`. In [openapi.yaml](DOCS/.architecture/openapi.yaml), the `400`, `401`, and `422` responses for this operation are `$ref` objects pointing to `#/components/responses/*` with media type `application/problem+json`. Consequently, `media` is always `None` for all error responses and the hook returns without validating them.
- **Evidence Outline:**
  - [schemathesis.toml](schemathesis.toml) (lines 61-64): disables `response_schema_conformance` for `PATCH /me/profile/preferred-name`.
  - [openapi.yaml](DOCS/.architecture/openapi.yaml) (lines 138-147): `'200'` is inline `application/json`; `'400'`, `'401'`, and `'422'` are `$ref`s (`Validation`, `Unauthenticated`, `PreferredNameRefused`, all `application/problem+json`).
  - [schemathesis_hooks.py](tools/schemathesis_hooks.py) (lines 40-43):
```python
# tools/schemathesis_hooks.py (lines 40-43)
declared = _DOCUMENT['paths'][OPERATION[0]][OPERATION[1]]['responses'].get(str(response.status_code))
media = (declared or {}).get('content', {}).get('application/json')
if media is None or 'application/json' not in response.headers.get('content-type', [''])[0]:
    return
```
  - [api-specification.md](DOCS/.design/api-specification.md) (line 14): states the custom hook validates responses for `PATCH /me/profile/preferred-name` against the contract without `\p{L}`.
- **Impact Analysis:** During Schemathesis fuzzing of `PATCH /me/profile/preferred-name`, malformed fields or broken schemas in `400`/`401`/`422` Problem bodies go unchecked by Schemathesis (mitigated in part by NUnit and Serenity/JS response checks, which remain active).
- **Refactor Recommendation and Strategy:**
  1. Resolve `$ref` targets under `_DOCUMENT['components']['responses']` inside `preferred_name_conformance`.
  2. Select the schema matching the response's base media type (`application/json` or `application/problem+json`) and assert a schema exists whenever the status documents a body.
  3. Add a lightweight Python unit test verifying that a corrupted `422` Problem payload fails `preferred_name_conformance`.

---

## R-05 (Medium): 1,940 lines of unused NSwag-generated C# DTOs (`Contract.g.cs`) with `int`/`long` mismatch and ongoing drift-check cost

- **Risk Description/Explanation:** [Contract.g.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Contract/Contract.g.cs) contains 1,940 lines of NSwag-generated DTO classes under `namespace CreditDashboard.Api.Contract`, regenerated and drift-checked on every `npm run verify` via [generate-service-contract.mjs](tools/generate-service-contract.mjs). A search across all `.cs` files in `CreditDashboard.Api` and `CreditDashboard.Api.Tests` shows **zero references** to `CreditDashboard.Api.Contract`: every route handler builds untyped `JsonObject` and `JsonArray` trees manually. Moreover, `Contract.g.cs` defines `Money.AmountMinor` as 32-bit `int` (because [openapi.yaml](DOCS/.architecture/openapi.yaml) omits `format: int64`), whereas `CreditDashboard.BusinessRules` and `Routes/ReportData.cs` use 64-bit `long`.
- **Evidence Outline:**
  - [Contract.g.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Contract/Contract.g.cs) (lines 23, 30-37): `public int AmountMinor { get; set; }`; zero occurrences of `CreditDashboard.Api.Contract` anywhere else in `demo-apps/demoapp001-dotnet-api/`.
  - [ReportData.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Routes/ReportData.cs) (lines 27-29): `public static JsonObject Money(long amountMinor) => ...`.
  - [generate-service-contract.mjs](tools/generate-service-contract.mjs) (lines 29-32): runs `dotnet tool restore` and `dotnet tool run nswag openapi2csclient` on every `verify`.
  - [README.md](README.md) (line 76) and [api-specification.md](DOCS/.design/api-specification.md) (line 74): highlight "contract types generated by NSwag".
- **Impact Analysis:** Violates YAGNI, adds NuGet/NSwag tool-restore latency and maintenance surface to CI, hides a latent 32-bit vs 64-bit contract typing mismatch, and misleads technical reviewers into assuming the C# minimal API uses strongly typed generated DTOs.
- **Refactor Recommendation and Strategy:**
  1. Decide between two clean states: (a) remove `Contract.g.cs`, `.config/dotnet-tools.json`, and the NSwag step in [generate-service-contract.mjs](tools/generate-service-contract.mjs), keeping the embedded `contract.json` + edge `ContractModel` + `OperationResponseTests` and updating `DR-050` / [README.md](README.md); or (b) add `format: int64` where needed in [openapi.yaml](DOCS/.architecture/openapi.yaml) and migrate route responses to typed DTOs. Option (a) is simpler and preserves the existing `currency-float` defect mechanism cleanly.

---

## R-06 (Medium): Partial Screenplay Pattern adoption in the Serenity/JS harness (missing Tasks, Questions, and UI Target layers; duplicated helpers)

- **Risk Description/Explanation:** Although [README.md](README.md) (line 4) and the portfolio registry present `test-harnesses/harness-serenity/` as a Serenity/JS Screenplay test harness, only Abilities (`CallAnApi`, `ControlTheTestEnvironment`, `BrowseTheWebWithPlaywright`) and raw Serenity Web interactions are used. There are zero `Task` classes, zero custom `Question` classes, and zero UI page/target modules:
  - `@api` step definitions call `actorCalled(actor).abilityTo(CallAnApi).request(...)` and `node:assert/strict` directly, bypassing `actor.attemptsTo(...)` and storing state in a global singleton `scenario.state` ([world.ts](test-harnesses/harness-serenity/src/support/world.ts)).
  - `@ui` step definitions inline `byTestId(...)` and raw CSS selectors directly inside step functions, duplicate identical helpers (`capitalise`, `firstActor`, `lastActor`, `personaOf`, `all`, `present`) across four step files, and use a manual `setTimeout(resolve, 100)` polling loop in [overview.steps.ts](test-harnesses/harness-serenity/src/ui/steps/overview.steps.ts) instead of a Screenplay `Question` + `Wait.until`.
- **Evidence Outline:**
  - [act.steps.ts](test-harnesses/harness-serenity/src/steps/act.steps.ts) (lines 10, 30-130) and [assert.steps.ts](test-harnesses/harness-serenity/src/steps/assert.steps.ts) (lines 11-214): zero calls to `actor.attemptsTo(...)` or `@serenity-js/assertions`.
  - [world.ts](test-harnesses/harness-serenity/src/support/world.ts) (lines 11-32): module-level mutable singleton `scenario.state`.
  - Duplicated step helpers in [account.steps.ts](test-harnesses/harness-serenity/src/ui/steps/account.steps.ts) (lines 13-22), [overview.steps.ts](test-harnesses/harness-serenity/src/ui/steps/overview.steps.ts) (lines 16-18), [profile.steps.ts](test-harnesses/harness-serenity/src/ui/steps/profile.steps.ts) (lines 11-16), and [report-pages.steps.ts](test-harnesses/harness-serenity/src/ui/steps/report-pages.steps.ts) (lines 11-16).
  - Manual polling loop in [overview.steps.ts](test-harnesses/harness-serenity/src/ui/steps/overview.steps.ts) (lines 80-89): `for (let i = 0; i < 20 && focused !== 'btn-chat'; i++) { ... await new Promise((resolve) => setTimeout(resolve, 100)); }`.
- **Impact Analysis:** Reduces the pedagogical credibility of the Screenplay implementation for mid-level testers and hiring managers: Serenity BDD reports for `@api` scenarios lack structured Task/Interaction activity trees, multi-step UI journeys (`enterRate`, `typePreferredName`, `visitTheReport`) cannot be composed across features as first-class Tasks, and copy-pasted actor helpers invite drift.
- **Refactor Recommendation and Strategy:**
  1. Introduce thin Screenplay `Interaction` / `Task` wrappers for `CallAnApi` (`RequestOperation.called(...)`) and `Question` (`LastResponse.status()`, `LastResponse.body()`) so `@api` steps execute via `actor.attemptsTo(...)` and appear cleanly in Serenity living documentation.
  2. Extract shared actor helpers (`firstActor`, `lastActor`, `personaOf`, `byTestId`, `present`) into `src/support/step-helpers.ts`, replace the manual `setTimeout` focus loop with a `Question.about('active element test id', ...)` + `Wait.until`, and group multi-step UI workflows (`SignIn`, `RecordInterestRate`, `UpdatePreferredName`) into `src/ui/tasks/`.

---

## R-07 (Medium): CI pipeline gaps - uncached harness install in `specification`, unpinned `ubuntu-latest` on `ui`, `deploy` decoupled from `flags`, and stale `CDS-28` Pages canary

- **Risk Description/Explanation:** Four concrete operational gaps exist in the GitHub Actions workflows and Pages site check:
  1. The `specification` job in [ci.yml](.github/workflows/ci.yml) runs `npm run verify` ([verify.mjs](tools/verify.mjs), line 17 installs `test-harnesses/harness-serenity`), yet `setup-node`'s `cache-dependency-path` omits `test-harnesses/harness-serenity/package-lock.json`, and `setup-python` does not enable pip caching.
  2. The `ui` job runs layout overflow checks (`npm run test:exit`, previously broken by Linux font differences per [CHANGELOG.md](CHANGELOG.md), line 124) on floating `ubuntu-latest`, whereas `flags` and [visual.yml](.github/workflows/visual.yml) deliberately pin `ubuntu-24.04` because `ubuntu-latest` moves to Ubuntu 26.
  3. The `deploy` job depends only on `[site]` (`report` -> `specification`, `ui`), not `[flags]`. While documented in [README.md](README.md) (line 71) and `DR-068`, a failing bug-flag proof on `main` still publishes to GitHub Pages.
  4. The Kanban payload integrity check in both [site.ts](test-harnesses/harness-serenity/src/report/site.ts) and [pages.yml](.github/workflows/pages.yml) checks `"CDS-01"` and `"CDS-28"` (from `CDS-30`, when 30 tickets existed) instead of `"CDS-48"` (the last of 48 tickets). [pages.yml](.github/workflows/pages.yml) also lacks a job-level `timeout-minutes`.
- **Evidence Outline:**
  - [ci.yml](.github/workflows/ci.yml) (lines 31-35, 42-47): missing `test-harnesses/harness-serenity/package-lock.json` and `cache: pip`.
  - [ci.yml](.github/workflows/ci.yml) (line 71: `runs-on: ubuntu-latest`; line 141: `runs-on: ubuntu-24.04`; line 321: `needs: [site]`).
  - [site.ts](test-harnesses/harness-serenity/src/report/site.ts) (line 36): `for (const ticket of ['CDS-01', 'CDS-28'])`.
  - [pages.yml](.github/workflows/pages.yml) (lines 24-26, 46): `grep -q '"id":"CDS-28"' _site/index.html`; no job `timeout-minutes`.
- **Impact Analysis:** `specification` misses npm/pip caches on every run; `ui` layout checks risk sudden breakage when `ubuntu-latest` changes font packages; a Kanban truncation dropping `CDS-29` through `CDS-48` would pass the Pages canary; and Pages can publish a commit whose bug-flag proof failed.
- **Refactor Recommendation and Strategy:**
  1. Add `test-harnesses/harness-serenity/package-lock.json` to `specification`'s `cache-dependency-path` and `cache: pip` with `cache-dependency-path: tools/requirements.txt`.
  2. Pin `ui` to `ubuntu-24.04` (aligned with `flags` and `visual.yml`).
  3. Update the upper-bound ticket canary from `CDS-28` to `CDS-48` in [site.ts](test-harnesses/harness-serenity/src/report/site.ts) (plus its unit test) and [pages.yml](.github/workflows/pages.yml), and add a 10-minute job timeout to [pages.yml](.github/workflows/pages.yml).

---

## R-08 (Medium): Documentation and governance metadata drift across backlog, plan index, harness design, and specifications

- **Risk Description/Explanation:** Several normative records disagree with each other or with the live repository state, weakening the repository's central SDD claim that documentation is continuously reconciled:
  1. [backlog.md](DOCS/backlog.md) YAML frontmatter declares `version: 87`, but line 13 states `**Version:** 86 ... Version 86 lists two unauthorised candidates`, line 14 states `**Last Updated:** 2026-12-12`, and lines 105-117 actually list **four** candidates (`CDS-C1` to `CDS-C4`) added through `2026-12-13` (commit `092f555`).
  2. [implementation-plans/_index.md](DOCS/implementation-plans/_index.md) still lists `CDS-29` (Phase 4) as `approved` / `U1 (CDS-31) in review` and `CDS-37` (Phase 5) as `approved` / `P1 (CDS-39) next`, despite both phases being closed and marked `Done` in [backlog.md](DOCS/backlog.md). In addition, `LIFECYCLE-PILOTS` ([2026-12-08_lifecycle-pilots-workflow.md](DOCS/implementation-plans/2026-12-08_lifecycle-pilots-workflow.md)) remains `in-progress` on `main` even though PR #147 merged (`8e1f44d`), because follow-up draft PR #148 (`codex/lifecycle-pilot-delivery`) is still open and unmerged.
  3. [harness-design.md](DOCS/.design/harness-design.md) still carries `status: draft` at v22, reports `@api` as `32 scenarios and outlines in all (59 executions)` (actual verified count: `33` scenarios and outlines, `60` executions), and lists `Serenity/JS 3.48.1` (actual pin in [package.json](test-harnesses/harness-serenity/package.json): `3.49.0`).
  4. [api-specification.md](DOCS/.design/api-specification.md) (lines 76, 77, 79) and [ui-specification.md](DOCS/.design/ui-specification.md) (lines 80, 82-84) still label shipped architecture rows (`Data`, `Auth`, `Routing`, `Styling`, `Charts`, `Container`) as `Proposed`, without recording the `DR-067` deferral of the container image.
  5. [README.md](README.md) (line 133) cites `32 images` in the Phase 5 exit-gate row (accurate historically for `CDS-43`, before `CDS-48` expanded the suite to 34 images) while line 99 cites `34 images`; clarifying the post-`CDS-48` expansion prevents reader confusion.
- **Evidence Outline:**
  - [backlog.md](DOCS/backlog.md) (lines 2, 13-14, 105-117).
  - [implementation-plans/_index.md](DOCS/implementation-plans/_index.md) (lines 16, 34, 35) and [2026-12-08_lifecycle-pilots-workflow.md](DOCS/implementation-plans/2026-12-08_lifecycle-pilots-workflow.md) (lines 8, 12, 81); `gh pr list --state open` confirms draft PR #148.
  - [harness-design.md](DOCS/.design/harness-design.md) (lines 8, 15, 44).
  - [api-specification.md](DOCS/.design/api-specification.md) (lines 76-79) and [ui-specification.md](DOCS/.design/ui-specification.md) (lines 80-84).
  - [README.md](README.md) (lines 99, 101, 133).
- **Impact Analysis:** **Direct contradiction inside [backlog.md](DOCS/backlog.md) and across [implementation-plans/_index.md](DOCS/implementation-plans/_index.md) and [harness-design.md](DOCS/.design/harness-design.md).** Any automated parser or human auditor checking closure hygiene sees mismatched version headers, stale `in-progress` plan rows, and wrong `@api` counts.
- **Refactor Recommendation and Strategy:**
  1. Finalise and merge (or close) draft PR #148 so `LIFECYCLE-PILOTS` is reconciled cleanly on `main`.
  2. Synchronise [backlog.md](DOCS/backlog.md) prose header (`Version: 87`, four candidates, `2026-12-13`), mark `CDS-29` and `CDS-37` delivered in [implementation-plans/_index.md](DOCS/implementation-plans/_index.md), and update [harness-design.md](DOCS/.design/harness-design.md) (`status: accepted`, 33 scenarios / 60 executions, Serenity/JS `3.49.0`).

---

## R-09 (Low): Minor concurrency, memory-lifetime, and edge-case defects in the API and UI

- **Risk Description/Explanation:** Five small implementation defects were found by direct source inspection:
  1. **Missing lock in `ChangeMobile`:** [Profile.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Routes/Profile.cs) locks `session.MobileLock` in `VerifyMobile` (lines 171-177) to guard read-modify-write on `session.Mobile`, but `ChangeMobile` (line 150) writes `session.Mobile` without acquiring `session.MobileLock`, allowing a concurrent `VerifyMobile` to overwrite a newly issued challenge.
  2. **Unbounded `TokenStore` growth:** [Authentication.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/Authentication.cs) (lines 34-54) never evicts expired bearer tokens and `Reset()` leaves `_tokens` intact. Harmless in short test runs, but unbounded memory growth in a long-lived container deployment (such as `azure-dotnet-platform`).
  3. **`DebugPage` blocked-storage fallback does not use in-memory key:** [DebugPage.tsx](demo-apps/demoapp001-react-ui/src/pages/DebugPage.tsx) (lines 11-19, 50-57) catches `localStorage.setItem` errors with comment `"the key still works for this visit (CDS-38 C-30)"`, yet `control()` calls `controlKey()` (which reads only `localStorage`) instead of passing the component's in-memory `key` state.
  4. **Unread `TestUser.DisplayName`:** [FixtureSet.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/FixtureSet.cs) (lines 8, 38) loads `displayName` from [users.json](fixtures/users.json), but [Session.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Routes/Session.cs) (line 82) returns `user.LegalName` for `displayName` (masked because both strings match in the current fixture).
  5. **Duplicate XML doc summary and unused `signOut`:** [Accounts.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Routes/Accounts.cs) (lines 178-184) has two consecutive `/// <summary>` blocks on `Canonical` (the first belongs to `Validate`); [session.tsx](demo-apps/demoapp001-react-ui/src/session.tsx) (lines 46-49) defines `signOut()` clearing client state without calling `POST /auth/logout` and has no UI caller.
- **Evidence Outline:**
  - [Profile.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Routes/Profile.cs) (lines 150, 171-177).
  - [Authentication.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/Authentication.cs) (lines 34-54).
  - [DebugPage.tsx](demo-apps/demoapp001-react-ui/src/pages/DebugPage.tsx) (lines 11-19, 50-57).
  - [Session.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Routes/Session.cs) (line 82) vs [FixtureSet.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/FixtureSet.cs) (lines 8, 38).
  - [Accounts.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Routes/Accounts.cs) (lines 178-184); [session.tsx](demo-apps/demoapp001-react-ui/src/session.tsx) (lines 46-49).
- **Impact Analysis:** None of these breaks current passing tests, but `TokenStore` growth and `ChangeMobile` locking matter if the service is reused in long-lived container environments, and `DebugPage.tsx` contradicts its own `CDS-38 C-30` comment.
- **Refactor Recommendation and Strategy:** Acquire `session.MobileLock` in `ChangeMobile`; prune expired tokens on `Issue` or `Validate` in `TokenStore`; pass `key` state into `control()` in `DebugPage.tsx`; emit `user.DisplayName` in `Session.GetMe`; fix the stray XML doc comment in `Accounts.cs`.

---

## R-10 (Low): Local test execution overhead and minor tooling portability/hardening issues

- **Risk Description/Explanation:**
  1. **Per-test `WebApplicationFactory` rebuilds:** [AccountTests.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api.Tests/AccountTests.cs) (lines 17-29), [ReportTests.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api.Tests/ReportTests.cs) (lines 15-23), [TestControlTests.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api.Tests/TestControlTests.cs) (lines 26-46), and [RulesAndRacesTests.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api.Tests/RulesAndRacesTests.cs) (lines 17-21) construct a fresh `WebApplicationFactory<Program>` in `[SetUp]`, recompiling 36 JSON schemas and reloading fixtures on every test (`437` tests took `1 m 10 s` locally vs `464 ms` for `239` pure rule tests).
  2. **Repeated `jsdom` creation in Vitest:** [vite.config.ts](demo-apps/demoapp001-react-ui/vite.config.ts) (line 12) recreates `jsdom` once per test file (12 times), which Vitest reported as `61%` of total tracked time (`128.11 s` wall clock for `216` tests).
  3. **Path-with-spaces fragility:** [client-smoke.ts](tools/client-smoke.ts) (line 8) uses `new URL(...).pathname.replace(...)` instead of `fileURLToPath`, which breaks if checked out into a directory path containing spaces (`%20`).
  4. **Unchecked fallback install exit code:** [run.mjs](test-harnesses/harness-serenity/scripts/run.mjs) (line 59) runs `spawnSync(npm, ['ci', ...])` without checking `status !== 0`.
  5. **Minor workflow and diagnostic polish:** [visual-baselines.yml](.github/workflows/visual-baselines.yml) (line 99) hardcodes an agent-branded branch prefix (`claude/visual-baselines-...`) and lines 104-116 do not guard against nested subdirectories or empty globs explicitly; [diagnostics.ts](test-harnesses/harness-serenity/src/support/diagnostics.ts) (line 19) attaches raw `last.body` on failure without redacting `tok_*` bearer tokens if a scenario fails immediately after login (caught later by `check:report`, but cleaner to redact at source).
- **Evidence Outline:** Observed timings from `dotnet test` (`1 m 10 s`) and `vitest run` (`128.11 s`, `environment 61%`); line citations above.
- **Impact Analysis:** Adds roughly 3 minutes of avoidable overhead to local feedback loops and minor portability/ergonomic friction.
- **Refactor Recommendation and Strategy:** Cache immutable `ContractModel` and `FixtureSet` singletons (or reuse `ServiceHost` via `[OneTimeSetUp]` + `POST /__test/reset` per test); evaluate `pool: 'vmThreads'` in [vite.config.ts](demo-apps/demoapp001-react-ui/vite.config.ts); switch [client-smoke.ts](tools/client-smoke.ts) to `fileURLToPath`; check `spawnSync` exit status in [run.mjs](test-harnesses/harness-serenity/scripts/run.mjs); redact `tok_[0-9a-f]{32}` in [diagnostics.ts](test-harnesses/harness-serenity/src/support/diagnostics.ts); use a neutral `visual-baselines/${{ github.run_id }}` branch prefix.

---

[<- Previous: Executive Summary](01_EXECUTIVE_SUMMARY.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z.md) | [Next: Project Review ->](03_PROJECT_REVIEWS/PROJECT_001_CREDIT_DASHBOARD_SUT.md)
