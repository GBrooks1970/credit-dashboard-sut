# Executive Summary

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z.md) | [Next: Risks and Issues ->](02_RISKS_AND_ISSUES.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T21:01Z
**Project State:** Closed on 2026-10-23 (48 of 48 backlog items Done per [backlog.md](DOCS/backlog.md), terminal handover v22 FINAL; four unauthorised post-closure negative-control candidates `CDS-C1` to `CDS-C4` recorded on 2026-12-12/13; draft PR #148 open for lifecycle-pilot delivery reconciliation).

---

## Overall Verdict

`credit-dashboard-sut` (*ScoreHarbour*) is an unusually disciplined, specification-driven system under test and test-automation showcase. Every lightweight static, schema, unit, component, and in-process API check executed during this review passed completely (`676/676` .NET tests, `216/216` React component tests, `32/32` public-build guard tests, `97/97` harness unit tests, `868/868` fixture checks + `7/7` helper tests, clean Redocly lint, clean Gherkin rule coverage, current TypeScript client types, and synced Kanban board). At the same time, this independent fresh-context review identified concrete, evidence-backed gaps: a previously unreported HIGH production dependency vulnerability in `react-router` contradicting [README.md](README.md), empty-input weaknesses in two gate scripts (corroborating `CDS-C1` and `CDS-C2`), unvalidated override dates on `changes` and `searches` causing HTTP 500 faults, a Schemathesis hook gap on `PATCH /me/profile/preferred-name` error responses, 1,940 lines of unused NSwag DTOs, partial Screenplay Pattern layering in the harness, CI caching/pinning inconsistencies, and metadata drift in [backlog.md](DOCS/backlog.md) and [implementation-plans/_index.md](DOCS/implementation-plans/_index.md).

---

## Design Quality

- **Genuine specification-first backbone:** One OpenAPI 3.1 contract ([openapi.yaml](DOCS/.architecture/openapi.yaml)) drives Redocly lint, fixture JSON Schema validation, Prism mocking, a generated TypeScript client ([api-client](packages/api-client/package.json)), edge request validation in ASP.NET Core ([ContractValidation.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Edge/ContractValidation.cs)), Schemathesis property-based testing, and strict Ajv response validation in the harness ([validate.ts](test-harnesses/harness-serenity/src/contract/validate.ts)).
- **Clean domain-rule isolation:** Business rules `BR-01` to `BR-15` and profile rules `PR-02` to `PR-11` live in a pure, framework-free C# class library ([CreditDashboard.BusinessRules](demo-apps/demoapp001-dotnet-api/CreditDashboard.BusinessRules/CreditDashboard.BusinessRules.csproj)) operating on integer minor units (`long`) and `DateOnly`, while all 9 server-side bug flags are confined to call-site wrappers in [Defects.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/Defects.cs) so the rules library remains uncorrupted.
- **Strong defect-injection and build-isolation discipline:** All 21 UI bug flags are guarded behind constant `TEST_BUILD && flagOn(...)` branches, built into `dist-test/` rather than `dist/`, and independently verified by [public-build-guard.mjs](demo-apps/demoapp001-react-ui/scripts/public-build-guard.mjs) (32 unit tests) so test-only code never leaks into public bundles.
- **Architectural dissonance in two places:** First, the ASP.NET Core service regenerates and commits 1,940 lines of NSwag DTOs ([Contract.g.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Contract/Contract.g.cs)) that zero files reference, building every response from untyped `JsonObject` nodes instead (`R-05`). Second, the Serenity/JS harness omits Screenplay `Task`, `Question`, and UI target layers, invoking abilities directly in API steps and repeating locator/actor helpers across UI step files (`R-06`).

---

## Code Quality

- **High defensive engineering maturity:** Previous independent review rounds (`CDS-18`, `CDS-38`, `CDS-48`) visibly hardened the codebase: strict UTF-8 and duplicate-key JSON scanning ([ContractValidation.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Edge/ContractValidation.cs), lines 87-175), constant-time credential and control-key comparisons ([Session.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Routes/Session.cs), line 56; [TestControlGate.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/TestControlGate.cs), line 52), race-safe locking on email resends and mobile verification attempts, URL-parser-backed open-redirect filtering ([safeRedirect.ts](demo-apps/demoapp001-react-ui/src/safeRedirect.ts)), and stale-response cancellation (`useLatest`).
- **Residual correctness defects remain at edge boundaries:** [OverridesValidator.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/OverridesValidator.cs) forgets to validate `date` strings on `changes` and `searches` overrides (`R-03`); [schemathesis_hooks.py](tools/schemathesis_hooks.py) skips `$ref` and `application/problem+json` error responses on `PATCH /me/profile/preferred-name` (`R-04`); `ChangeMobile` omits `MobileLock` (`R-09`); and [DebugPage.tsx](demo-apps/demoapp001-react-ui/src/pages/DebugPage.tsx) ignores its in-memory key when `localStorage` is blocked (`R-09`).
- **Test-suite speed bottleneck:** Recreating `WebApplicationFactory<Program>` in `[SetUp]` for every test causes 437 API tests to take `1 m 10 s` (versus `464 ms` for 239 pure rule tests), and recreating `jsdom` 12 times consumes 61% of the `128.11 s` React component test run (`R-10`).
- **Clean static hygiene and strict typing:** Strict TypeScript passes cleanly across `packages/api-client`, `demoapp001-react-ui`, and `harness-serenity`; `<TreatWarningsAsErrors>true</TreatWarningsAsErrors>` holds across C# projects; and negative type tests (`@ts-expect-error`) actively prove compile-time contract safety.

---

## Main Highlights

- **End-to-end traceability from specification to proof:** Every business rule `BR-01` to `BR-15` is verified simultaneously by [TraceabilityTests.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.BusinessRules.Tests/TraceabilityTests.cs), [check-gherkin.py](tools/check-gherkin.py), and [schema-check.mjs](fixtures/schema-check.mjs), eliminating silent coverage gaps.
- **Switchable 30-flag defect catalogue with mutation-grade proof design:** [bug-flags.json](fixtures/bug-flags.json) binds all 30 flags (9 service, 21 UI) to specific failure assertions checked against overly generic strings by [failswith.mjs](fixtures/failswith.mjs), with durable Phase 5 CI evidence committed in [phase-5-bug-flag-proof_2026-10-23.md](DOCS/evidence/phase-5-bug-flag-proof_2026-10-23.md).
- **Thoughtful security and CI craft:** GitHub Actions workflows pin every third-party action to a full 40-character commit SHA, default to `permissions: contents: read` with `persist-credentials: false`, separate untrusted baseline generation from the `contents: write` branch-push job in [visual-baselines.yml](.github/workflows/visual-baselines.yml), and scan published Serenity reports by file magic bytes for leaked keys and `tok_*` tokens ([files.ts](test-harnesses/harness-serenity/src/report/files.ts)).
- **Business-readable Gherkin specifications:** The 23 feature files (77 scenarios and outlines, 119 executions across `@api` and `@ui`) stay completely free of CSS selectors, HTTP paths, and JSON field names, serving cleanly as executable documentation.

---

## Pedagogical Value

- **Strong demonstration of senior QA judgement:** The decision register ([decision-register.md](DOCS/decision-register.md), `DR-001` to `DR-068`), 14 decision briefs, and transparent recording of known limits (`DR-067`, `DR-068`) teach mid-level engineers how to reason about trade-offs, testability seams, and evidence durability rather than chasing vanity green builds.
- **High-signal "why" comments throughout the codebase:** Comments consistently explain *why* a guard exists (for example, why service logs go to files rather than pipes in [run.mjs](test-harnesses/harness-serenity/scripts/run.mjs), why `inert` cleanup delays focus restoration in [SummarySection.tsx](demo-apps/demoapp001-react-ui/src/pages/overview/SummarySection.tsx), and why `ubuntu-24.04` is pinned in [visual.yml](.github/workflows/visual.yml)).
- **Two teaching blind spots to be candid about:** A reader studying this repository to learn Screenplay will see Abilities and Web interactions, not canonical Tasks/Questions/Targets (`R-06`), and a reader expecting NSwag DTOs to drive the C# minimal API will discover untyped `JsonObject` handlers beside an unused 1,940-line `Contract.g.cs` (`R-05`).

---

## Validation Summary and Scope

Lightweight, non-mutating static, schema, unit, component, in-process API, and security-audit checks were executed against already-installed local dependencies (Node `v24.18.0`, .NET SDK `10.0.405`, Python `3.13.1`). Every executed test and static check passed (`100%` green); dependency audits surfaced `R-01`. Heavyweight steps (`npm ci`, Prism mock smoke, `dotnet tool restore` / NSwag drift, Schemathesis live fuzzing, live Serenity/JS `@api`/`@ui` runs, `vite build`, axe-core/layout exit checks, visual regression, bug-flag proof, and Java Serenity HTML report generation) were intentionally skipped per review instructions and are catalogued in [ANNEX/VALIDATION_AND_METRICS.md](ANNEX/VALIDATION_AND_METRICS.md).

---

## Recorded Questions (Unattended Review)

Because this review ran unattended, the following owner decisions are recorded rather than awaited:

1. **Production advisory disposition (`R-01`):** Should `credit-dashboard-sut` remain closed with the `react-router` `8.4.0` HIGH advisories (`GHSA-2rq8-3rm6-2w8f`, `GHSA-qhgm-jj2j-75wj`) recorded as a documented non-SSR exception in [README.md](README.md) / DR-051, or should a narrow maintenance plan be authorised to bump `react-router` to `8.5.4` (and refresh fixable lockfiles), especially because a private downstream portfolio deployment project builds its container from a pinned commit of this repository?
2. **Closure metadata and open PR #148 (`R-08`):** Should draft PR #148 (`Record verified delivery of the documentation workflow in #147`) be finalised/merged and accompanied by reconciling the stale metadata in [backlog.md](DOCS/backlog.md) (Version 86 vs 87; two vs four candidates), [implementation-plans/_index.md](DOCS/implementation-plans/_index.md) (`CDS-29`, `CDS-37`), and [harness-design.md](DOCS/.design/harness-design.md)?
3. **Post-closure candidates (`R-02`):** Should `CDS-C1` to `CDS-C4` remain parked as documented post-closure exceptions, or be bundled with `R-01`, `R-03`, and `R-04` into a single bounded maintenance pass?

> **Repair note (2026-12-14, owner-authorised via XPS-01 T0-A):** Redacted one hidden-project name in Question 1 so the portfolio public-export guard passes without altering review findings.

---

[<- Previous: Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z.md) | [Next: Risks and Issues ->](02_RISKS_AND_ISSUES.md)
