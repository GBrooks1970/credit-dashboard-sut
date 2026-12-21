---
version: 37
created: 2026-10-14T15:00Z
updated: 2026-12-20T20:35Z
supersedes: v22 (2026-10-08); earlier versions are in git history (DR-040)
project: credit-dashboard-sut
type: api-spec
language: en-GB
---

# Credit Dashboard SUT: API Specification

**Status:** Normative since Phase 0 was accepted on 5 October 2026 (DR-038); changes are recorded in the lines below
**Changes in v37:** CDS-MAINT-01 (R-03, R-08): `OverridesValidator` also validates `date` (`yyyy-MM-dd`) on `changes` and `searches` overrides (returning 422 instead of faulting later report reads), `ContractModel.AsJson` rejects non-finite `"number"` literals (`NaN`, `Infinity`, `-Infinity`) and normalises finite literals cleanly, and section 3 reconciles the shipped `Data`, `Auth`, and deferred `Container` architecture rows.
**Changes in v36:** CDS-42 (P4a): section 10 gains the last two service flags. `preferred-no-trim` keeps the spaces typed around an allowed preferred name (PR-02); `email-stays-verified` keeps the old status after the address changes (PR-04). Each is a `Defects` call site at its route; the BusinessRules library is unchanged. `preferred-no-trim` is caught by a new `@api` scenario, because the UI trims the name before it sends it. No flag is left pending in the service, which closes CDS-38 A-24.
**Changes in v35:** CDS-38 (F11c, the confirmation pass): section 11's Schemathesis row. The latency control is fuzzed with the rest (test control's own paths are not delayed, and the run resets the service after), so a fault in it fails the run (R2-A-13). The response check for `PATCH /me/profile/preferred-name` is a custom check that validates the response against the contract with the `\p{L}` pattern removed, instead of no check, so a leaked property or a wrong type in that response fails the run (R2-A-13). The service tests validate the read operations for five personas and every account each lists, not for one persona (R2-A-14). The contract and the service are unchanged.
**Changes in v34:** CDS-38 (F11b, the confirmation pass): the rules and races the second review found. The mobile code's attempt count is read, checked and written in one step per user, so parallel wrong codes cannot get more than the two wrong answers and the voiding third (PR-11, R2-A-04). The payment-history `missed` list never names a month after the current month, on both operations, so it agrees with the year status and `onReport` (BR-12, R2-A-07). A closed account's utilisation and `utilisationRaw` follow the balance it reports, which is 0, so a closed account with a stored balance and a limit reports 0% (BR-03 with BR-13, R2-A-08, R2-B-06). Section 10 records two side effects of the flags (R2-A-17).
**Changes in v33:** CDS-38 (F11a, the confirmation pass): bodies, numbers and dates are judged at the edge, and a fault is never a result. A body is read as strict UTF-8 and a string holding an unpaired surrogate escape is a 400, so neither is a fault later (R2-A-01, R2-C-13). `PUT /__test/clock` takes ASCII digits only, no trailing text, and a year from 1990 to 2100; anything else is a 400 (R2-A-05, R2-A-11). `PUT /__test/latency` takes whole numbers written plainly: an exponent or a decimal point is a 400 (R2-A-02). The dates of an override account (`openedDate`, `closedDate`, `lastUpdated`) must be `yyyy-MM-dd`, else the bind is a 422 (R2-A-03). A signed `year` or `page` (`+2025`) is read as the number it is, by the handlers as by the edge (R2-A-06). A detail is stored and echoed as the number it is (`6e1` is 60), and a payment amount beyond a 64-bit integer is `out-of-range` (R2-A-12). A path parameter is decoded once (R2-A-15). A fault inside the real service is the 500 Problem in Development and Production (R2-A-09, tested through the service).
**Changes in v32:** CDS-38 (F5, B-15): a closed account's stored balance is source data and may be non-zero; the service reports 0 whatever is stored (BR-13). Before, a fixture or an override with a closed balance was refused (422), so no scenario could tell a service that zeroes the balance from one that does not. The override check no longer refuses it; the fixture check allows it. A closed account also carries a limit in the `drilldown` persona and in the BR-13 sample, so that counting a closed account in the open-account totals (BR-04) changes a figure (B-14).
**Changes in v31:** CDS-38 (F4): the rules and flags the review found wrong, now as the specification says. BR-14 `percent` has at most two decimals (A-16); BR-12 a future month is never `missed` (A-17); PR-02 counts code points, not UTF-16 units (A-23). The resend limit is checked and recorded in one step per user, so requests that arrive together cannot all pass the 60 seconds (A-04, PR-09). The email status lives in the session only; test control and the profile read the same value (A-21). `currency-float` is applied where a response is written, to every money object in it (A-09); `mask-format` also reaches the excluded list of the type totals (A-10); `excluded-in-total` reaches the type totals and the debt total and breakdown, pinned by a test (A-11).
**Changes in v30:** CDS-38 (F3): the service meets what section 3 and section 8 already said. `X-Correlation-Id` is on every response, including the hosted UI and errors; a supplied value is echoed only if it is 1 to 128 letters, digits, dots, underscores or hyphens, otherwise a new GUID replaces it (A-05). An unhandled fault is the 500 Problem with a fixed detail and no trace, in every environment (A-01, A-02), and a body that names a property twice is a 400 (A-02). The test-control gate treats repeated slashes and any letter case as the same path, so a test-control path is the same 404 however it is spelt when test control is off (A-03). `PUT /__test/clock` takes an RFC 3339 date-time only, with offset and seconds, either case of `T` and `Z` (A-06). The year window of the payment-history operations is part of the request's own values and is checked before the target and the persona (A-07). A test-control error is never plain text under `problem-json-missing` (A-08). The hosted `index.html` is `no-store` on every path, a `HEAD` is answered like a `GET`, and a missing file under `/assets/` is a 404 Problem (A-20).
**Changes in v29:** CDS-38 (F2a, B-10): contract v19 (`info.version` 0.9.6). Every response object is closed (`additionalProperties: false`): a property its schema does not list is a defect, so a leaked field fails the validator, Schemathesis and the harness. `Problem` stays open (RFC 9457 extension members). The six `allOf` schemas (`MobileChallenge`, `ChangePage`, `SearchPage`, `NotificationPage`, `Account`, `FixtureAccount`) are flat objects with the same names, and `PageMeta` is gone (its three fields are in the page types), because a closed base rejects what its siblings add. `LoginRequest` and `PreferredNameUpdate` stay open.
**Changes in v28:** CDS-38 (F1): the review findings that touch this specification. Contract v18 (`info.version` 0.9.5, descriptions and one example only): the payment-history example lists the years oldest first (A-15). BR-14 limits a minimum payment `percent` to two decimals, like `apr` and `interestRate` (A-16). BR-12: a month after the current month is `no-data` whatever `missedMonths` holds, so a future month is never `missed` (A-17). Section 10: `excluded-in-total` reaches the BR-07 debt total and breakdown because they use the type totals (A-11); `currency-float` is on every money amount in a response (A-09); `idor` writes are kept in the caller's own session (A-28). The stored balance history is relative to `asAt` and the controlled clock does not move it (A-29). The code changes follow in F3 and F4.
**Changes in v27:** CDS-40 (P2): Schemathesis no longer fuzzes `PUT /__test/bugs` (section 11); a fuzzed `problem-json-missing` failed the run in CI; all seven API flags of section 10 are implemented. Each is a different call site in the service and leaves the BusinessRules library untouched; each is caught by a scenario that already existed, for a different recorded reason.
**Changes in v26:** CDS-39 (P1): section 10 says how a flag works in the service. Test control is the only way to set one; the flags on when a request begins are held for that request (`Flags`), and a flag changes a call site, never a rule in the BusinessRules library (`Defects`). `rounding-down` is the first API flag implemented. `fixtures/bug-flags.json` lists all 30 flags of the contract with their layer, status and catchers.
**Changes in v25:** CDS-31 (U1): section 3 gains the hosting row: the service serves a built UI from the same origin when `UI_DIRECTORY` names a folder with an `index.html` (decision brief 11 D2, DR-062). The API, its contract and every operation are unchanged.
**Changes in v24:** CDS-24: the `RuleViolation` response description reads 'out of range or too precise (BR-14)' (contract v17, `info.version` 0.9.4); `out-of-range` covers both the range and the two-decimal limit (DR-061).
**Changes in v23:** CDS-28: section 6.3 types the `PATCH` body per field by kind (contract v16, `info.version` 0.9.3): a wrong kind of value and an unknown field are now refused at the edge (400, as before); a number a decimal cannot hold is 422 `out-of-range` (it was 400); the range, the two allowed payment methods and whole months stay BR-14 (422); a clear is `value: null`.
**Changes in v22:** CDS-23 (Schemathesis): section 8 gains 405 `/method-not-allowed` for a path the contract has with a method it does not, and the 404 row keeps the unknown-path case (DR-056); section 11's Schemathesis row says the run is a `verify` step with a fixed seed.
**Changes in v21:** CDS-25 S4: section 6.4 lists 400 for the notifications list (paging) and for marking one read (the body); contract v15 (`info.version` 0.9.2) documents it.
**Changes in v20:** CDS-25 S3: section 6.3 lists 400 for the account detail and balance history (a malformed account ID) as it already did for the payment history; contract v14 (`info.version` 0.9.1) documents it.
**Changes in v19:** decision brief 9 (CDS-25): section 3 'Auth' row (token lifetime setting, authentication before shape) and the session-state sentence; section 6.2 notes the 404 and 500 every report operation documents, the `payments` definition and the removal of `tags`; section 6.4 points to the assistant table; section 8 drops the 503 and states the order of checks. Contract v13 (`info.version` 0.9.0). Cases: [operations-cases.md](operations-cases.md).
**Changes in v18:** the test-control build (CDS-21): section 6.5 states the clock and latency inputs and their 400s, the 404 for an unknown user, and that a refused binding changes nothing. Contract v12 (`info.version` 0.8.1): `Problem.attemptsRemaining` is for `code-wrong` only.
**Changes in v17:** the test-control and profile-rule plans (CDS-21, CDS-27): section 6.5 states the key, the order of checks, the state model and what reset clears; section 6.6 and section 8 settle `code-invalid` (no `attemptsRemaining`) and PR-06 spaces; section 11 gains 'Test control' and 'Profile rule tests'. Contract v11 (`info.version` 0.8.0): a `BugFlag` enum of 30 flags, so an unknown flag is a 400; the stray `attemptsRemaining` is gone from the `code-invalid` example. Cases: [profile-rules-cases.md](profile-rules-cases.md).
**Changes in v16:** the business-rules library (CDS-20): BR-03 says how half up rounds a negative value; section 3 'Business rules' row names the library and its tests; section 11 gains 'Rule unit tests' and 'Rule traceability'; the case tables are in [business-rules-cases.md](business-rules-cases.md).
**Changes in v15:** the service scaffold (CDS-19, DR-050): section 3 'Framework' row; section 8 says what a request outside the contract, or for an operation not served yet, receives; section 11 gains 'Service contract drift', 'Edge validation' and 'Contract coverage'.
**Changes in v14:** section 6.6 cites PR-01 to PR-11 and the rules the API enforces (CDS-18 third pass).
**Changes in v13:** section 6.5 states the clock after a reset (CDS-18 confirmation pass).
**Changes in v12:** CDS-18 review fixes (contract v10, `info.version` 0.7.0). BR-07 adds the debt breakdown by type (DR-046); BR-09 states that characters other than letters and digits are dropped; BR-11 names `changesTotal`; section 5 defines how a month's payment status is derived (BR-12); section 6.3 drops 403, which BR-15 rules out; section 8 lists one Problem type per rule outcome (DR-048); section 3 says token expiry is judged on the controlled clock.
**Changes in v11:** the runtime version is resolved (CDS-16, DR-044): section 3 'Runtime' row.
**Changes in v10:** the generated TypeScript client (CDS-15): section 3 'Client' row and section 11 'Client' check; the harness does not use it (DR-042, DR-043).
**Changes in v9:** the Prism mock is pinned, smoke-tested over every operation and reachable without the `/api/v1` prefix (CDS-14, DR-039; contract v9, `info.version` 0.6.2); sections 3 and 11.
**Changes in v8:** decision brief 5 (owner review, CDS-01): `GET /me` gains `greetingName` (DR-036; contract v7, `info.version` 0.6.0); no general rate limit, 429 is PR-09's resend limit only (DR-035); the overview stays one aggregate call (DR-034). Accepted as the Phase 0 baseline (DR-038).
**Changes in v7:** the email and mobile operations and `POST /__test/verify-email` are in the contract (v6, `info.version` 0.5.0; CDS-11), with rules PR-09 to PR-11 and amended PR-04 (decision brief 3). A reusable `429` response now exists for the error catalogue's rate limit.
**Changes in v6:** test-control overrides are in the contract (v5, `info.version` 0.4.0; CDS-13): section 6.5 states their rules and section 9.1 which fixture checks apply to them; `FixtureAccount` moves into the contract.
**Changes in v5:** decision brief 2 applied: the service is a .NET minimal API (DR-017); test-control overrides decided, contract to follow (DR-020, CDS-13); Release 3 profile scope is email and mobile, the other sub-pages are stretch (DR-022); DR-005 settled (DR-018).
**Changes in v4:** decision brief 1 applied: BR-03 utilisation has no upper bound (DR-013), BR-07 steady is inclusive (DR-011), BR-12 mixed years are on time (DR-014), BR-13 ends on the anniversary (DR-012); *Release* replaces the page catalogue's *Phase* (DR-015); wording conformed to `DOCS/glossary.md` v2. Contract v4 (`info.version` 0.3.0).
**Changes in v3:** persona fixture format and test users (section 9.1, backlog CDS-08); two rule-boundary questions found while writing scenarios (section 12, backlog CDS-06).
**Changes in v2:** contract linted clean (section 11); test-control 404 and 400 responses (section 6.5); new section 6.6 for the My Profile endpoints (backlog CDS-11); profile open questions (section 12).
**Contract:** [`DOCS/.architecture/openapi.yaml`](../.architecture/openapi.yaml) (OpenAPI 3.1). Where this document and the contract disagree, the contract wins and this document is corrected.
**Companion:** [UI specification](ui-specification.md) · [UI feature spec: My Profile](ui-feature-profile.md) · [Page survey](page-survey.md)

