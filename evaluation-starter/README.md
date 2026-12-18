# Guard a cohort rollout

You own the release gate for a support assistant. A candidate build can improve the overall benchmark while regressing a required cohort. Repair the gate so an operator can see exactly why a cohort prevents release.

Allow 45 minutes. AI assistance is optional. Review any generated changes, run the checks and tell the interviewer what you verified.

## Setup

Use Node 22 or newer and Git. Run `npm ci` and `npm test`. The package has no external dependencies. It uses Node's built-in test runner. `config.example.json` illustrates the policy fields. The test suite supplies its own configurations.

Read [the architecture](architecture.md), then edit `src/release-gate.mjs`. You may add a regression test. The scenario uses original synthetic evaluation cases.

## Behavior

- Inputs are arrays of rows with `id`, `cohort` and boolean `passed`. Each ID occurs at most once per run.
- Count a case only when the same ID occurs in both runs with the same cohort. Ignore unrelated and moved cases.
- A regression is a paired case that passed in the baseline and failed in the candidate. Improvements never offset regressions.
- Return a row for every required cohort, sorted by cohort ID. Each row has `cohort`, `pairs`, `regressions` and `status`. Use `insufficient` below `minimumPairs`, `regressed` above `maxRegressionRate` and `ready` otherwise. The maximum is inclusive.
- Return `{ decision, cohorts }`. The decision is `release` only when every required cohort is ready. All supplied policies have at least one required cohort, a positive minimum count and a maximum rate between zero and one.

Run the visible checks, point to the test that would have prevented the original error and explain one limitation of a small offline sample. The work is available under the included MIT license.
