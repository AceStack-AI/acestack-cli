# Amend an order before cutoff

The order management service lets customers change the delivery window before work begins. Two customers reported conflicting final states after submitting edits from stale tabs. A third edit was accepted exactly when the order stopped accepting edits. Repair the amendment decision and show the boundary cases.

## Run locally

Use Node.js 22 or newer. The project has no third-party dependencies. Run `npm ci` and `npm test`. Four public checks fail on the starter.

## Task

- Decide from a server-side timestamp in milliseconds and the checked order snapshot.
- Give denials this precedence: closed order, cutoff reached, version conflict, unavailable window.
- Reaching the cutoff instant is too late. Check the requested version against the order generation read by the service.
- On success, return a new order snapshot with the chosen window and the version incremented by one. Preserve the other fields.
- Add one regression test for a combined condition. Explain how the caller should handle a version that changes after this function returns.

The types and ownership boundaries are described in [the architecture](architecture.md). All fixtures are synthetic.
