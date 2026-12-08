---
version: 1
created: 2026-12-08T14:54Z
updated: 2026-12-08T14:54Z
project: credit-dashboard-sut
type: implementation-plan
item: LIFECYCLE-PILOTS
status: approved
approved: "2026-12-08"
approved-by: project owner
merge-authority: owner
delivered: pending
language: en-GB
---

# Make the documentation workflow usable from this checkout

## Goal and evidence

The project remains closed. This documentation change records how to handle an
authorised follow-up. It leaves the completed phases, application, dependencies,
backlog, tests and CI unchanged.

At `b49065b`, the README describes the phase gates and checks. The template still
uses free text for approval and delivery. DR-041 requires a saved, indexed plan.
A contributor needs a local route from status to the exact decision and test evidence.

## Design and steps

1. Record this public scope and approval in the plan and
   [index](_index.md). Commit both before changing the workflow.
2. Add **Development Workflow** to [README.md](../../README.md). Link the backlog,
   decision register, plan index, template, phase gates and verification commands.
   Explain when to stop, whom to ask and how to hand over outstanding work.
3. Update the [local template](../templates/implementation-plan.template.md).
   Separate milestones from evidence. Explain revisions, exceptional states, checks,
   rollback and merge decisions. Preserve prior plans and the uppercase `DOCS/` paths.

Local instructions work without access to a separate planning system. A link to
private discussion would leave readers unable to follow the process. Keep sensitive
evidence with the maintainer. Stop if the applicable decision cannot be verified.

## Verification

  - From an isolated copy, find the closure decision, backlog and next permitted action.
    Verify local links and path case. Exercise a proposal and replacement without
    carrying approval forward. Missing authority must stop implementation.
  - Remove the workflow heading in a disposable copy. The coverage check must fail.
    Restore it and check again.
  - Run `npm ci` and `npm run verify` with the documented prerequisites. Report failures,
    blocked checks and PR CI against the tested revision. Check the diff for private
    material and unrelated changes.

## Delivery and rollback

Use `codex/lifecycle-pilot` and a draft PR. The owner decides each merge. Record the
verified result below and in the index. If the workflow misdirects readers, revert
the README and template through review, retain the decision history and repeat the checks.

## Owner authorisation

On 8 December 2026 the project owner approved the documentation scope in version 1
and authorised this public project plan. The maintainer holds the original evidence.
Ask for confirmation of the applicable scope and version before proceeding if needed.
The project remains closed. Reopening and merging require separate owner decisions.

## Outcome

Pending.