---

## 1. Purpose and scope

The API serves every piece of data the dashboard shows. It is a fictional credit-report service with seeded, synthetic personas; no real bureau, lender or person is modelled.

It has two audiences. The UI consumes it through a client generated from the contract. The test harness consumes it directly, for API-level scenarios and for arranging state through the test-control endpoints.

Out of scope: real credit scoring, real open-banking consent, persistent storage, multi-tenancy, payments of any kind.

## 2. Specification-driven principles

1. **Contract first.** No endpoint is implemented until it exists in `openapi.yaml`, passes lint, and has at least one example per response.
2. **One contract, three consumers.** The same file drives the mock server (UI development), the response validator (contract tests) and the generated client (UI build).
3. **Rules carry IDs.** Every business rule below has a `BR-` ID. Gherkin scenarios and unit tests cite those IDs in tags, so coverage is traceable both ways.
4. **Behaviour before code.** API scenarios in `features-shared/api/` are reviewed and agreed before Phase 3 begins.
5. **Test control is part of the contract.** State set-up endpoints are documented, versioned and off by default, never hidden in test code.

## 3. Architecture

| Concern | Decision | Status |
| --- | --- | --- |
| Runtime | .NET 10 (LTS), C#: SDK 10.0.401, pinned in the service's `global.json` with `rollForward: latestPatch` when the service is scaffolded, taking the latest 10.0.4xx patch on that day (DR-044). Building it needs the .NET 10 SDK installed | Accepted (DR-017, DR-044) |
| Framework | ASP.NET Core minimal API, `demo-apps/demoapp001-dotnet-api/` (`CreditDashboard.Api`, tested by `CreditDashboard.Api.Tests` with NUnit 5.0.0). Contract first: C# data types generated from `openapi.yaml` by NSwag 14.7.1 into `Contract/`, with the contract embedded; requests validated against the contract at the edge by the service's middleware (JsonSchema.Net 9.4.0); no code-first contract generation (DR-050). Listens on port 4000 under `/api/v1` | Accepted (DR-017, DR-050) |
| Business rules | A C# class library in the service's solution, `CreditDashboard.BusinessRules`, with no ASP.NET or contract dependency: pure functions over integer minor units and a `DateOnly` today. Unit-tested by `CreditDashboard.BusinessRules.Tests` (NUnit), each test tagged `[Category("BR-nn")]`; the cases are in [business-rules-cases.md](business-rules-cases.md) | Accepted (DR-017, CDS-20 plan) |
| Data | In-memory store, loaded from `fixtures/personas/*.json` at start and on reset | Accepted |
| Auth | Bearer token issued by `POST /auth/login`; each test user is bound to one persona. A token's `expiresAt` is the issue instant plus the setting `TOKEN_LIFETIME_MINUTES` (default 60), and is judged on the controlled clock, so moving the clock to or past it expires the token (the `@security` expiry scenario). Authentication is checked after the route is matched and before the shape of the request, so a missing, expired or revoked token is always 401 | Accepted (DR-007, DR-055) |
| Hosting of the UI | Optional. With the setting `UI_DIRECTORY` (a folder holding the built UI, which must contain `index.html`, or the service does not start) the service serves that folder from `/` and returns `index.html` (no-store) for any other `GET` outside the API base path, so client-side routes survive a refresh. Without it every path outside `/api/v1` is a 404 problem. The API is unchanged and there is no CORS (decision brief 11 D2) | Accepted |
| Container | Single Docker image; `docker compose up` brings up API and UI | Deferred (DR-067 D2) |
| Mock | Prism 5.16.0 (`@stoplight/prism-cli`, pinned in the root `package.json`, DR-009) serving `openapi.yaml` examples on port 4010, without the `/api/v1` prefix (DR-039): `npm run mock` | Accepted |
| Client | Generated TypeScript client, `packages/api-client`, a standalone package with its own lock (DR-043): types generated from `openapi.yaml` by `openapi-typescript` 7.13.0, requests made by `openapi-fetch` 0.17.0, TypeScript 5.9.3. Each consumer chooses the base URL: the mock at `http://localhost:4010`, the service at `http://localhost:4000/api/v1` (DR-039). Its consumer is the UI; the harness consumes the API independently (DR-042) | Accepted |

