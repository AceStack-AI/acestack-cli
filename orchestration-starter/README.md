# Resume the approved agent draft

An agent drafts an onboarding checklist and pauses for review. If the checklist changes after approval, the current workflow can still schedule the older reviewed operation. A retry can also generate a second request for the same reviewed draft. Repair the resume decision.

## Run locally

Requires Node.js 22 or newer. The project has no dependencies. Run `npm ci` and `npm test`. The starter intentionally fails the checks for the missing behavior.

## Task

- Schedule only when the snapshot has an approval matching the current draft version.
- Once a run ID is attached to the approved draft, return the existing run on retries.
- Treat missing approval and approval of an older draft as different reasons to wait.
- Return a proposed transition without mutating input. Explain where a caller must make the transition atomic.

See [the architecture](architecture.md).
