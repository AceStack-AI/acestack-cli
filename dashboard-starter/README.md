# Measure active workspaces

A SaaS dashboard treats every event as a workspace activation. Health checks and repeated feature events inflate the reported activation rate. Repair the aggregation so the dashboard measures eligible distinct workspaces over a specific observation window.

## Run locally

Requires Node.js 22 or newer. The project has no dependencies. Run `npm ci` and `npm test`. The starter intentionally fails the checks for the missing behavior.

## Task

- Include each eligible workspace once and exclude workspaces created at or after the end of the window.
- Count a workspace as active if it has a feature_used event within the half-open interval from startMs inclusive to endMs exclusive.
- Ignore events from unknown workspaces. Return the numerator, denominator and ratio. Return null for the ratio when the denominator is zero.
- Keep the existing result shape and explain how late-arriving events affect a recomputed period.

See [the architecture](architecture.md).