The service is stateless apart from the in-memory store, the active bug flags, the controlled clock and each user's session state: account details edits, notification read flags, summary feedback and profile edits. A reset returns all of them to their defaults, and binding a persona to a user clears that user's session state (DR-055).

## 4. Conventions

| Topic | Convention |
| --- | --- |
| Base path | `/api/v1` |
| Format | JSON, UTF-8; `Content-Type: application/json` |
| Money | Integer minor units plus currency: `{ "amountMinor": 423600, "currency": "GBP" }` (DR-004). The UI formats; the API never sends formatted strings. |
| Percentages | Integers 0 to 100 unless stated. Utilisation has no upper bound; rounding rule BR-03 |
| Dates | ISO 8601 (`2026-08-12`, `2026-10-03T17:15:00Z`) |
| IDs | Opaque strings (`acc_7f3k2q`), never sequential, never the account number |
| Masked numbers | Server-side masking only; full account numbers never leave the service |
| Errors | RFC 9457 `application/problem+json` with `type`, `title`, `status`, `detail`, `instance`, `errors[]` |
| Lists | `?page=1&pageSize=20`; response carries `items`, `page`, `pageSize`, `total` |
| Correlation | `X-Correlation-Id` echoed on every response; generated if absent |
| Versioning | Breaking change means a new base path; additive changes only within `v1` |

