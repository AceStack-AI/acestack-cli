# Reconcile synthetic settlement events

An offline reconciliation service consumes fixture notifications about simulated settlements. Delivery order is unreliable and some notifications are duplicates. A late failure sometimes overwrites a newer successful settlement. Repair the pure event reducer.

## Run locally

Requires Node.js 22 or newer. The project has no dependencies. Run `npm ci` and `npm test`. The starter intentionally fails the checks for the missing behavior.

## Task

- Reconcile only the known settlement ID and supported event types. A delivery for another settlement does not update the result.
- Advance only to a strictly greater sequence number. Keep the original state object unchanged.
- Repeated event IDs retain their first accepted meaning. The output records unique applied IDs in application order.
- Preserve the reducer signature and explain how an application would persist the checkpoint between deliveries.

See [the architecture](architecture.md).
