# Annex B: Validation Scope and Metrics

[<- Back to Index](../00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z.md) | [<- Previous: Annex A - Dependency, Security, and Licence Pass](DEPENDENCY_SECURITY_LICENCE.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T21:01Z

This annex records the exact validation commands executed during this lightweight non-mutating code review, every intentionally skipped heavyweight check (with rationale), and empirical repository metrics measured at commit `605494c`.

---

## 1. Environment and Review Boundary

- **Commit reviewed:** `605494c` (`605494c2e5106d2cf473d2be4a999efad1b52f31`, `main`, matching `origin/main`).
- **Branch created for review artefacts:** `review/credit-dashboard-sut-antigravity-gemini-4-v1` (review artefacts only; zero source mutations).
- **Local runtime versions observed:**
  - Node.js: `v24.18.0` (matches [.nvmrc](.nvmrc))
  - .NET SDK: `10.0.405` (satisfies [global.json](demo-apps/demoapp001-dotnet-api/global.json) `10.0.401` with `rollForward: latestPatch`)
  - Python: `3.13.1` (with `gherkin-official` installed)
- **Boundary:** Strictly non-mutating lightweight checks against pre-installed dependencies; `npm ci`, live server/browser suites, Schemathesis fuzzing, visual comparison, Java report builds, and the bug-flag proof runner were intentionally omitted.

---

## 2. Lightweight Validation Commands Executed

| Command | Result | Observed Output / Duration |
| --- | --- | --- |
| `npx --no-install redocly lint` | Pass | `DOCS/.architecture/openapi.yaml` valid (`256 ms`, 0 errors) |
| `npm --prefix fixtures run check` | Pass | `7 personas, 2 users, 12 override samples, 868 checks, 0 failures`; `30` bug flags in contract / `30` implemented; `failswith.test.mjs`: `7/7` passed (`233 ms`) |
| `python tools/check-gherkin.py` | Pass | `23 feature files, 77 scenarios; BR tags 15 of 15; PR tags 10 of 11` (`PR-05` deferred per `DR-022`) |
| `npm --prefix packages/api-client run check` | Pass | `client drift: generated types are current (2909 lines)` + strict `tsc` clean (including `@ts-expect-error` negative type tests) |
| `npm --prefix demo-apps/demoapp001-react-ui run typecheck` | Pass | `tsc --noEmit` clean (0 errors) |
| `npm --prefix demo-apps/demoapp001-react-ui run test` | Pass | `216/216` Vitest component tests passed (`128.11 s` wall clock; `61%` jsdom environment setup) |
| `node --test demo-apps/demoapp001-react-ui/scripts/public-build-guard.test.mjs` | Pass | `32/32` tests passed across 3 suites (`597 ms` initial; `720 ms` verification pass) |
| `dotnet test demo-apps/demoapp001-dotnet-api/CreditDashboard.sln -c Release --nologo` | Pass | `676/676` passed: `239/239` `CreditDashboard.BusinessRules.Tests` (`464 ms`) + `437/437` `CreditDashboard.Api.Tests` (`1 m 10 s`) |
| `npm --prefix test-harnesses/harness-serenity run typecheck` | Pass | `tsc -p tsconfig.json --noEmit` clean (0 errors) |
| `npm --prefix test-harnesses/harness-serenity run test:unit` | Pass | `97/97` tests passed across 8 suites (`21.8 s` cold; `7.0 s` warm) |
| `npm run --silent check:kanban` | Pass | `kanban: in sync - 48 ticket(s), 48 Done.` |
| `npm audit --omit=dev` (all 5 packages) | **Finding (`R-01`)** | `1` HIGH production vulnerability in `demo-apps/demoapp001-react-ui` (`react-router` `8.4.0`); `0` in root, `fixtures`, `packages/api-client`, `harness-serenity` |
| `npm audit` full (all 5 packages) | **Findings (`R-01`)** | Root `11` (`7` high, `4` mod); `fixtures` `1` mod; `packages/api-client` `0`; `demoapp001-react-ui` `2` high; `harness-serenity` `2` (`1` high, `1` mod) |
| `dotnet list demo-apps/demoapp001-dotnet-api/CreditDashboard.sln package --vulnerable --include-transitive` | Pass | `0` vulnerable packages across all 4 `.NET` projects |
| Python review-artefact hygiene check across `.review/CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z/` | Pass | `0` non-ASCII bytes, en-GB spelling verified, reviewer attribution in all 10 files, valid header/footer breadcrumbs, `0` broken internal or repo-relative links |

---

## 3. Intentionally Skipped Heavyweight Checks

| Check / Command | Why Skipped | Compensating Inspection / Evidence Reviewed |
| --- | --- | --- |
| `npm ci` (root + sub-packages) | Mutates local `node_modules` and triggers network/install side effects; outside lightweight review scope | Verified committed lockfiles via read-only `npm audit` and pre-installed package checks |
| `npm run check:mock` and `npm run check:client-smoke` | Starts a live Prism HTTP server on port `4010` | Audited [mock-smoke.mjs](tools/mock-smoke.mjs) and [client-smoke.ts](tools/client-smoke.ts) directly (finding `R-10` path-with-spaces defect) and verified Redocly lint + client drift |
| `npm run check:service-contract` | Invokes `dotnet tool restore` and NSwag `openapi2csclient` | Audited [generate-service-contract.mjs](tools/generate-service-contract.mjs) and [Contract.g.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Contract/Contract.g.cs), uncovering `R-05` (1,940 unused DTO lines + `int`/`long` mismatch) |
| `npm run check:schemathesis` | Spawns live service and runs full Schemathesis fuzzing campaign | Audited [schemathesis.toml](schemathesis.toml), [schemathesis-run.mjs](tools/schemathesis-run.mjs), and [schemathesis_hooks.py](tools/schemathesis_hooks.py), uncovering `R-04` |
| `npm run check:harness` (`test:api`) and `npm run check:ui-scenarios` (`test:ui`) | Spawns two live `.NET` service instances (`4600`/`4601`) and Playwright Chromium across `119` E2E executions | Ran `97/97` harness unit tests and audited hooks, abilities, steps, and `run.mjs`, uncovering `R-06` and `R-10` |
| `vite build` + live `public-build-guard.mjs` | Writes `dist/` build artefacts into the workspace | Ran `32/32` `public-build-guard.test.mjs` unit tests and inspected [public-build-guard.mjs](demo-apps/demoapp001-react-ui/scripts/public-build-guard.mjs) |
| `npm run check:ui-exit` and `npm run check:rules` | Requires live browser + UI test build across `128` axe-core scans and `294` layout checks | Audited [exit-checks.ts](test-harnesses/harness-serenity/src/exit/exit-checks.ts) and [semantic-rules.ts](test-harnesses/harness-serenity/src/exit/semantic-rules.ts) |
| `npm run check:visual` | Explicitly refuses to compare outside Linux `ubuntu-24.04` CI ([run.mjs](test-harnesses/harness-serenity/scripts/run.mjs), lines 38-41) | Verified all `34` committed baseline PNGs in `test-harnesses/harness-serenity/visual-baselines/` and `cases.test.ts` inside `test:unit` |
| `npm run check:bug-flags` | Heavyweight 16-25 minute multi-suite mutation proof over 30 flags | Audited [prove-flags.ts](test-harnesses/harness-serenity/src/flags/prove-flags.ts) (confirming `R-02` / `CDS-C1`), `verdict.test.ts`, `reset.test.ts`, and committed CI proof [phase-5-bug-flag-proof_2026-10-23.md](DOCS/evidence/phase-5-bug-flag-proof_2026-10-23.md) |
| `npm run report` and `npm run check:report` | Requires fresh `@api`/`@ui` Serenity JSON outputs and Java 21 Serenity BDD CLI | Audited [report.mjs](test-harnesses/harness-serenity/scripts/report.mjs), [check-report.ts](test-harnesses/harness-serenity/scripts/check-report.ts), and [checks.ts](test-harnesses/harness-serenity/src/report/checks.ts) (confirming `R-02` / `CDS-C2`), plus `checks.test.ts`, `files.test.ts`, `manifest.test.ts`, `site.test.ts` |

---

## 4. Repository Metrics (`git ls-files` at `605494c`)

### Tracked Source and Documentation Breakdown

Total git-tracked files at `605494c`: **`437` files**.

| Category / Extension | Tracked Files | Lines | Notes |
| --- | --- | --- | --- |
| Markdown (`.md`) | `122` | `17,923` | Includes `14` decision briefs (`15` versioned files + `_index.md`), `34` implementation plans (+ `_index.md`), `26` implementation logs, `4` walkthroughs, `1` Phase 5 evidence file |
| C# (`.cs`) | `61` | `9,632` | Includes `1,940` unused NSwag lines in [Contract.g.cs](demo-apps/demoapp001-dotnet-api/CreditDashboard.Api/Contract/Contract.g.cs) (`~20.1%` of all C# lines, `R-05`) |
| TypeScript (`.ts`) | `66` | `7,712` | Includes `2,909` generated lines in [schema.d.ts](packages/api-client/src/generated/schema.d.ts) |
| React TSX (`.tsx`) | `46` | `5,064` | Application pages, components, and Vitest component tests |
| JSON (`.json`) | `46` | `20,406` | Includes lockfiles, embedded `contract.json`, `7` personas, `12` overrides, `users.json`, `bug-flags.json` |
| OpenAPI / YAML (`.yaml`) | `2` | `1,925` | [openapi.yaml](DOCS/.architecture/openapi.yaml) (`36` operations) and Redocly config |
| Node ESM scripts (`.mjs`) | `14` | `1,214` | Root `tools/`, `fixtures/`, `packages/api-client/scripts/`, UI guard, harness scripts |
| Gherkin (`.feature`) | `23` | `779` | `10` `api/`, `10` `ui/`, `3` `security/`; `77` scenarios/outlines (`119` executions: `60` `@api`, `59` `@ui`) |
| GitHub Actions (`.yml`) | `4` | `608` | `ci.yml`, `visual.yml`, `visual-baselines.yml`, `pages.yml` |
| CSS (`.css`) | `2` | `176` | Plain custom-property stylesheets (light/dark themes) |
| Python (`.py`) | `2` | `81` | [check-gherkin.py](tools/check-gherkin.py), [schemathesis_hooks.py](tools/schemathesis_hooks.py) |
| Visual baselines (`.png`) | `34` | N/A | `32` page shots (`8` pages x `2` widths x `2` themes) + `2` tab-bar shots (`375 px` light/dark) |
| Other (`.csproj`, `.sln`, `.props`, `.toml`, `.html`, `.txt`, `.nvmrc`, `LICENSE`, etc.) | `15` | N/A | Includes generated Kanban HTML and [schemathesis.toml](schemathesis.toml) (`64` lines) |

### Verification Parity Summary

| Metric | Documented Claim | Verified Value (`605494c`) | Alignment |
| --- | --- | --- | --- |
| Backlog phase items (`Done`) | `48 / 48` ([backlog.md](DOCS/backlog.md)) | `48 / 48` (`check:kanban`) | Aligned |
| Post-closure candidates | `2` in prose line 13 vs `4` in table (`backlog.md`) | `4` (`CDS-C1` to `CDS-C4`) | **Drift (`R-08`)** |
| OpenAPI operations | `36` (`29` business, `7` test control) | `36` (`ContractCoverageTests`) | Aligned |
| Business & profile rule tests | `239` | `239 / 239` passed (`464 ms`) | Aligned |
| In-process API service tests | `437` | `437 / 437` passed (`1 m 10 s`) | Aligned |
| React component tests | `216` ([README.md](README.md)) | `216 / 216` passed (`128.11 s`) | Aligned |
| Public-build guard unit tests | `32` | `32 / 32` passed (`597 ms`) | Aligned |
| Harness unit tests | `97` | `97 / 97` passed (`7.0 s` warm) | Aligned |
| Feature files / scenarios | `23` files, `77` scenarios (`60` `@api` / `59` `@ui` executions) | `23` files, `77` scenarios; `harness-design.md` still says `32` `@api` (`59` exec) | **Drift (`R-08`)** |
| Bug flags implemented | `30 / 30` | `30 / 30` (`fixtures/schema-check.mjs`) | Aligned |
| Visual baseline PNGs | `34` ([README.md](README.md) line 99; line 133 historical `32`) | `34` PNG files committed | Clarify (`R-08`) |
| Production `npm audit --omit=dev` | `0` ([README.md](README.md) line 101) | **`1` HIGH (`react-router` `8.4.0`)** | **Contradicted (`R-01`)** |

---

[<- Previous: Annex A - Dependency, Security, and Licence Pass](DEPENDENCY_SECURITY_LICENCE.md) | [Back to Index](../00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2101Z.md)