## 5. Resource model

```
User 1 ── 1 Profile       (account record: legal name, preferred name, contact, optional details)
User 1 ── 1 Persona 1 ── * Bureau report
                              ├── Score (current, benchmarks, history[])
                              ├── Change[]        (report changes)
                              ├── Impact          (counts per category)
                              ├── Account[]       (open and closed, by type)
                              │     ├── Details        (user-supplied fields)
                              │     ├── BalanceHistory (6 months)
                              │     └── PaymentHistory (per year, 12 statuses)
                              ├── Search[]        (hard / soft)
                              └── PersonalDetails
```

Account types: `creditcard`, `loan`, `mortgage`, `currentaccount`, `telecomsandutilities`, `lineofcredit`.
Account status: `normal`, `arrears`, `default`, `settled`, `closed`.
Payment status per month: `on-time`, `missed`, `no-data`. For one account, a month after the current month on the controlled clock is `no-data`, whatever `missedMonths` holds, so a future month is never `missed`; otherwise it is `missed` if it is in the account's `missedMonths`, `no-data` if it is before the month of `openedDate` or after the month of `closedDate`, and `on-time` in every other case. Across a report, a month is `missed` if any account missed it, `on-time` if any account was on time and none missed, and otherwise `no-data`. Year statuses follow BR-12.

## 6. Endpoints

### 6.1 Session

| Method | Path | Purpose | Success | Errors |
| --- | --- | --- | --- | --- |
| POST | `/auth/login` | Exchange test credentials for a token | 200 `{ token, expiresAt }` | 400, 401 |
| POST | `/auth/logout` | Revoke the token | 204 | 401 |
| GET | `/me` | Current user, greeting name (PR-03) and default bureau | 200 `User` | 401 |

### 6.2 Report

Every operation below documents 404 for an unknown bureau and 500 (the `error` persona, whose every report operation fails). The changes list filters by `sentiment` only: the `tags` parameter was removed in contract v13. In the overview, `payments.onReport` is the number of (account, month) pairs with status `missed` in the BR-12 window across the bureau's accounts, and `payments.newMissed` is those in the three months ending at the current month (DR-055).

| Method | Path | Purpose | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/bureaux` | Bureaux available to the user | 200 `Bureau[]` | 401 |
| GET | `/reports/{bureauId}/overview` | Aggregate for the overview page in one call | 200 `ReportOverview` | 401, 404 |
| GET | `/reports/{bureauId}/score` | Current score and benchmarks | 200 `Score` | 401, 404 |
| GET | `/reports/{bureauId}/score/history?range=3m\|6m\|1y` | Monthly points | 200 `ScorePoint[]` | 400, 401, 404 |
| GET | `/reports/{bureauId}/changes?tags=&sentiment=&page=` | Report changes, newest first | 200 `Page<Change>` | 400, 401, 404 |
| GET | `/reports/{bureauId}/impact` | Topic counts per category | 200 `Impact` | 401, 404 |
| GET | `/reports/{bureauId}/payment-history?year=` | Missed payments across all accounts; seven years, oldest first | 200 `PaymentHistory` | 400, 401, 404 |
| GET | `/reports/{bureauId}/searches?kind=hard\|soft` | Search records | 200 `Page<Search>` | 400, 401, 404 |
| GET | `/reports/{bureauId}/personal-details` | Name, addresses, electoral roll (synthetic) | 200 `PersonalDetails` | 401, 404 |

### 6.3 Accounts

| Method | Path | Purpose | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/reports/{bureauId}/accounts?type=&status=open\|closed` | Account rows for a type list or the closed page | 200 `AccountSummary[]` | 400, 401, 404 |
| GET | `/reports/{bureauId}/accounts/totals?type=` | Summary card figures for one type (BR-04) | 200 `AccountTotals` | 400, 401, 404 |
| GET | `/accounts/{accountId}` | Account detail | 200 `Account` | 400, 401, 404 |
| GET | `/accounts/{accountId}/balance-history` | Last 6 months, oldest first | 200 `BalancePoint[]` | 400, 401, 404 |
| GET | `/accounts/{accountId}/payment-history?year=` | That account's statuses | 200 `PaymentHistory` | 400, 401, 404 |
| PATCH | `/accounts/{accountId}/details` | Set one user-supplied field | 200 `AccountDetails` | 400, 401, 404, 422 |

