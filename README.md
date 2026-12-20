# Credit Dashboard SUT

A fictional UK credit-health dashboard, *ScoreHarbour* (placeholder name), built to be a **system under test** for
a test automation portfolio. One OpenAPI contract drives an API service, a React UI, a mock server and a Serenity/JS
test harness (using Screenplay Actors and Abilities directly from step definitions without separate Task, Question or
Target layers) reading one Gherkin store.

**What it proves:** specification-driven delivery from contract to UI, contract-validated API testing,
accessibility-first UI testing, and a switchable catalogue of realistic defects that the suite must catch.

All data is synthetic. No real bureau, lender, brand or person's financial data appears in any file (DR-010).

## Status

Phase 1 (contract) is closed: its exit gate was met on 6 October 2026 (DR-045), and its last item, CDS-17, was
done on 7 October. Phase 2 (behaviour) is closed: its exit gate was met on 7 October 2026 (DR-049), after
an independent re-review (CDS-18). Phase 3 (API) is closed: its exit gate was met on 10 October 2026 (DR-058). Phase 4 (UI) is closed: its exit gate was met on 13 October 2026 (DR-063). Phase 0 (specify) was accepted as the baseline on 5 October 2026 (DR-038) and seeded this repository. The
service validates every request against the contract (CDS-19) and serves all 36 operations (test control, CDS-21; the business operations, CDS-25); a clean Schemathesis run (CDS-23) and the Serenity/JS harness (CDS-22: 60 `@api` executions of 33 scenarios and outlines against the live service) are `verify` steps; the Phase 3 exit gate was met on 10 October 2026 (DR-058). The React UI (CDS-31 to CDS-36) is served by the service; the 44 `@ui` scenarios and outlines (59 executions) run against it, with 216 component tests and 128 axe-core scans (64 pages and states, in light and dark; zero violations) and 294 layout checks. Phase 5 (defects and evidence) is closed: its exit gate was met on 20 October 2026 (DR-067): all 30 bug flags are implemented and proved (`npm run check:bug-flags`: 30 of 30 caught for the stated reason), the visual checks run against Linux CI baselines, and the Serenity report is published beside the board. The independent review of the UI and the harness (CDS-38), a confirmation pass on its fixes, and the fixes to both are done; so are an independent review of the Phase 5 additions (CDS-48), its fixes and a confirmation pass with a second round of fixes (DR-068, which also lists the limits that remain). **The project is closed (23 October 2026): nothing is open, the stretch profile pages and the container image are deferred, and no successor session is expected.** Under owner-approved narrow post-closure maintenance (`CDS-MAINT-01`, December 2026), live production and dev security advisories were cleared (`react-router` 8.5.4, `vite` 8.3.7, fixable lockfiles), a weekly read-only dependency-audit workflow was added, remaining negative-control candidates (`CDS-C3`, `CDS-C4`) and edge/fuzzer gaps (`R-03`, `R-04`) were closed, and documentation drift (`R-08`) was reconciled; the project returns immediately to closed with all 48 Phase 0–5 items intact. See 'SDD workflow' below and
[`DOCS/backlog.md`](DOCS/backlog.md).

## Development Workflow

