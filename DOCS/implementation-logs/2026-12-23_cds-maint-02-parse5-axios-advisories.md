# CDS-MAINT-02: clear the parse5 and axios advisories (2026-12-23)

## Session Summary

Two newly reviewed High advisories failed the `Dependency audit` workflow. Both affected development dependencies only. Three version changes clear them, with no new audit exception. The project stays closed. Plan: [approved version 1](../implementation-plans/2026-12-23_cds-maint-02-parse5-axios-advisories.md).

## Objectives

1. ✅ Clear GHSA-wp8c-jm64-5g84 (`parse5`) in the UI package.
2. ✅ Clear GHSA-6746-99mh-37fc (`axios`) in the harness.
3. ✅ Leave Serenity/JS, Playwright and the visual baselines unchanged.

## Test Results

Local, Windows, on `381df63` (branch rebased onto `main` at `4b8c698`).

| Check | Result |
|---|---|
| `npm run verify` | 15 of 15 steps passed |
| `npm run check:ui` | 216 of 216 component tests and 32 of 32 guard tests passed |
| `npm run check:ui-scenarios` | 59 scenarios, exit 0 |
| `node tools/check-dependency-audit.mjs` | Exit 0, no policy breach |
| Negative control: old UI lockfile in a scratch copy | Audit exit 1, naming `parse5` |
| Negative control: old harness lockfile in a scratch copy | Audit exit 1, naming `axios` |

The bug-flag proof, the visual check and the full Serenity report run in CI. Their results are recorded in the plan's Outcome.

## Changes Implemented

- **UI package.** Lockfile only: `parse5` `8.0.1 -> 8.1.1` and its dependency `entities` `8.1.0 -> 9.0.0`.
- **Harness package.** An npm override sets `axios` to `1.21.0` (was `1.20.0`), and the lockfile follows (`DR-069`).

## Decisions and lessons

- **A Serenity/JS update was not the small fix it appeared to be.** `3.49.2` is the first release with a fixed axios, but it needs Playwright 1.65, which would change the browser behind the visual baselines.
- **The override is temporary.** Remove it when the harness moves to Serenity/JS `3.49.2` or later.
- **Ten moderate `semver` entries remain in the harness.** They are below the policy threshold and were there before.
