# Code Review: credit-dashboard-sut

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T21:01Z
**Commit Reviewed:** `605494c` (`main`, `605494c2e5106d2cf473d2be4a999efad1b52f31`)
**Scope:** Full repository code review of `credit-dashboard-sut` against [backlog.md](DOCS/backlog.md), OpenAPI contract [openapi.yaml](DOCS/.architecture/openapi.yaml), and portfolio layout conventions (lightweight non-mutating validation; heavyweight live browser/Prism/Schemathesis/bug-flag suites intentionally skipped).

---

## Table of Contents

1. [Executive Summary](01_EXECUTIVE_SUMMARY.md) - High-level verdict on design quality, code quality, strengths, pedagogical value, validation scope, and unattended review questions.
2. [Risks and Issues](02_RISKS_AND_ISSUES.md) - Ten prioritised findings (High to Low) with file paths, line numbers, impact analysis, remediation strategies, and explicit backlog contradictions.
3. [Project Reviews](03_PROJECT_REVIEWS/PROJECT_001_CREDIT_DASHBOARD_SUT.md) - Single-repository deep review covering architecture, runtime lifecycle, test isolation, data/auth setup, deferred coverage, CI, and documentation alignment.
4. [Cross-Project Analysis](04_CROSS_PROJECT_ANALYSIS.md) - Cross-cutting assessment across contract, service, UI, Serenity/JS harness, CI workflows, fixtures, and documentation.
5. [Recommendations](05_RECOMMENDATIONS.md) - Actionable refactors, immediate next steps, and longer-term enhancement ideas.
6. [Architecture Assessment](06_ARCHITECTURE_ASSESSMENT.md) - Evaluation against the Test Pyramid, SOLID, KISS, YAGNI, REST + OpenAPI, ISTQB techniques, and pedagogical commenting.
7. [Migration Plans](07_MIGRATION_PLANS.md) - Concrete plans for single-source feature governance, Docker Compose local development (including downstream reuse), and GitHub Actions CI hardening.
8. [Annex A: Dependency, Security, and Licence Pass](ANNEX/DEPENDENCY_SECURITY_LICENCE.md) - Full `npm audit`, `dotnet list --vulnerable`, secret scan, injection/unsafe-input review, and MIT licence verification.
9. [Annex B: Validation Scope and Metrics](ANNEX/VALIDATION_AND_METRICS.md) - Exact commands run, empirical test counts and durations, explicitly skipped heavyweight checks, and repository metrics.

---

## Structure Summary

This review follows the single-repository customisation of the portfolio code review template:

- [01_EXECUTIVE_SUMMARY.md](01_EXECUTIVE_SUMMARY.md) and [02_RISKS_AND_ISSUES.md](02_RISKS_AND_ISSUES.md) give decision-makers and hiring managers the headline judgement and exact defect list.
- [03_PROJECT_REVIEWS/PROJECT_001_CREDIT_DASHBOARD_SUT.md](03_PROJECT_REVIEWS/PROJECT_001_CREDIT_DASHBOARD_SUT.md) contains the single project review covering every active layer (`.NET 10` API and rules, React 19 UI, TypeScript client, Serenity/JS harness, fixtures, and CI).
- [04_CROSS_PROJECT_ANALYSIS.md](04_CROSS_PROJECT_ANALYSIS.md) evaluates cross-cutting concerns within the monorepo rather than across separate repositories.
- [05_RECOMMENDATIONS.md](05_RECOMMENDATIONS.md), [06_ARCHITECTURE_ASSESSMENT.md](06_ARCHITECTURE_ASSESSMENT.md), and [07_MIGRATION_PLANS.md](07_MIGRATION_PLANS.md) provide engineering trade-offs and concrete improvement plans.
- [ANNEX/DEPENDENCY_SECURITY_LICENCE.md](ANNEX/DEPENDENCY_SECURITY_LICENCE.md) and [ANNEX/VALIDATION_AND_METRICS.md](ANNEX/VALIDATION_AND_METRICS.md) preserve raw audit outputs and exact validation boundaries.

---

## Key Findings

