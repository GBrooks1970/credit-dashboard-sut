# Architecture Assessment

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z.md) | [Next: Migration Plans ->](07_MIGRATION_PLANS.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T21:01Z

---

## 1. Test Pyramid

- **Alignment:** Strongly inverted-pyramid-resistant and well balanced across layers:
  - **Unit / pure domain base (`584` tests):** `239` pure C# business/profile rule tests (`464 ms`), `216` React/Vitest component tests, `32` public-build guard tests, `97` harness unit tests, plus `868` static fixture/registry checks and `7` helper tests.
  - **Integration / API middle (`437` + `60` + Schemathesis):** `437` in-process ASP.NET Core `WebApplicationFactory` tests covering edge validation, auth, races, and 5-persona contract sweeps; `60` live Serenity/JS `@api` executions; and Schemathesis deterministic fuzzing over 34 operations.
  - **E2E / UI / visual apex (`59` + `128` + `294` + `34`):** `59` browser `@ui` executions, `128` axe-core accessibility scans + `294` layout checks (`exit-checks.ts`), and `34` Linux CI visual baselines, topped by the `30/30` mutation-style bug-flag proof runner.
- **Gaps:** Execution speed at the middle and component layers suffers from per-test host and `jsdom` recreation (`R-10`), and two top-level verdict scripts lack empty-input negative controls (`R-02`).

---

## 2. SOLID Principles

- **Single Responsibility Principle (SRP):**
  - *Alignment:* Pure rules ([CreditDashboard.BusinessRules](demo-apps/demoapp001-dotnet-api/CreditDashboard.BusinessRules/CreditDashboard.BusinessRules.csproj)), request edge validation ([ContractValidation.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Edge/ContractValidation.cs)), defect injection ([Defects.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/Defects.cs)), and route groups (`Session`, `Report`, `Accounts`, `Profile`, `Supporting`, `TestControl`) have crisp, non-overlapping responsibilities.
  - *Gaps:* UI step files ([account.steps.ts](test-harnesses/harness-serenity/src/ui/steps/account.steps.ts), [profile.steps.ts](test-harnesses/harness-serenity/src/ui/steps/profile.steps.ts), [overview.steps.ts](test-harnesses/harness-serenity/src/ui/steps/overview.steps.ts), [report-pages.steps.ts](test-harnesses/harness-serenity/src/ui/steps/report-pages.steps.ts)) mix Gherkin glue, multi-step workflows, raw CSS locators, fixture queries, and actor lookup helpers (`R-06`).
- **Open/Closed Principle (OCP):**
  - *Alignment:* Adding a new contract operation automatically propagates into edge validation ([ContractModel.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Edge/ContractModel.cs)), `ContractCoverageTests`, `mock-smoke.mjs`, `packages/api-client`, and harness response validation ([validate.ts](test-harnesses/harness-serenity/src/contract/validate.ts)) without rewriting validator plumbing.
  - *Gaps:* Adding a new bug flag requires touching five places (`openapi.yaml`, `bug-flags.json`, `Flags.cs`, `flags.tsx`, and `public-build-guard.mjs`), though cross-checks catch omissions reliably.
- **Liskov Substitution Principle (LSP):**
  - *Alignment:* `IControlledClock` cleanly substitutes system time and frozen time across `TokenStore`, `Report`, `Accounts`, and `Profile`; `CallAnApi` and `ControlTheTestEnvironment` extend Serenity's `Ability` without violating its contract.
  - *Gaps:* None material; the codebase favours composition and static pure functions over deep inheritance hierarchies.
- **Interface Segregation Principle (ISP):**
  - *Alignment:* Minimal, narrow interfaces throughout (`IControlledClock`, `CallOptions`, `ResponseToCheck`, `CreditClientOptions`, `SectionState` props).
  - *Gaps:* `ScenarioState` ([world.ts](test-harnesses/harness-serenity/src/support/world.ts)) acts as a catch-all mutable bag shared by `@api` and `@ui` steps, coupling unrelated concerns (`tokens`, `thatAccount`, `bodies`, `pending`, `baseUrl`) into one global object (`R-06`).
- **Dependency Inversion Principle (DIP):**
  - *Alignment:* `CreditDashboard.Api` depends on `IControlledClock`, `TimeProvider`, and `IConfiguration` abstractions via ASP.NET Core DI; the UI depends on the generated client interface (`CreditClient`) via `SessionContext`, making all 216 Vitest tests fast and deterministic without real network calls.
  - *Gaps:* [CallAnApi.ts](test-harnesses/harness-serenity/src/abilities/CallAnApi.ts) and [ControlTheTestEnvironment.ts](test-harnesses/harness-serenity/src/abilities/ControlTheTestEnvironment.ts) pull global state directly from module-level `scenario.state`, `controlKey()`, and `theContract()` rather than receiving dependencies via constructor injection (`R-06`).

---

## 3. KISS (Keep It Simple, Stupid)

- **Alignment:** Remarkably straightforward technology choices: ASP.NET Core minimal API without ORMs or MediatR bloat; pure C# functions over integer minor units; React 19 with plain CSS custom properties and hand-built accessible SVG charts (zero heavy charting or state-management frameworks); and plain Node scripts without Gulp/Webpack/Nx layers.
- **Gaps:** Maintaining five separate `package.json`/`package-lock.json` trees (without npm workspaces, per `DR-043`) increases audit and cache-key maintenance overhead, which directly contributed to `R-01` (root `--omit=dev` masking `demoapp001-react-ui`) and `R-07` (missing harness lockfile in CI cache paths).

---

## 4. YAGNI (You Aren't Gonna Need It)

- **Alignment:** Excellent restraint in scoping: stretch profile sub-pages (`address`, `employment`, `finances`), persistent databases, and unused middleware were cleanly excluded and documented (`DR-022`, `DR-067`).
- **Gaps:** [Contract.g.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Contract/Contract.g.cs) (1,940 lines of generated NSwag DTOs) plus `.config/dotnet-tools.json` and NSwag execution inside [generate-service-contract.mjs](tools/generate-service-contract.mjs) are textbook YAGNI violations because the service never instantiates or references any generated C# DTO (`R-05`). Minor secondary YAGNI: `TestUser.DisplayName` (`Session.cs` ignores it) and `Session.signOut()` (no UI caller, `R-09`).

---

## 5. REST + OpenAPI

- **Alignment:** High-calibre OpenAPI 3.1 engineering: Redocly `recommended` + strict example validation (`allowAdditionalProperties: false`), closed response objects (`additionalProperties: false` verified by `openResponseSchemas()`), RFC 9457 `application/problem+json` with deterministic `/problems/rule-violation/{outcome}` URIs (`DR-048`), proper `405 Method Not Allowed` with `Allow` header, `429` with `Retry-After`, `202 Accepted` on async email resend, `404` ownership concealment (`BR-15`), and `X-Correlation-Id` echo/generation.
- **Gaps:** `Change.date` and `Search.date` rely on `format: date` without a regex pattern or `OverridesValidator` guard (`R-03`); `Money.amountMinor` omits `format: int64` (causing NSwag to emit 32-bit `int` in unused `Contract.g.cs`, `R-05`); and Schemathesis skips 4xx Problem validation on `PATCH /me/profile/preferred-name` (`R-04`).

---

## 6. ISTQB Strategies

- **Equivalence Partitioning:** Applied systematically across personas (`excellent`, `struggling`, `thin-file`, `boundary`, `drilldown`, `error`, `slow`), account types (`creditcard`, `loan`, `mortgage`, `currentaccount`, `telecomsandutilities`, `lineofcredit`), email verification states, and redirect URL classes.
- **Boundary Value Analysis (BVA):** Strong explicit coverage on `BR-03` half-up rounding (`49.49% -> 49%`, `49.50% -> 50%`, `0%`, `100%`, `115%`, zero limit), `BR-07` `1%` steady threshold, `BR-12` 7-year payment window, `BR-13` exact 6-year closure anniversary including 29 February leap-year handling ([schema-check.mjs](fixtures/schema-check.mjs), lines 45-50), `BR-14` decimal precision and `0..60` / `0..100` limits, `PR-02` 30-rune length (including non-BMP code points), `PR-09` 60-second resend boundary, and `PR-10`/`PR-11` 10-minute / 3-attempt limits.
- **Decision Table & State Transition Testing:** Case tables authored specification-first in `DOCS/.design/business-rules-cases.md`, `profile-rules-cases.md`, and `operations-cases.md`; state transitions tested across email verified -> changed -> unverified -> verified, mobile unverified -> wrong attempts -> voided / verified, summary feedback toggling, and token issued -> clock moved -> expired / logged out.
- **Mutation / Negative-Control Testing:** The 30-flag bug-flag proof runner functions as an explicit, automated mutation-testing suite verifying that every planted defect breaks its designated catcher for the specific expected reason, complemented by `@ts-expect-error` negative type tests and `failswith.test.mjs`. The remaining ISTQB gap is missing negative-control tests for empty/missing inputs on the gate scripts themselves (`R-02`, `CDS-C1` to `CDS-C4`).

---

## 7. Pedagogical Comments

- **Alignment:** Consistently strong throughout C#, TypeScript, workflows, and tooling. Comments explain *why* invariants exist and cite the governing decision or review finding (for example `DR-042`, `CDS-38 A-04`, `CDS-46`, `CDS-48 B-06`), making the repository genuinely instructive for mid-level QA engineers.
- **Gaps:** Two misleading comments were caught: [DebugPage.tsx](demo-apps/demoapp001-react-ui/src/pages/DebugPage.tsx) (line 55) claims the key still works when storage is blocked (`R-09`), and [Accounts.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Routes/Accounts.cs) (lines 178-184) has a misplaced duplicate XML `<summary>` above `Canonical` (`R-09`).

---

[<- Previous: Recommendations](05_RECOMMENDATIONS.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z.md) | [Next: Migration Plans ->](07_MIGRATION_PLANS.md)