**This project is closed.** The documentation pilot leaves the completed phases,
deferred items and exit decisions intact. Ask the owner before reopening work.
Read the [SDD workflow](#sdd-workflow) and [decision register](DOCS/decision-register.md),
including DR-041 for plans and DR-067 for the final phase gate.

Use these questions when starting, resuming or delegating an item.

  - **What is current?** Reconcile the [backlog](DOCS/backlog.md), [plan index](DOCS/implementation-plans/_index.md),
    branch, open PRs and latest test evidence. Resolve disagreements before editing.
  - **Is a plan needed?** Save a proportionate design for substantive changes, including
    policy, dependencies and documentation. Record why an exemption applies for read-only
    investigation, planning, spelling fixes that preserve meaning, factual status updates
    and routine logs or handovers. Existing permissions and checks still apply.
  - **Who approved this version?** Use the [plan template](DOCS/templates/implementation-plan.template.md).
    Save and index the design, present it in full and stop. After explicit owner approval,
    record the decision and commit the plan and index before implementation.
  - **Can work continue?** Verify the project, item, version, approved scope and decision
    commit each time. A selected backlog item or batch instruction is insufficient.
    If evidence is missing, ask the maintainer for the exact decision. Stop on conflicts,
    superseded plans or material changes. Present revisions for fresh approval.
    An unattended worker must report the blocker and skip dependent work.

Follow [Checks](#checks) for prerequisites and additional suites. With Node from
`.nvmrc`, the pinned Python packages and .NET SDK installed, run `npm ci` then
`npm run verify`. Check applicable CI jobs and preserve the recorded phase gates.

Request a separate owner decision for each merge. Check the resulting commit and CI.
Append the actual outcome, differences and evidence to the plan. Reconcile the index,
backlog and generated board where affected. Keep outstanding acceptance checks visible.
For handover, link the [implementation log](DOCS/implementation-logs/) and
[walkthrough evidence](DOCS/walkthroughs/) where available. Give the revision, checks,
blockers, next permitted action and outstanding owner decisions. Keep private evidence
with the maintainer.

## What is here

| Path | What it is |
| --- | --- |
| [`DOCS/.architecture/openapi.yaml`](DOCS/.architecture/openapi.yaml) | OpenAPI 3.1 contract: the source of truth for the API |
| [`DOCS/.design/api-specification.md`](DOCS/.design/api-specification.md) | API specification: conventions, endpoints, business rules BR-01 to BR-15, personas, fixture format, bug flags |
| [`DOCS/.design/ui-specification.md`](DOCS/.design/ui-specification.md) | UI specification: page catalogue, test hooks, component states, UI bug flags |
| [`DOCS/.design/ui-feature-profile.md`](DOCS/.design/ui-feature-profile.md) | My Profile feature spec: rules PR-01 to PR-11 |
| [`DOCS/.design/harness-design.md`](DOCS/.design/harness-design.md) | Harness design: layout, abilities, contract validation, service lifecycle, clock-and-token rule, where each step pattern lands (CDS-22) |
| [`DOCS/.design/page-survey.md`](DOCS/.design/page-survey.md) | Structure survey that informed the specifications (input, not a specification) |
| [`DOCS/decision-register.md`](DOCS/decision-register.md) | Decisions DR-001 to DR-068 |
| [`DOCS/decision-briefs/`](DOCS/decision-briefs/_index.md) | The reasoning behind decisions: options, a recommendation and the argument against |
| [`DOCS/glossary.md`](DOCS/glossary.md), [`DOCS/step-glossary.md`](DOCS/step-glossary.md) | Normative vocabulary and agreed Gherkin steps |
| [`DOCS/backlog.md`](DOCS/backlog.md) | Backlog: the source of truth for status |
| [`credit-dashboard-sut_implementation-kanban_v1.html`](credit-dashboard-sut_implementation-kanban_v1.html) | Kanban board generated from the backlog by `portfolio-kanban-generator` (one self-contained file; `npm run kanban`); published at <https://gbrooks1970.github.io/credit-dashboard-sut/> by the `deploy` job of `.github/workflows/ci.yml` from `main` (CDS-30, DR-060; DR-066: `pages.yml` is manual-only and publishes the board alone) |
| The Serenity report | The Serenity BDD report of the 60 `@api` and 59 `@ui` executions (77 scenarios, 119 test cases), built by CI from the runs that gate each pull request and published at <https://gbrooks1970.github.io/credit-dashboard-sut/report/>; `/report/commit.txt` names the commit it was built from (CDS-44, DR-066). A third job, `flags`, proves every flag (the report does not wait for it): its table is in its run summary, kept as the `bug-flag-proof` artifact for 90 days and, for the Phase 5 gate, committed under `DOCS/evidence/` (CDS-45, CDS-48) |
| [`features-shared/`](features-shared/) | Gherkin scenarios by layer: `api/`, `ui/`, `security/` |
| [`fixtures/`](fixtures/) | Seven personas, test users, override samples, the fixture schema and its check |
| [`DOCS/implementation-plans/`](DOCS/implementation-plans/_index.md) | Implementation plans, written and approved before the work starts (DR-041) |
| [`demo-apps/demoapp001-react-ui/`](demo-apps/demoapp001-react-ui/) | The React UI (Phase 4): React 19.3.0, Vite 8.3.7, TypeScript 5.9.3, React Router 8.5.4, Vitest 5.0.4; the generated client at a same-origin base URL; served by the service when `UI_DIRECTORY` is set (decision brief 11, DR-062) |
| [`demo-apps/demoapp001-dotnet-api/`](demo-apps/demoapp001-dotnet-api/) | The service: ASP.NET Core minimal API on .NET 10 (DR-017), contract types generated and drift-checked by NSwag (`Contract.g.cs`) while route handlers construct `JsonObject` payloads validated against the contract at the edge (DR-050) and by `OperationResponseTests`; all 36 operations are served from an in-memory store: test control (DR-053, CDS-21) and the business operations (DR-055, CDS-25) |
| [`packages/api-client/`](packages/api-client/) | Typed TypeScript client generated from the contract (`openapi-typescript`, `openapi-fetch`); a standalone package with its own lock (DR-043) |
| [`demo-apps/demoapp001-dotnet-api/CreditDashboard.BusinessRules/`](demo-apps/demoapp001-dotnet-api/CreditDashboard.BusinessRules/) | The business rules BR-01 to BR-15 and the profile rules PR-02 to PR-11 as a pure C# library, with NUnit tests tagged by rule ID in `CreditDashboard.BusinessRules.Tests` (DR-052, DR-054; CDS-20, CDS-27); cases in [`business-rules-cases.md`](DOCS/.design/business-rules-cases.md) and [`profile-rules-cases.md`](DOCS/.design/profile-rules-cases.md) |
| [`tools/check-gherkin.py`](tools/check-gherkin.py) | Parses every feature file and checks every business rule has a scenario |
| [`tools/mock-smoke.mjs`](tools/mock-smoke.mjs), [`tools/client-smoke.ts`](tools/client-smoke.ts) | Run the Prism mock and call it: every operation directly, then typed calls through the client |
| [`tools/verify.mjs`](tools/verify.mjs) | Runs every check in turn and prints one result line each (`npm run verify`) |

## Checks

One command runs every check, as CI does on every push:

```bash
npm ci && npm run verify
```

`@scarf/scarf`, a dependency of the pinned Prism mock, sends anonymous install analytics (hashed package names, operating system, architecture) to scarf.sh unless it is switched off. CI sets `SCARF_ANALYTICS=false`; set it, or `DO_NOT_TRACK=1`, before a local `npm ci` to do the same (DR-059).

It installs `fixtures/`, `packages/api-client/` and `test-harnesses/harness-serenity/`, then runs fifteen steps (three installs and twelve checks) and prints one result line each: contract lint (Redocly CLI 2.57.0), the fixture check, the Gherkin parse and rule coverage, the mock smoke (Prism, pinned in `package.json`, answering all 36 operations), the client check (generated types current with the contract; strict `tsc`, including cases that must fail to compile), the client smoke (typed calls through the client against the mock), the service contract drift check (C# types and embedded contract current), the service build and tests (edge validation, contract coverage), a Schemathesis run against the live service (Schemathesis 4.29.4: examples, coverage and fuzzing over every operation but `logout`, with the test-control operations last and the bug-flag control left out; a fixed seed; DR-056), the harness (`test-harnesses/harness-serenity/`: Serenity/JS 3.49.0 and Cucumber 13.3.0 run the 12 `@api` feature files against a service it starts on ports 4600 and 4601, with every response validated against the contract; DR-057), the root Node and Python tool negative-control tests (`tools/check-dependency-audit.test.mjs`, `tools/tools-negative.test.mjs`, `tools/test_python_tools.py`), and the Kanban drift check (the committed board matches the backlog). The service steps need the .NET 10 SDK (`demo-apps/demoapp001-dotnet-api/global.json`: 10.0.401, latest patch). The Gherkin check and the Schemathesis run need Python with the pinned packages installed first:

```bash
pip install -r tools/requirements.txt
```

Each check can also be run on its own: `npm run check:mock`, `npm run check:client`, `npm run check:client-smoke`, `npm run check:service-contract`, `npm run check:service`, `npm run check:schemathesis`, `npm run check:harness`, `npm run check:kanban`, `npm run check:bug-flags` (the proof that each implemented flag is caught, for its stated reason), `npm run check:ui-exit` (axe-core on every page and state, in both colour schemes, and the layouts at three widths with normal and doubled text), `npm run check:visual` (34 images against Linux CI baselines: eight pages at two widths in two themes, and the tab bar; it refuses to run anywhere else, except that `VISUAL_LOCAL_TRY=1 node scripts/run.mjs visual --update` first makes throw-away images on this machine and `VISUAL_LOCAL_TRY=1 node scripts/run.mjs visual` then compares with them, to look for a flaky page; that is never a result), `npm run report` and `npm run check:report` (the Serenity BDD report of the `@api` and `@ui` runs; run both suites first; the HTML needs Java), `cd fixtures && npm run check`, `python tools/check-gherkin.py`. After changing the contract, regenerate the client types with `npm --prefix packages/api-client run generate` and the service's contract with `npm run generate:service-contract`, and commit them. `npm run service` starts the service on `http://localhost:4000/api/v1`. After changing the backlog's summary tables, regenerate the board with `npm run kanban` and commit it.

Dependency audits are enforced weekly and on dependency PRs by `.github/workflows/dependency-audit.yml` (`tools/check-dependency-audit.mjs` against `.github/dependency-audit-policy.json`). Production audits (`npm audit --package-lock-only --omit=dev`) report `0` vulnerabilities across all five Node packages, and `dotnet list demo-apps/demoapp001-dotnet-api/CreditDashboard.sln package --vulnerable --include-transitive` reports `0` across all four `.NET` projects (policy blocks any production or `.NET` advisory at `>= low` with zero exceptions). Full dev+prod Node audits (`npm audit --package-lock-only`) report `0` in `fixtures`, `packages/api-client`, and `demo-apps/demoapp001-react-ui`; root `.` reports `9` dev-only findings (`7` high, `2` moderate), all inside Prism `5.16.0`'s dependency tree and strictly allowlisted by package and GHSA under `DR-051` (CDS-26); `test-harnesses/harness-serenity` reports `0` high/critical dev findings and `10` moderate dev entries from a single pinned transitive `semver` (`GHSA-rfgr-cjwv-66j6`) inside `@cucumber/cucumber@13.3.0` and `@serenity-js/core@3.49.0` (reported in the audit summary without blocking under `devBlockAtOrAbove: "high"`).

To run the service with test control on, use `npm run service`: its launch profile sets `TEST_CONTROL=true` and the synthetic key `demo-only` (send it as `X-Test-Control-Key`). Test control is off, and needs `TEST_CONTROL_KEY`, anywhere else (DR-053).

The UI has its own checks, outside `verify` (decision brief 11 D4): `npm run check:ui` (typecheck, Vitest, the public-build guard tests, build, the guard) and `npm run check:ui-scenarios` (the `@ui` scenarios in a real browser against the service, which serves the built UI; set `HARNESS_BROWSER_PATH` to use a Chromium you already have, or run `npx playwright install chromium` in `test-harnesses/harness-serenity/`). CI runs these, with `check:ui-exit`, in a separate `ui` job, and runs `check:bug-flags` (the flag proof, which grows with every flag) in its own `flags` job. The visual checks run in their own workflow, `visual.yml`, when the UI, the service or the harness changes, against baselines made on Linux CI by the manual `visual-baselines.yml` (the runner is pinned to `ubuntu-24.04`).

To run the mock on its own, use `npm run mock`; it listens on `http://localhost:4010` without the `/api/v1` prefix (DR-039).

Node is pinned in `.nvmrc` (24.18.0).

## How it is built

Specification first: a change goes to the contract, a rule table or the fixture format before fixtures, scenarios
or code. Each piece of work starts from a written implementation plan, approved before it is built and kept in
[`DOCS/implementation-plans/`](DOCS/implementation-plans/_index.md) (DR-041); each delivery is recorded in
[`DOCS/implementation-logs/`](DOCS/implementation-logs/). Each phase has an exit gate ('SDD workflow' below). The planned layout adds
an ASP.NET Core minimal API (DR-017), a React + Vite UI (DR-003), a generated TypeScript client and a Serenity/JS
harness (DR-006).

## SDD workflow

Each phase has its work and an exit gate. A phase does not start until the previous gate is green, and a gate is
recorded only on observed evidence, as a decision-register entry (DR-045). The table is carried over from the
Phase 0 pack; 'Gate status' is the current state.

| Phase | Work | Exit gate | Gate status |
| --- | --- | --- | --- |
| **0. Specify** | Survey, API specification, UI specification, contract draft, seed scenarios, decision register | Owner accepts the DRs; DR-005 decided; the pack frozen | **Met** 5 October 2026 (DR-038); pack frozen at CDS-09 |
| **1. Contract** | Own repository (DR-001); versions resolved (DR-009, DR-044); lint ruleset; an example for every response; Prism mock; generated TypeScript client | Lint clean; every example validates against its schema; mock serves every operation | **Closed** 7 October 2026: gate met 6 October (DR-045), all three run in CI through `npm run verify`; last item CDS-17 |
| **2. Behaviour** | `features-shared/` covering every BR and every page in Releases 1 and 2 (DR-015); step glossary; persona fixtures validated against the schemas | Three-amigos review recorded; every BR tagged by at least one scenario; fixtures pass schema validation | **Met** 7 October 2026 (DR-049): evidence complete (brief 4, DR-033; BR 15 of 15; fixtures pass), re-reviewed independently to no Blocker or Change (CDS-18) |
| **3. API** | The service against the contract (DR-017); test-control endpoints; harness abilities `CallAnApi` and `ControlTheTestEnvironment` | All `@api` and `@security` scenarios green; every response validated against the contract; Schemathesis run clean | **Met** 10 October 2026 (DR-058): the service serves all 36 operations (CDS-19 to CDS-25, 7 to 8 October 2026); a clean Schemathesis run (CDS-23) and the harness (CDS-22, 58 scenarios) are `verify` steps; exceptions recorded in DR-058 |
| **4. UI** | Pages against the Prism mock first, then the live API; component tests for every state in UI specification section 4.3 | All `@ui` scenarios green against the live service (the mock was dropped, brief 11 D1); axe-core zero violations with flags off | Met 13 October 2026 (DR-063) |
| **5. Defects and evidence** | Bug flags implemented; each flag proved caught; visual regression; CI publishes the Serenity report | Every flag turns at least one committed check (a scenario, exit check, component test or service test) red for the stated reason; report published | **Met** 20 October 2026 (DR-067): the mechanism, the proof runner and all 30 flags, 30 of 30 caught for the stated reason in CI (CDS-39 to CDS-42); visual regression, 32 images against Linux CI baselines (CDS-43; expanded to 34 images in CDS-48); the Serenity report published beside the board (CDS-44, DR-066); the exit evidence and decision brief 14 (CDS-45, CDS-47). Recorded with its exceptions: the visual check's colour limit, an unproved cause for two earlier crashes of the flag proof (CDS-46), author-chosen probes, and no independent review of the Phase 5 additions after P2 yet (commissioned, CDS-48). The independent review of the harness and the UI (CDS-38, DR-065) is done |

## Licence

[MIT](LICENSE).
