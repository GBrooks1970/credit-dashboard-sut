# Recommendations

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z.md) | [Next: Architecture Assessment ->](06_ARCHITECTURE_ASSESSMENT.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T21:01Z

All recommendations respect the repository's closed status (`2026-10-23`) and DR-041 governance: any substantive code, dependency, or workflow change requires an explicit owner decision and an approved implementation plan before execution.

---

## Recommended Refactors

- **Remediate production `react-router` advisory and institute multi-package audit visibility (`R-01`):** Upgrade `react-router` from `8.4.0` to `8.5.4` in [demo-apps/demoapp001-react-ui/package.json](demo-apps/demoapp001-react-ui/package.json), refresh fixable transitive lockfile advisories (`undici`, `follow-redirects`, `fast-uri`, `fast-xml-parser`, `qs`), and add a lightweight scheduled/PR audit workflow scanning all five `package-lock.json` files and `CreditDashboard.sln`.
- **Harden empty-input verdict gates (`R-02`, `CDS-C1` to `CDS-C4`):** Make [prove-flags.ts](test-harnesses/harness-serenity/src/flags/prove-flags.ts) exit non-zero when zero flags are judged or fewer than the registry's implemented count ran without a filter, make [checks.ts](test-harnesses/harness-serenity/src/report/checks.ts) reject empty `expected.api` or `expected.ui` manifests, and add negative-control tests across the remaining gates.
- **Close edge-validation and Schemathesis blind spots (`R-03`, `R-04`):** Add `yyyy-MM-dd` validation for `changes[].date` and `searches[].date` in [OverridesValidator.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/OverridesValidator.cs), harden `"number"` handling in [ContractModel.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Edge/ContractModel.cs), and dereference `$ref` + `application/problem+json` responses inside [schemathesis_hooks.py](tools/schemathesis_hooks.py).
- **Eliminate dead `Contract.g.cs` or adopt typed DTOs (`R-05`):** Remove unused NSwag generation (`Contract.g.cs` and `.config/dotnet-tools.json`) while preserving embedded `contract.json` edge validation and `OperationResponseTests` (simplest path, matching `currency-float` defect injection), or add `format: int64` to `openapi.yaml` and wire the generated DTOs into route handlers.
- **Complete Screenplay layering in `harness-serenity` (`R-06`):** Introduce `Task`/`Interaction`/`Question` wrappers around `CallAnApi`, extract duplicated UI actor/locator helpers into a shared module plus page target maps, and replace the manual `setTimeout` focus polling loop in [overview.steps.ts](test-harnesses/harness-serenity/src/ui/steps/overview.steps.ts) with a Serenity `Question` + `Wait.until`.

---

## Next Steps

- **Decide maintenance posture for `R-01` and `azure-dotnet-platform`:** Owner to decide whether to authorise a single bounded maintenance pass covering `R-01` (`react-router` `8.5.4` + lockfile refreshes), `R-02` (`CDS-C1`/`CDS-C2`), `R-03`, and `R-04`, or keep `credit-dashboard-sut` frozen and document the `react-router` non-SSR exception explicitly in [README.md](README.md) and DR-051.
- **Reconcile open PR #148 and stale documentation metadata (`R-08`):** Merge or close draft PR #148 (`codex/lifecycle-pilot-delivery`), align [backlog.md](DOCS/backlog.md) prose header (`Version: 87`, four candidates, `2026-12-13`), mark `CDS-29` and `CDS-37` delivered in [implementation-plans/_index.md](DOCS/implementation-plans/_index.md), and update [harness-design.md](DOCS/.design/harness-design.md) (`status: accepted`, 33 `@api` scenarios / 60 executions, Serenity/JS `3.49.0`).
- **Patch quick CI hygiene wins (`R-07`):** Add `test-harnesses/harness-serenity/package-lock.json` and pip caching to `specification` in [ci.yml](.github/workflows/ci.yml), pin `ui` to `ubuntu-24.04`, update the Kanban canary from `CDS-28` to `CDS-48` in [site.ts](test-harnesses/harness-serenity/src/report/site.ts) and [pages.yml](.github/workflows/pages.yml), and add a job timeout to [pages.yml](.github/workflows/pages.yml).
- **Fix low-effort correctness nits (`R-09`):** Lock `session.MobileLock` in `ChangeMobile`, pass React `key` state into `control()` in [DebugPage.tsx](demo-apps/demoapp001-react-ui/src/pages/DebugPage.tsx), emit `user.DisplayName` in `Session.GetMe`, and add lazy expired-token eviction in `TokenStore`.

---

## Future Project Ideas

- **Faster local test-loop optimisation (`R-10`):** Cache immutable `ContractModel` and `FixtureSet` instances across `CreditDashboard.Api.Tests` (or reuse `ServiceHost` per fixture with `/__test/reset`) and test `pool: 'vmThreads'` in [vite.config.ts](demo-apps/demoapp001-react-ui/vite.config.ts) to cut combined `.NET` + React unit-test wall time from ~3.3 minutes to under 30 seconds.
- **Official `@cucumber/gherkin` parser for report manifests:** Replace the hand-rolled line scanner in [manifest.ts](test-harnesses/harness-serenity/src/report/manifest.ts) with `@cucumber/gherkin` so `Rule:` blocks, doc strings, and future Gherkin syntax are parsed identically to Cucumber itself.
- **Containerised SUT release tag for downstream consumers:** If `credit-dashboard-sut` continues to serve as the pinned SUT for `azure-dotnet-platform`, publish an immutable Git tag and a multi-stage `Dockerfile` (with `TEST_CONTROL=false` by default and `TokenStore` expiry pruning) so downstream infrastructure pipelines consume a versioned artefact rather than an untagged commit SHA.
- **Second consumer harness demonstrating true Screenplay portability:** Adding a compact Playwright-only or Reqnroll consumer against [features-shared/](features-shared/) would prove the tool-agnostic claim in practice and complement the existing Serenity/JS showcase.

---

[<- Previous: Cross-Project Analysis](04_CROSS_PROJECT_ANALYSIS.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z.md) | [Next: Architecture Assessment ->](06_ARCHITECTURE_ASSESSMENT.md)