1. **R-01 (High) - Unreported HIGH production dependency vulnerability in `react-router` (`8.4.0`), contradicting [README.md](README.md):** `npm --prefix demo-apps/demoapp001-react-ui audit --omit=dev` reports 1 High vulnerability (`GHSA-2rq8-3rm6-2w8f`, `GHSA-qhgm-jj2j-75wj`, fixed in `8.5.4`), directly contradicting [README.md](README.md) (line 101) claiming 0 production findings; root, `fixtures/`, and harness dev trees also show drifted advisories (`11` root dev findings vs `15` documented) with no CI audit gate and Dependabot disabled.
2. **R-02 (High) - Degenerate empty-input passes in verdict gates (corroborating post-closure candidates `CDS-C1` and `CDS-C2`):** [prove-flags.ts](test-harnesses/harness-serenity/src/flags/prove-flags.ts) (lines 179-185) exits `0` (`0 of 0 caught`) on an empty or all-pending flag registry, and [checks.ts](test-harnesses/harness-serenity/src/report/checks.ts) (lines 81-118) with [check-report.ts](test-harnesses/harness-serenity/scripts/check-report.ts) (lines 19-29) passes when both expected features and recorded JSON are empty.
3. **R-03 (Medium) - Unvalidated `format: date` in `changes` and `searches` test-control overrides triggers 500 faults:** [OverridesValidator.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/OverridesValidator.cs) (lines 22-46) validates dates on `accounts` overrides but skips `changes[].date` and `searches[].date`, allowing malformed dates to bind (`204`) and subsequently crash [Report.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Routes/Report.cs) (line 51) with HTTP 500; [ContractModel.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Edge/ContractModel.cs) (line 206) also throws on non-JSON `double` literals (`NaN`/`Infinity`).
4. **R-04 (Medium) - Schemathesis custom hook skips 4xx `application/problem+json` schema checks on `PATCH /me/profile/preferred-name`:** [schemathesis.toml](schemathesis.toml) (lines 61-64) disables built-in `response_schema_conformance` for the whole operation, while [schemathesis_hooks.py](tools/schemathesis_hooks.py) (lines 40-43) only checks inline `application/json` without resolving `$ref` responses or `application/problem+json`.
5. **R-05 (Medium) & R-06 (Medium) - Architectural gaps in generated C# DTOs and Screenplay layering:** [Contract.g.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Contract/Contract.g.cs) (1,940 lines of NSwag-generated DTOs, with `int` instead of `long` on `Money.AmountMinor`) is completely unused by the service; in the harness, API steps bypass `actor.attemptsTo(...)` and both API and UI layers lack reusable Screenplay `Task`, `Question`, and UI target abstractions.

---

## Navigation Guide

- **For hiring managers and technical leads:** Start with [01_EXECUTIVE_SUMMARY.md](01_EXECUTIVE_SUMMARY.md), then inspect [02_RISKS_AND_ISSUES.md](02_RISKS_AND_ISSUES.md) and [06_ARCHITECTURE_ASSESSMENT.md](06_ARCHITECTURE_ASSESSMENT.md).
- **For the engineer maintaining or reopening the repository:** Review [02_RISKS_AND_ISSUES.md](02_RISKS_AND_ISSUES.md), [05_RECOMMENDATIONS.md](05_RECOMMENDATIONS.md), and [ANNEX/DEPENDENCY_SECURITY_LICENCE.md](ANNEX/DEPENDENCY_SECURITY_LICENCE.md), then cross-check with [07_MIGRATION_PLANS.md](07_MIGRATION_PLANS.md).
- **For auditability and evidence verification:** Read [ANNEX/VALIDATION_AND_METRICS.md](ANNEX/VALIDATION_AND_METRICS.md) for exact commands run, test counts, and deliberately skipped heavyweight checks.
- **Cross-references:** Risk IDs `R-01` through `R-10` in [02_RISKS_AND_ISSUES.md](02_RISKS_AND_ISSUES.md) are cited directly in [03_PROJECT_REVIEWS/PROJECT_001_CREDIT_DASHBOARD_SUT.md](03_PROJECT_REVIEWS/PROJECT_001_CREDIT_DASHBOARD_SUT.md), [04_CROSS_PROJECT_ANALYSIS.md](04_CROSS_PROJECT_ANALYSIS.md), [05_RECOMMENDATIONS.md](05_RECOMMENDATIONS.md), [06_ARCHITECTURE_ASSESSMENT.md](06_ARCHITECTURE_ASSESSMENT.md), and [07_MIGRATION_PLANS.md](07_MIGRATION_PLANS.md).

---

[Next: Executive Summary ->](01_EXECUTIVE_SUMMARY.md)
