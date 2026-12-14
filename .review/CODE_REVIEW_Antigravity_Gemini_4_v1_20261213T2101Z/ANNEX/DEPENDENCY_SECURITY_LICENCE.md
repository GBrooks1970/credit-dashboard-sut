# Annex A: Dependency, Security, and Licence Pass

[<- Back to Index](../00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z.md) | [Next: Annex B - Validation Scope and Metrics ->](VALIDATION_AND_METRICS.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T21:01Z

This annex records empirical evidence from the read-only dependency audit, static secret scan, unsafe-input/injection check, and licence verification executed against `credit-dashboard-sut` at commit `605494c`.

---

## 1. Node.js Dependency Audits (`npm audit`)

All five standalone Node packages (`.`, `fixtures`, `packages/api-client`, `demo-apps/demoapp001-react-ui`, and `test-harnesses/harness-serenity`) were audited in both production-only (`--omit=dev`) and full modes against their committed lockfiles without running `npm ci`.

| Package | Lockfile | Production (`--omit=dev`) | Full Audit (incl. dev) | Key Advisories / Fix Availability |
| --- | --- | --- | --- | --- |
| Root (`.`) | [package-lock.json](package-lock.json) | `0` (devDeps only) | `11` (`7` high, `4` moderate) | Prism `5.16.0` tree (`@faker-js/faker`, `lodash`, `postman-collection`, `uuid`, `@stoplight/*`; semver-major downgrade only) + fixable non-Prism/transitive `fast-uri` (mod), `fast-xml-parser` (mod), `qs` (mod) |
| `fixtures` | [fixtures/package-lock.json](fixtures/package-lock.json) | `0` | `1` (`1` moderate) | `fast-uri` `3.0.0 - 3.1.8` (`GHSA-w74x-v6f9-j3xg`, `GHSA-xhq7-xmqj-769h`, `GHSA-wjr9-j795-jxcr`, `GHSA-333x-w4r6-6crp`); fixable |
| `packages/api-client` | [packages/api-client/package-lock.json](packages/api-client/package-lock.json) | `0` | `0` | Clean |
| `demo-apps/demoapp001-react-ui` | [demo-apps/demoapp001-react-ui/package-lock.json](demo-apps/demoapp001-react-ui/package-lock.json) | **`1` (`1` high)** | `2` (`2` high) | **Prod (`R-01`):** `react-router` `8.4.0` (`GHSA-2rq8-3rm6-2w8f`, `GHSA-qhgm-jj2j-75wj`, non-breaking fix `8.5.4`). **Dev:** `undici` `8.0.0 - 8.12.1` (8 advisories, fixable) |
| `test-harnesses/harness-serenity` | [test-harnesses/harness-serenity/package-lock.json](test-harnesses/harness-serenity/package-lock.json) | `0` | `2` (`1` high, `1` moderate) | `follow-redirects` `1.16.0 - 1.16.1` (`GHSA-mrwp-f3q8-3g9p`, high, fixable) + `fast-uri` `3.0.0 - 3.1.8` (moderate, fixable) |

### Production Vulnerability Detail (`R-01`)

- **Package:** `react-router` pinned at `"8.4.0"` under `dependencies` in [demo-apps/demoapp001-react-ui/package.json](demo-apps/demoapp001-react-ui/package.json) (line 20).
- **Advisories (`8.0.0 - 8.5.0`, fixed in `>=8.5.1`, non-breaking update `8.5.4` available):**
  - `GHSA-2rq8-3rm6-2w8f` (High): React Router unauthenticated denial of service via unbounded route-manifest path expansion during SSR document rendering.
  - `GHSA-qhgm-jj2j-75wj` (High): React Router prototype pollution via vendored `turbo-stream` deserialiser.
- **Exposure and contradiction assessment:** Because the React UI runs strictly as a static client-side SPA served by ASP.NET Core (no SSR or React Router server-side `turbo-stream` loader), direct exploitability in the local demo is mitigated. However, the live audit directly contradicts [README.md](README.md) (line 101, claiming `npm audit --omit=dev` reports `0` and root audit reports `15` Prism-only findings) and [backlog.md](DOCS/backlog.md) (lines 357-363, claiming `fixtures/` reports `0`), and creates a HIGH scanner finding for downstream consumers (`azure-dotnet-platform` builds its container from a pinned commit of this repository).

### Development-Only Advisory Drift Beyond DR-051

- **Root `.` (`11` vs `15` documented in DR-051):** `@stoplight/prism-cli` `5.16.0` remains the source of the unfixable high/moderate tree (`@faker-js/faker` `GHSA-qxc2-j82w-r537`, `lodash` `GHSA-r5fr-rjxr-66jc` / `GHSA-xxjr-mmjv-4gpg`, `uuid` `GHSA-w5hq-g745-h8pq`, `postman-collection`, `@stoplight/http-spec`, `@stoplight/prism-http`, `@stoplight/prism-http-server`), while three fixable moderate advisories (`fast-uri`, `fast-xml-parser` `GHSA-474x-hrwr-fgx4` / `GHSA-7cfw-w2rf-f3jc`, `qs` `GHSA-6pq8-jhm2-2vcw`) have appeared since `2026-10-07`.
- **UI dev tree (`undici` `8.0.0 - 8.12.1`, high, fixable):** Eight advisories (`GHSA-4qv8-2p9j-2685`, `GHSA-f72v-6w45-q472`, `GHSA-xjj6-f33q-929c`, `GHSA-4w7w-5xrc-9h26`, `GHSA-2m5v-pch6-74hx`, `GHSA-qrxm-fqhp-jwvm`, `GHSA-9fm3-97px-rjf6`, `GHSA-55wc-3pg8-jfw6`) in Vitest/jsdom dev dependencies.
- **Harness dev tree (`follow-redirects` + `fast-uri`, fixable):** `follow-redirects` `GHSA-mrwp-f3q8-3g9p` (high) and `fast-uri` (moderate).
- **CI and repo governance:** Neither [ci.yml](.github/workflows/ci.yml) nor [verify.mjs](tools/verify.mjs) executes any dependency audit, and GitHub Dependabot alerts are documented as disabled ([backlog.md](DOCS/backlog.md), lines 11, 374).

---

## 2. .NET, Python, and Java Dependency Audit

- **.NET NuGet vulnerability check:**
  - Command: `dotnet list demo-apps/demoapp001-dotnet-api/CreditDashboard.sln package --vulnerable --include-transitive`
  - Result: **0 vulnerable packages** across all four projects (`CreditDashboard.Api`, `CreditDashboard.Api.Tests`, `CreditDashboard.BusinessRules`, `CreditDashboard.BusinessRules.Tests`).
  - Pinning discipline: [global.json](demo-apps/demoapp001-dotnet-api/global.json) pins SDK `10.0.401` (`rollForward: latestPatch`); [Directory.Build.props](demo-apps/demoapp001-dotnet-api/Directory.Build.props) enables `RestorePackagesWithLockFile` and enforces `RestoreLockedMode` in CI; direct NuGet dependencies are minimal (`JsonSchema.Net` `9.4.0` in the API, `Microsoft.AspNetCore.Mvc.Testing` `10.0.12`, `Microsoft.NET.Test.Sdk` `18.10.1`, `NUnit` `5.0.0`, `NUnit3TestAdapter` `6.3.0` in tests; zero external packages in `CreditDashboard.BusinessRules`).
  - Unused local tool pin (`R-05`): [dotnet-tools.json](demo-apps/demoapp001-dotnet-api/.config/dotnet-tools.json) pins `nswag.consolecore` `14.7.1`, whose generated `Contract.g.cs` is unreferenced.
- **Python pins ([tools/requirements.txt](tools/requirements.txt)):** Exactly two pinned packages (`gherkin-official==29.0.0`, `schemathesis==4.29.4`). Note that [ci.yml](.github/workflows/ci.yml) (line 47) runs `pip install -r tools/requirements.txt` without pip caching (`R-07`) or hash-pinning / `pip-audit`.
- **Java Serenity CLI pin:** [report.mjs](test-harnesses/harness-serenity/scripts/report.mjs) (line 17) explicitly pins `net.serenity-bdd:serenity-cli:jar:4.3.4`, run under Temurin Java 21 in [ci.yml](.github/workflows/ci.yml) (lines 230-233).
- **Telemetry hygiene (`DR-059`):** `SCARF_ANALYTICS: "false"` is consistently set across [ci.yml](.github/workflows/ci.yml), [visual.yml](.github/workflows/visual.yml), and [visual-baselines.yml](.github/workflows/visual-baselines.yml) to disable `@scarf/scarf` install telemetry from Prism.

---

## 3. Secret and Credential Hygiene Scan

A read-only pattern scan was run across all git-tracked source, documentation, configuration, and fixture files (excluding binary assets and lockfiles) targeting AWS keys (`AKIA[0-9A-Z]{16}`), GitHub PATs (`gh[pousr]_...`), PEM private keys, Slack tokens, hardcoded secret assignments, and bearer tokens (`tok_[0-9a-f]{32}`).

- **Real secrets found:** **0.**
- **Pattern hits inspected and cleared (2 synthetic unit-test fixtures):**
  - [checks.test.ts](test-harnesses/harness-serenity/src/report/checks.test.ts) (line 92): synthetic token `tok_0123456789abcdef0123456789abcdef` testing `secretProblems(...)`.
  - [site.test.ts](test-harnesses/harness-serenity/src/report/site.test.ts) (line 81): identical synthetic token testing published-site scanning.
- **Synthetic runtime keys and defensive controls:**
  - Local `demo-only` (launch profile) and `harness-run-key` ([run.mjs](test-harnesses/harness-serenity/scripts/run.mjs), line 32) are explicitly synthetic; outside local dev, `TEST_CONTROL` defaults to off and startup throws if `TEST_CONTROL=true` lacks `TEST_CONTROL_KEY` ([Program.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Program.cs), line 28).
  - Constant-time comparisons (`CryptographicOperations.FixedTimeEquals`) are used for credentials ([Session.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Routes/Session.cs), line 56) and test-control keys ([TestControlGate.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/TestControlGate.cs), line 52).
  - Published Serenity reports and Pages bundles are scanned by file magic bytes for control keys and `tok_*` tokens ([files.ts](test-harnesses/harness-serenity/src/report/files.ts), [check-report.ts](test-harnesses/harness-serenity/scripts/check-report.ts), [site.ts](test-harnesses/harness-serenity/src/report/site.ts)). Minor defence-in-depth improvement: redact `tok_*` directly in [diagnostics.ts](test-harnesses/harness-serenity/src/support/diagnostics.ts) (line 19, `R-10`).

---

## 4. Injection, Unsafe Input, and Application/CI Security Review

- **Unsafe sink scan across all tracked `.cs`, `.ts`, `.tsx`, `.mjs`, `.js`, and `.py` files:**
  - `dangerouslySetInnerHTML`, `.innerHTML`, `eval(`, `new Function`, `UseShellExecute = true`, raw SQL APIs: **0 occurrences.**
  - `shell: true` occurrences: [verify.mjs](tools/verify.mjs) (line 35) invokes `spawnSync(step.cmd, { ..., shell: true })` over a hardcoded constant step table (no external/untrusted input); [run.mjs](test-harnesses/harness-serenity/scripts/run.mjs) (lines 59, 61) and [report.mjs](test-harnesses/harness-serenity/scripts/report.mjs) (lines 58-59) pass `shell: process.platform === 'win32'` only for hardcoded `npm`/`npx` commands.
- **Input validation and web security controls:**
  - Strict UTF-8 decoding and duplicate JSON property rejection at the API edge ([ContractValidation.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Edge/ContractValidation.cs), lines 87-175).
  - Open-redirect protection built on the browser `URL` parser ([safeRedirect.ts](demo-apps/demoapp001-react-ui/src/safeRedirect.ts)) and covered by `@security @ui` scenarios ([open-redirect.feature](features-shared/security/open-redirect.feature)).
  - Test-only UI code isolation enforced statically on public builds by [public-build-guard.mjs](demo-apps/demoapp001-react-ui/scripts/public-build-guard.mjs) (32 passing unit tests).
  - CI least-privilege posture: 40-char SHA-pinned actions, `contents: read` default, `persist-credentials: false`, and two-job privilege separation with PNG magic-byte verification in [visual-baselines.yml](.github/workflows/visual-baselines.yml) (lines 78-113).
- **Residual security/validation gaps cross-referenced to `02_RISKS_AND_ISSUES.md`:**
  - `R-03`: Unvalidated `changes[].date` / `searches[].date` in [OverridesValidator.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/OverridesValidator.cs) causing HTTP `500`, plus latent `JsonException` on `NaN`/`Infinity` in [ContractModel.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Edge/ContractModel.cs) (line 206).
  - `R-04`: Skipped 4xx `application/problem+json` response checks in [schemathesis_hooks.py](tools/schemathesis_hooks.py) (lines 40-43).
  - `R-09`: Unbounded expired-token retention in [Authentication.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Control/Authentication.cs) (lines 34-54) and missing `MobileLock` in `ChangeMobile` ([Profile.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Routes/Profile.cs), line 150).

---

## 5. Licence Verification

- **Repository licence:** Root [LICENSE](LICENSE) (lines 1-21) contains the standard **MIT License** (`Copyright (c) 2026 Gary Brooks`), linked cleanly from [README.md](README.md) (lines 135-137).
- **Package manifests:**
  - [package.json](package.json) (line 6): `"license": "MIT"`, `"private": true`.
  - [packages/api-client/package.json](packages/api-client/package.json) (line 6): `"license": "MIT"`, `"private": true`.
  - [demo-apps/demoapp001-react-ui/package.json](demo-apps/demoapp001-react-ui/package.json) (line 6): `"license": "MIT"`, `"private": true`.
  - [test-harnesses/harness-serenity/package.json](test-harnesses/harness-serenity/package.json) (line 6): `"license": "MIT"`, `"private": true`.
  - [fixtures/package.json](fixtures/package.json): `"private": true`, omits an explicit `"license"` field (minor metadata nit; governed by root [LICENSE](LICENSE)).
- **Synthetic data and third-party notices:** All personas, accounts, lenders, and credit scores are explicitly synthetic (`DR-010`, [README.md](README.md) line 10); no proprietary bureau data or unlicensed third-party assets are committed.

---

[<- Previous: Migration Plans](../07_MIGRATION_PLANS.md) | [Back to Index](../00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z.md) | [Next: Annex B - Validation Scope and Metrics ->](VALIDATION_AND_METRICS.md)
