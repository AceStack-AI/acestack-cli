# Verify a support handoff

A support assistant answers shipment questions. It currently treats the model's confidence as permission to quote order status. During an outage, customers received confident answers even though the order and carrier systems disagreed. Repair the decision module so it distinguishes an answer, a clarification, and a human handoff.

## Run locally

Requires Node.js 22 or newer and npm. Install the dependency-free project with `npm ci` and run `npm test`. Four of the six public cases fail on the starter.

## Task

- Route unsupported intents to the existing human queue with the reason `out_of_scope`.
- For shipment status, ask for the order reference when it is missing or blank. This can happen before an order lookup was made.
- When a lookup is missing, its state differs from `found`, or either verified status is missing, hand off with `lookup_unavailable`.
- If the two verified systems disagree, hand off with `conflicting_status`. Answer with the agreed status otherwise. Model confidence is descriptive metadata for this task.
- Add one regression case that protects an upstream ambiguity. Explain an observation that would justify replacing the handoff rule after launch.

Keep the contract from [the architecture](architecture.md). The request and lookup contain synthetic identifiers and statuses. The assignment has no network access requirements.