`PATCH` body: `{ "field": "interestRate", "value": 29.9 }`. Allowed fields: `apr`, `interestRate`, `promoPeriodMonths`, `minPayment`, `paymentMethod`. The contract types the value per field by kind (v16): a number or `null` for `apr`, `interestRate` and `promoPeriodMonths`; an object with exactly one of `amount` (money) or `percent`, or `null`, for `minPayment`; a string or `null` for `paymentMethod`. The wrong kind, an unknown field, an extra property and a missing `value` are 400. The ranges stay rules (BR-14, 422 `out-of-range`): 0 to 100 with up to two decimals for `apr`, `interestRate` and a minimum payment `percent`, whole months 0 to 60, a method of `direct-debit` or `manual`. `null` clears a field.

### 6.4 Supporting

| Method | Path | Purpose | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/debt/overview` | Total debt, trend and the breakdown by type (BR-07) | 200 `DebtOverview` | 401 |
| GET | `/notifications` | Notifications, unread first | 200 `Page<Notification>` | 400, 401 |
| PATCH | `/notifications/{id}` | Mark read | 200 `Notification` | 400, 401, 404 |
| PUT | `/reports/{bureauId}/summary/feedback` | Like / dislike / clear (BR-10) | 200 `{ value }` | 400, 401 |
| POST | `/assistant/messages` | Mock assistant; canned reply keyed by intent (the table is in [operations-cases.md](operations-cases.md) section 5) | 200 `{ reply, disclaimer }` | 400, 401 |

### 6.5 Test control (off by default)

Enabled only when `TEST_CONTROL=true`. Absent from production builds; returns 404 otherwise. Requires header `X-Test-Control-Key`.

**The gate (CDS-21).** The key is the value of the environment variable `TEST_CONTROL_KEY`. A service started with `TEST_CONTROL=true` and no key refuses to start; there is no default key. The development launch profile sets the synthetic test value `demo-only`. When test control is off, or the header is missing or wrong, every `/__test/*` operation answers the same 404 `TestControlDisabled`, so its existence is not revealed. The order of checks is: the gate, then the request's shape (400), then the target (404), then the rules (422).

**Inputs.** `PUT /__test/clock` takes an RFC 3339 date-time with a time part (`2026-10-03T09:00:00Z`); a date alone, any other text, a trailing newline, digits other than 0 to 9, or a year outside 1990 to 2100 is a 400. `PUT /__test/latency` takes whole numbers written plainly (`1e3` is a 400): `fixedMs`, or `minMs` with `maxMs` (`minMs` at most `maxMs`); `fixedMs` together with a range, a lone `minMs` or `maxMs`, or a range the wrong way round is a 400; `{}` clears it; no delay exceeds 10,000 ms. An unknown username (`PUT /__test/users/{username}/persona`, `POST /__test/verify-email`) is a 404; so is an overrides bureau the persona does not have. A binding that is refused (400, 404 or 422) changes nothing.

**State.** The store holds, for the life of the process: each test user's bound persona and overrides, the active bug flags (names from the contract's `BugFlag` enum; any other name is a 400), the controlled clock (`now`, null while it follows real time), the latency setting and the set of users whose email has been marked verified. `POST /__test/reset` reloads the fixtures and clears all of it. Latency applies to every request except `/__test/*`. The persona behaviours (`latencyMs`, `failReportEndpoints`) belong to the report operations (CDS-25), not to test control.

Every operation documents a `404` (`TestControlDisabled` in the contract): test control is off, or the target does not exist. Operations that take a body also document `400`.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/__test/reset` | Reload fixtures, clear bug flags, reset clock and latency |
| PUT | `/__test/users/{username}/persona` | Bind a test user to a persona; optional `overrides` (below) |
| PUT | `/__test/bugs` | `{ "flags": ["util-mismatch", "minor-units-label"] }` |
| PUT | `/__test/clock` | `{ "now": "2026-10-03T09:00:00Z" }` freezes server time. After a reset the clock follows real time (`now: null` in `GET /__test/state`) until this call freezes it, so every scenario whose outcome depends on the date sets it (`today is …`) |
| PUT | `/__test/latency` | `{ "fixedMs": 3000 }` or `{ "minMs": 0, "maxMs": 5000 }` |
| GET | `/__test/state` | Current persona bindings, flags, clock, latency |
| POST | `/__test/verify-email` | Mark a test user's email verified without the link (PR-04) |

**Overrides (DR-020; contract schema `PersonaOverrides`).** A scenario arranges data no persona holds by binding with `overrides`: for each named bureau, the lists it supplies (`accounts`, `changes`, `searches`) replace that bureau's lists for this user; lists not named are kept. Accounts use the contract's `FixtureAccount`, the fixture format of section 9.1. `POST /__test/reset`, or binding again without `overrides`, clears them; `GET /__test/state` reports which users have overrides in force.

- A body that fails the schema is a `400`; an unknown bureau ID is a `404`. The overrides rules are the business rules of section 7, applied by the same library (CDS-20).
- Overrides that break a rule a stored value must obey are a `422`: utilisation against balance and limit (BR-03, BR-06), a loan without a limit counted in totals (BR-05), a mask against its source (BR-09), missed months outside the seven-year window (BR-12), or an account ID used elsewhere (BR-15).
- Two persona conventions do **not** apply, because scenarios arrange exactly these states: changes need not be stored newest first (the service sorts them, BR-11), and a closed account may sit outside the six-year window (the service does not list it, BR-13).
- Derived values (section 9.1) are recomputed from the overridden source data, never supplied.

### 6.6 Profile (Release 3)

The customer's own account record, behind the My Profile page. Rules PR-01 to PR-11 live in the [My Profile UI feature spec](ui-feature-profile.md), section 5; the API enforces PR-01, PR-02, PR-04, PR-06, PR-07 and PR-09 to PR-11, supplies PR-03's greeting as `greetingName` on `GET /me` (DR-036), and keeps PR-08 by putting no profile value in any path or query.

| Method | Path | Purpose | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/me/profile` | Identity header, preferred name and tile summaries | 200 `Profile` | 401 |
| PATCH | `/me/profile/preferred-name` | Set or clear the preferred name (PR-02) | 200 `PreferredName` | 400, 401, 422 |

`PATCH` body: `{ "preferredName": "  Sam  " }`. The service trims first, then applies PR-02; a mobile number ignores spaces (and no other separator) before PR-06 is applied, and the stored form is the normalised `+44` one; the response carries the stored value (`"Sam"`). An empty string or `null` clears the name and returns `null`. A body that is not a string or null, or is over 100 characters, is a `400`; a trimmed value that breaks PR-02 is a `422`.

`Profile` summaries follow PR-07 and the masking convention in section 4: finances report only `added: true|false`, and the mobile number reports only its last three digits.

**Sub-page operations.** The profile spec's section 6 lists eight operations behind the five sub-pages. The Release 3 operations for email and mobile are in the contract (v6, CDS-11); the API enforces PR-04, PR-06 and PR-09 to PR-11 for them, timing PR-09 and PR-10 on the controlled clock. Address, employment and finances are stretch (DR-022): specified, not in the contract.

| Method | Path | Purpose | Status |
| --- | --- | --- | --- |
| PUT | `/me/profile/email` | Change email (PR-04) | In the contract (v6) |
| POST | `/me/profile/email/verification` | Resend verification (PR-09) | In the contract (v6) |
| PUT | `/me/profile/mobile` | Add or change number; returns a challenge (PR-06, PR-10) | In the contract (v6) |
| POST | `/me/profile/mobile/verification` | Submit the one-time code (PR-10, PR-11) | In the contract (v6) |
| GET, POST | `/me/profile/addresses` | List, add (PR-05) | Stretch (DR-022) |
| PUT | `/me/profile/employment` | Status and optional fields | Stretch (DR-022) |
| PUT | `/me/profile/finances` | Income and housing cost (PR-07) | Stretch (DR-022) |
| POST | `/__test/verify-email` | Test control: mark email verified | In the contract (v6) |

## 7. Business rules

| ID | Rule |
| --- | --- |
| BR-01 | Score is an integer 0 to 1000. Benchmarks (national, local) use the same scale. |
| BR-02 | History range `3m`, `6m`, `1y` returns 3, 6 and 12 monthly points, oldest first, ending at the current month. Missing months return `score: null`, never a carried-forward value. |
| BR-03 | Utilisation = balance / limit × 100, rounded half up (towards positive infinity, so -4.5 gives -4) to an integer. Limit of zero or null gives `utilisation: null`. The balance is the balance the response reports, so a closed account (BR-13) reports 0%. No upper bound: above 100 means the balance is over the limit (DR-013). |
| BR-04 | Type totals sum `balance` and `limit` across open accounts of that type where `includedInTotals` is true. Utilisation of the total follows BR-03. |
| BR-05 | Loans without a limit set `includedInTotals: false` and appear in a separate `excluded` array in the totals response. |
| BR-06 | A negative balance (an account in credit) is returned as a negative integer. Utilisation is floored at 0 for display purposes; raw value available as `utilisationRaw`. The UI shows the amount as 'in credit' (DR-018). |
| BR-07 | Total debt = sum of positive balances of open accounts with `includedInTotals` true, excluding current accounts. Trend compares to three months earlier: a change of at most 1% either way, unrounded, is `steady` (inclusive). If the earlier total was zero, the trend is `steady` when the total is still zero, otherwise `up` (DR-011). `byType` splits the total: for each account type, the sum of the same positive balances, one entry per type above zero, in enum order (DR-046). |
| BR-08 | `nextUpdateInDays` = whole days until the bureau's next refresh date, using the controlled clock; minimum 0. |
| BR-09 | Masked number format: `*` followed by the last four characters, uppercase alphanumeric (`^\*[A-Z0-9]{4}$`), after removing characters other than letters and digits from the source. Shorter results are left-padded with `0`. |
| BR-10 | Summary feedback is one of `like`, `dislike`, `none`. Setting one replaces the other. |
| BR-11 | Changes default to newest first. The overview embeds the 3 newest in `recentChanges`; `changesTotal` reports the full count. |
| BR-12 | Payment history covers the current year and the six before it. A year with any `missed` month reports `missed`; a year with only `no-data` reports `no-data`; every other year, including one mixing `on-time` and `no-data` months, reports `on-time` (DR-014). |
| BR-13 | Closed accounts report balance 0 and are listed while today is before the close date plus six calendar years, so they drop off on the sixth anniversary. A 29 February close drops off on 28 February (DR-012). |
| BR-14 | User-supplied details: `interestRate` and `apr` accept 0 to 100 with up to 2 decimal places; `promoPeriodMonths` 0 to 60; `minPayment` needs `amountMinor` ≥ 0 or `percent` 0 to 100 with up to 2 decimal places. |
| BR-15 | A user may read and change only accounts in their own persona. Anything else returns 404 (not 403), so account IDs cannot be probed. |

## 8. Error catalogue

The checks run in this order (DR-055): the route is matched (404 if no contract path fits; 405 with an `Allow` header if the path fits but not the method); authentication (401); the request's own values: the shape of the path, query and body, and the year window of the payment-history operations (400); the target and its owner (404); the persona behaviours (500 for the `error` persona on report operations); the rules (422).

| Status | `type` suffix | When |
| --- | --- | --- |
| 400 | `/validation` | Bad query or body shape; `errors[]` lists each field |
| 401 | `/unauthenticated` | Missing, expired or revoked token |
| 404 | `/not-found` | Unknown resource, or one owned by another user (BR-15); also a request that fits no contract path (DR-050) |
| 405 | `/method-not-allowed` | A method the contract does not define on a path it does; the `Allow` header lists the methods it defines (DR-056) |
| 422 | `/rule-violation/{outcome}` | Shape valid, but breaks a rule. One type per outcome (DR-048): `out-of-range` (BR-14), `preferred-name` (PR-02), `already-verified` (PR-09), `mobile-number` (PR-06), `code-wrong` with `attemptsRemaining` (PR-11), `code-invalid` (the third wrong code, an expired or voided code, or nothing pending; PR-10, PR-11; it carries no `attemptsRemaining`), `overrides-inconsistent` (test control, DR-020). Clients and tests branch on `type`, never on `title` or `detail` |
| 429 | `/rate-limited` | A verification link resent within 60 seconds (PR-09). There is no general rate limit (DR-035) |
| 500 | `/internal` | `error` persona, or an unhandled fault; no stack trace in the body |

## 9. Personas

| Persona | Exercises |
| --- | --- |
| `excellent` | Happy path; all on time; low utilisation |
| `struggling` | Missed payments, arrears status, utilisation above 90%, one card over its limit (115%) |
| `thin-file` | No accounts, no searches; every empty state |
| `boundary` | Score 0 and 1000; utilisation exactly 0% and 100%; limit of zero |
| `drilldown` | Every account type, an excluded loan, a missing logo, a negative balance, a malformed source mask |
| `error` | Every report endpoint returns 500 |
| `slow` | Fixed 3,000 ms latency |

Fixture data is synthetic. Lender names are invented (`Lender X`, `Harbour Bank`), and no fixture value is copied from a real report.

### 9.1 Fixture format

Personas live in `fixtures/personas/{persona}.json`, one file for each value of the contract's `Persona` enum. Test users live in `fixtures/users.json`. The two are separate because any test user can be bound to any persona (`PUT /__test/users/{username}/persona`): Sam can hold `excellent` without becoming Alex.

| Comes from the test user | Comes from the persona |
| --- | --- |
| `User.id`, `User.displayName`, legal name, date of birth, email address | Bureaux and their reports, accounts, notifications, the rest of the profile, behaviour |

`User.defaultBureauId` is the bound persona's first bureau. The report's personal-details `name` is the user's legal name.

**Source data, not responses.** A fixture stores what the service starts from. Values the API derives are never stored: type totals (BR-04, BR-05), the overview aggregate, total debt and its trend (BR-07), year statuses (BR-12) and `nextUpdateInDays` (BR-08). Stored per account: the contract `Account`, plus `missedMonths` (the BR-12 source), `balanceHistory` (six `BalancePoint`s, oldest first, relative to the fixture's `asAt`: the controlled clock does not move it; also the BR-07 trend source) and an optional `sourceMask` (the BR-09 input). Each bureau stores `nextRefreshDate` (the BR-08 input).

**Clock.** `asAt` is the persona's reference time; every date in the file is written relative to it. All seven personas use `2026-10-03T09:00:00Z`. Moving the clock with `PUT /__test/clock` changes derived values, not stored data.

**Behaviour.** `latencyMs` (the `slow` persona: 3000) and `failReportEndpoints` (the `error` persona: true; every report endpoint returns 500, as the persona table says).

**Schema and check.** `fixtures/persona.schema.json` (JSON Schema 2020-12) defines the format and references the contract's component schemas directly, so a contract change that breaks a fixture fails the check. `fixtures/schema-check.mjs` validates every file and then cross-checks the rules a schema cannot express. It also validates the override samples in `fixtures/overrides/` (one per arrangement the step glossary marks as a gap) against the contract's `PersonaOverrides`, applies each to its base persona, and runs the same checks on the result, except the two conventions section 6.5 exempts:

| Check | Rule |
| --- | --- |
| One file per `Persona` value; file name equals `persona` | Section 9 |
| Account IDs unique across all personas; IDs unique within each list | BR-15, section 4 |
| Score history has 12 consecutive months, oldest first, ending in the `asAt` month | BR-02 |
| Stored `utilisation` and `utilisationRaw` match balance and limit | BR-03, BR-06 |
| Loans without a limit are not included in totals | BR-05 |
| `maskedNumber` equals the mask of `sourceMask`, where present | BR-09 |
| Changes are newest first (personas only) | BR-11 |
| `missedMonths` fall inside the seven-year window and after the opened date | BR-12 |
| Closed accounts have a close date and status `closed`; the stored balance may be non-zero, because the service reports 0 (BR-13); personas only: inside the six-year window | BR-13 |
| `nextRefreshDate` is not before `asAt` | BR-08 |
| Every user composed with every persona gives a valid `User`, `Profile` and `PersonalDetails` | Section 9.1 |
| Emails use `example.com`; mobile digits sit inside `07700 900000` to `07700 900999` | DR-010 |

## 10. API-layer bug flags

These are off by default. When on, they make the API break its own contract on purpose, so a contract test or API scenario should catch each one.

| Flag | Effect | Expected catch |
| --- | --- | --- |
| `excluded-in-total` | BR-05 ignored; excluded loans are added to the type totals, and so to the BR-07 debt total and breakdown that use them | `@BR-05` scenario |
| `rounding-down` | BR-03 truncates instead of rounding half up | `@BR-03` outline |
| `history-carry-forward` | BR-02 fills gaps with the previous score | `@BR-02` scenario |
| `idor` | BR-15 off; other users' accounts readable, and a change to one is accepted but kept only in the caller's own session | Security scenario |
| `problem-json-missing` | Errors returned as plain text | Response validator |
| `mask-format` | BR-09 off; raw source mask returned | Schema pattern check |
| `currency-float` | Every money amount in a response is a float of pounds (42.36 for 4236 pence) | Schema type check |
| `preferred-no-trim` | PR-02 off in what is kept: a preferred name keeps the spaces typed around it | Scenario `Spaces around a preferred name are removed` (`@api`) |
| `email-stays-verified` | PR-04 off: the address changes and the status stays `verified` | Scenario `A changed email needs verifying again` (`@ui`) |

UI-only flags (labels, ARIA, rendering) are listed in the UI spec.

**How a flag works (CDS-39, DR-064).** Test control sets the flags (`PUT /__test/bugs`) and a reset clears them. The service holds the flags that were on when a request began for the length of that request, so the helpers that build a response can ask `Flags.Has(name)` without the request being passed to them. A flag changes a call site (`Defects`), never a rule: the BusinessRules library and its tests are the same with every flag on. `fixtures/bug-flags.json` is the registry: every flag in the contract once, its group, its layer (service or ui), its status (implemented or pending) and, for an implemented flag, the committed checks that must go red when it is on and the text of the failure. The fixture check keeps the registry and the contract in step, and `FlagTests` keeps the registry and the service in step. All nine are implemented (the last two in CDS-42): `preferred-no-trim` (a preferred name keeps its surrounding spaces, PR-02) and `email-stays-verified` (a changed address stays verified, PR-04), and `excluded-in-total` (a loan the bureau leaves out is counted, BR-05), `rounding-down` (the percentage is cut off, 49.5% shows 49, BR-03), `history-carry-forward` (a missing month takes the previous score, BR-02), `idor` (another customer's account is found, BR-15), `problem-json-missing` (an error is plain text with the right status), `mask-format` (the whole source number is returned, BR-09) and `currency-float` (money as a float of pounds, 42.36 for 4236 pence, DR-004).

**Two side effects of the flags (R2-A-17).** `currency-float` writes an amount as pounds, so a whole-pound amount has no decimal point (18500000 pence is `185000`); the schema type check sees the defect only where an amount has pence, which is why its scenario uses 49.50. With `excluded-in-total` the type totals include the excluded loan in the balance, while `includedCount` and the excluded list still follow the stored flag, so the totals response disagrees with itself; that is part of the defect, not a second one.

## 11. Verification checks

| Check | Tool (proposed) | Runs at |
| --- | --- | --- |
| Contract lint | Redocly CLI (2.57.0 on 2026-10-04), house ruleset `redocly.yaml`: `recommended` plus the overrides recorded in that file. Clean on 2026-10-04 | Every commit (Phase 1 onwards) |
| Example validity | Each example validated against its own schema; enforced by the ruleset's `no-invalid-media-type-examples` and `no-invalid-schema-examples` at error level | Every commit |
| Mock parity | Phase 1: `npm run check:mock` starts Prism with `--errors`, calls every operation with values from the contract, and requires its documented 2xx, no contract violation and a response body that validates; a call without a token must get 401. Phase 4: the UI smoke run against the mock. Known limits of the mock, checked against the real service in Phase 3 instead: a malformed request gets 422 where this specification says 400, and a missing test-control key gets 401 where the contract says 404 | Phase 1 (every commit) and Phase 4 |
| Client | `npm --prefix packages/api-client run check`: the committed generated types match a fresh generation, and a strict type check passes, including negative tests that must fail to compile; then a client smoke run of typed calls against the mock | Phase 1 (every commit) |
| Service contract drift | `npm run check:service-contract`: `Contract/contract.json` and `Contract/Contract.g.cs` match a fresh generation from `openapi.yaml` (DR-050) | Phase 3 onwards (CDS-19) |
| Edge validation | `CreditDashboard.Api.Tests`: requests breaking the contract get 400 `/problems/validation` with `errors[]`, requests outside it get 404, and every problem body validates against the contract's `Problem` schema | Phase 3 onwards (CDS-19) |
| Contract coverage | `CreditDashboard.Api.Tests`: every contract operation is served or listed as pending, and no route exists outside the contract; the pending list is empty at the Phase 3 gate | Phase 3 onwards (CDS-19) |
| Rule unit tests | `CreditDashboard.BusinessRules.Tests`: every case in business-rules-cases.md, tagged by BR ID; the fixture parity test recomputes the seven personas' derived values | Phase 3 onwards (CDS-20) |
| Test control | `CreditDashboard.Api.Tests`: the gate (disabled, no key, wrong key, right key), each operation, each 422 outcome of the overrides, reset clearing every part of the state, and an unknown bug flag | Phase 3 onwards (CDS-21) |
| Profile rule tests | `CreditDashboard.BusinessRules.Tests`: every case in profile-rules-cases.md, tagged by PR ID; the traceability test covers the PR rules the API enforces | Phase 3 onwards (CDS-27) |
| Rule traceability | A test reads the BR IDs from section 7 and fails if a rule has no tagged test, or a tag names no rule | Phase 3 onwards (CDS-20) |
| Response validation | Every API scenario response checked against the contract | Phase 3 onwards |
| Property-based | Schemathesis 4.29.4 against the running service: every operation but `logout` (it revokes the run's own token) and the bug-flag control (it switches defects on that break the contract for every later call, DR-064), a fixed seed (DR-056); the preferred-name response is checked by `tools/schemathesis_hooks.py` (the contract's `\p{L}` pattern cannot be read by the tool's validator, so the pattern alone is left to the service tests) | Every commit, as a `verify` step (CDS-23) |
| Business rules | `@api` Gherkin scenarios tagged with `BR-` IDs | Phase 3 onwards |
| Security | `@security` scenarios: BR-15, auth expiry, test control off by default | Phase 3 onwards |

## 12. Open questions

None open.

**Resolved in v8** (decision brief 5, 5 October 2026): the overview stays one aggregate call (DR-034); no general rate limit (DR-035); `GET /me` returns `greetingName` (DR-036).

**Resolved in v4** (decision brief 1, 4 October 2026): the BR-13 boundary (DR-012), BR-03 above the limit (DR-013), the BR-07 boundary (DR-011) and BR-12 mixed years (DR-014).

**Resolved in v5** (decision brief 2, 4 October 2026): DR-005, credit display (DR-018); the scope of the proposed profile operations (DR-022).
