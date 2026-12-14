# Cross-Project Analysis (Cross-Cutting Within Repository)

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z.md) | [Next: Recommendations ->](05_RECOMMENDATIONS.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T21:01Z

Per the single-repository customisation of the code-review template, this section analyses cross-cutting alignment across the repository's internal subsystems: OpenAPI contract, `.NET 10` service, React 19 UI, generated TypeScript client, fixtures, Serenity/JS harness, CI workflows, and documentation.

---

## 1. Tool-Agnostic Tests

- **Executable Gherkin specifications are strictly tool-agnostic:** All 23 files under [features-shared/](features-shared/) express domain behaviour (`Alex holds the "drilldown" persona`, `Alex sets their preferred name to "Ally"`) with zero Playwright selectors, HTTP verbs, or Serenity/JS idioms, meaning another runner (for example, Reqnroll in C# or pytest-bdd in Python) could bind the same store without editing a feature line.
- **Pure business rules are decoupled from ASP.NET and NUnit specifics:** [CreditDashboard.BusinessRules](demo-apps/demoapp001-dotnet-api/CreditDashboard.BusinessRules/CreditDashboard.BusinessRules.csproj) has zero framework dependencies; its 239 tests execute directly against pure static functions in `464 ms`.
- **Exit checks and visual checks are intentionally Playwright-bound:** [exit-checks.ts](test-harnesses/harness-serenity/src/exit/exit-checks.ts) (`@axe-core/playwright`) and [visual.spec.ts](test-harnesses/harness-serenity/src/visual/visual.spec.ts) (`@playwright/test`) are tool-specific verification harnesses by design, cleanly separated from the Gherkin behaviour store.
- **Step glue couples directly to Serenity/JS Web and Node `fetch`:** Because `@api` steps invoke `CallAnApi` directly and `@ui` steps inline `PageElement`/`By.css` calls without an intermediate Task/Target abstraction (`R-06`), migrating step glue to another engine would require rewriting step definitions rather than swapping an adapter layer.

---

## 2. Code-Agnostic Tests

- **External black-box suites are fully language-agnostic:** The `@api` Serenity/JS scenarios (`60` executions), `@ui` scenarios (`59` executions), Schemathesis property-based suite ([schemathesis-run.mjs](tools/schemathesis-run.mjs)), and Prism mock smoke ([mock-smoke.mjs](tools/mock-smoke.mjs)) interact purely over HTTP/JSON and the browser DOM; the ASP.NET Core backend could be replaced by Node, Go, or Python without altering a single Gherkin scenario or contract check.
- **Independent contract reader enforces true black-box verification:** Per `DR-042`, [validate.ts](test-harnesses/harness-serenity/src/contract/validate.ts) parses [openapi.yaml](DOCS/.architecture/openapi.yaml) directly with Ajv 2020 rather than importing `packages/api-client` or C# DTOs, preventing shared-code blind spots.
- **Bug-flag proof runner spans four heterogeneous test layers:** [prove-flags.ts](test-harnesses/harness-serenity/src/flags/prove-flags.ts) orchestrates Cucumber (`@api`/`@ui`), Playwright exit checks, Playwright visual checks, and Vitest component tests uniformly via [bug-flags.json](fixtures/bug-flags.json) and `HARNESS_BUGS`/`CDS_FLAGS`.

---

## 3. Single Source of Truth

- **OpenAPI 3.1 contract as the authoritative API source:** [openapi.yaml](DOCS/.architecture/openapi.yaml) feeds Redocly lint, [persona.schema.json](fixtures/persona.schema.json), Prism mock, `packages/api-client` (`schema.d.ts`, drift-checked), `CreditDashboard.Api/Contract/contract.json` (drift-checked), Schemathesis, and the Serenity/JS Ajv validator.
- **Shared fixtures and backlog-driven Kanban:** Persona JSON files are copied from [fixtures/](fixtures/) into the `.NET` build output via [CreditDashboard.Api.csproj](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/CreditDashboard.Api.csproj) (lines 22-25) and read in place by the harness, while `credit-dashboard-sut_implementation-kanban_v1.html` is generated and drift-checked from [backlog.md](DOCS/backlog.md).
- **Three places where single-source discipline slips:** (1) Bug-flag lists are duplicated across [openapi.yaml](DOCS/.architecture/openapi.yaml), [bug-flags.json](fixtures/bug-flags.json), [Flags.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/Flags.cs), [flags.tsx](demo-apps/demoapp001-react-ui/src/flags.tsx), and [public-build-guard.mjs](demo-apps/demoapp001-react-ui/scripts/public-build-guard.mjs) (mitigated well by cross-checks in `schema-check.mjs`, `FlagTests`, TypeScript exhaustiveness, and `public-build-guard.test.mjs`); (2) `Contract.g.cs` is generated but unused (`R-05`); and (3) [manifest.ts](test-harnesses/harness-serenity/src/report/manifest.ts) uses a custom regex Gherkin parser instead of `@cucumber/gherkin` (while [check-gherkin.py](tools/check-gherkin.py) uses `gherkin-official`).

---

## 4. API Contract Compliance

- **Multi-layered contract enforcement:** Every incoming request is validated against embedded `contract.json` at the ASP.NET Core edge ([ContractValidation.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Edge/ContractValidation.cs)); [ContractCoverageTests.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api.Tests/ContractCoverageTests.cs) asserts exact 1-to-1 parity across all 36 operations; [OperationResponseTests.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api.Tests/OperationResponseTests.cs) validates responses across 5 personas; every response schema object is closed (`additionalProperties: false`) and pinned by `openResponseSchemas()` in [validate.ts](test-harnesses/harness-serenity/src/contract/validate.ts); and [api-client](packages/api-client/test/types-negative.ts) adds compile-time negative type checks.
- **Concrete compliance edge gaps identified:**
  - `format: date` on `Change.date` and `Search.date` is not validated at the edge or in [OverridesValidator.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/OverridesValidator.cs) (`R-03`).
  - [schemathesis_hooks.py](tools/schemathesis_hooks.py) skips `$ref` `application/problem+json` error responses for `PATCH /me/profile/preferred-name` (`R-04`).
  - Unused [Contract.g.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Contract/Contract.g.cs) types `Money.AmountMinor` as `int` rather than `long` (`R-05`).

---

## 5. Screenplay Parity

- **Single Serenity/JS harness, asymmetric Screenplay usage:** Both `api` and `ui` profiles share `STAGE_MANAGER` (`ControlTheTestEnvironment`) and `arrange.steps.ts` through [cucumber.mjs](test-harnesses/harness-serenity/cucumber.mjs), ensuring consistent fixture/clock/flag orchestration across layers.
- **Divergence between `@api` and `@ui` step architecture:** `@ui` steps execute Serenity/JS Web interactions through `actorCalled(name).attemptsTo(...)` and `@serenity-js/assertions` (`Ensure.that`), whereas `@api` steps bypass `attemptsTo` completely, calling `abilityTo(CallAnApi).request(...)` and `node:assert/strict` directly (`R-06`).
- **Shared state and helper duplication:** Both profiles rely on global mutable `scenario.state` ([world.ts](test-harnesses/harness-serenity/src/support/world.ts)) rather than actor Notes/Questions, and four `@ui` step files copy-paste identical actor/locator helper functions (`R-06`).

---

## 6. Batch File Design

- N/A - This repository uses cross-platform Node (`.mjs`/`.ts`) and Python (`.py`) scripts ([verify.mjs](tools/verify.mjs), [run.mjs](test-harnesses/harness-serenity/scripts/run.mjs)) rather than Windows `.bat` or PowerShell `.ps1` batch files; script orchestration quality is evaluated under Single Source of Truth, Logging Alignment, and `R-10`.

---

## 7. Documentation Alignment

- **Strong historical audit trail:** Decision register (`DR-001` to `DR-068`), 14 decision briefs, 24 implementation logs, and committed Phase 5 proof tables ([phase-5-bug-flag-proof_2026-10-23.md](DOCS/evidence/phase-5-bug-flag-proof_2026-10-23.md)) document *why* choices were made with rare rigour.
- **Post-closure metadata drift (`R-08`):** [backlog.md](DOCS/backlog.md) has an internal version mismatch (`version: 87` vs prose `Version: 86` / "two unauthorised candidates" / `2026-12-12`, while listing four candidates through `2026-12-13`), [implementation-plans/_index.md](DOCS/implementation-plans/_index.md) has stale `approved`/`in-progress` rows (`CDS-29`, `CDS-37`, `LIFECYCLE-PILOTS` awaiting draft PR #148), and [harness-design.md](DOCS/.design/harness-design.md) still states `status: draft`, `32` `@api` scenarios, and `Serenity/JS 3.48.1`.
- **Stale security audit claims (`R-01`):** [README.md](README.md) (line 101) and [backlog.md](DOCS/backlog.md) (lines 357-363) no longer match current `npm audit` output across the five Node packages.

---

## 8. Logging Alignment

- **Consistent single-line result summaries across tooling:** [verify.mjs](tools/verify.mjs), [schema-check.mjs](fixtures/schema-check.mjs), [exit-checks.ts](test-harnesses/harness-serenity/src/exit/exit-checks.ts), and [prove-flags.ts](test-harnesses/harness-serenity/src/flags/prove-flags.ts) emit clear `pass`/`FAIL` lines and exit-code summaries tailored for CI logs and GitHub step summaries.
- **Structured service log handling and correlation IDs:** [Faults.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Edge/Faults.cs) enforces validated `X-Correlation-Id` headers on every HTTP response and logs unhandled exceptions server-side while returning sanitised RFC 9457 `500` Problem bodies; [run.mjs](test-harnesses/harness-serenity/scripts/run.mjs) and [schemathesis-run.mjs](tools/schemathesis-run.mjs) route service logs to temp files to prevent pipe deadlocks and upload them on `flags` CI failure.
- **Diagnostic redaction hygiene:** [diagnostics.ts](test-harnesses/harness-serenity/src/support/diagnostics.ts) (line 19) attaches up to 2,000 characters of `last.body` on scenario failure without stripping `tok_*` tokens (relies on [checks.ts](test-harnesses/harness-serenity/src/report/checks.ts) downstream rather than redacting at source, `R-10`).

---

## 9. Test Coverage Metrics

- **Verified locally in this review (`100%` passing):**
  - `.NET` pure business/profile rules: `239` tests (`464 ms`), `15/15` BR rules and `8/8` enforceable PR rules (`3` documented exemptions) verified by [TraceabilityTests.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.BusinessRules.Tests/TraceabilityTests.cs).
  - `.NET` ASP.NET Core API tests: `437` tests (`1 m 10 s`), `36/36` operations mapped and contract-verified across `5` personas.
  - React 19 UI component & build-guard tests: `216` Vitest tests (`128.11 s`) + `32` public-build guard tests (`597 ms`).
  - Serenity/JS harness unit tests: `97` tests (`21.8 s`) across contract validation, parallel guard, flag verdict/reset, visual baseline manifest, report/site secret scanning, and feature manifest parsing.
  - Fixture & Gherkin static gates: `868` fixture/registry/spec checks (`+7` `failswith` tests); `23` feature files, `77` scenarios/outlines (`60` `@api` executions + `59` `@ui` executions = `119` total); `15/15` BR tags, `10/11` PR tags (`PR-05` deferred).
- **Declared heavyweight coverage (verified by code inspection and committed CI evidence, not re-executed here):** `128` axe-core WCAG 2.0-2.2 A/AA scans + `294` layout checks (`exit-checks.ts`), `8` semantic-rule browser tests (`semantic-rules.test.ts`), `34` Linux CI visual baselines (`visual-baselines/`), Schemathesis deterministic fuzzing (`34/36` operations; excludes `logout` and `testSetBugs`), and `30/30` bug flags proved caught in [phase-5-bug-flag-proof_2026-10-23.md](DOCS/evidence/phase-5-bug-flag-proof_2026-10-23.md).

---

[<- Previous: Project Review](03_PROJECT_REVIEWS/PROJECT_001_CREDIT_DASHBOARD_SUT.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z.md) | [Next: Recommendations ->](05_RECOMMENDATIONS.md)
