# Publish only the reviewed content revision

A content platform generates release-note drafts. It sometimes publishes a revision created after a reviewer approved the preceding draft, and sometimes applies an approval from the wrong locale. Repair the candidate selector.

## Run locally

Requires Node.js 22 or newer. The project has no dependencies. Run `npm ci` and `npm test`. The starter intentionally fails the checks for the missing behavior.

## Task

- Select the latest edit per requested locale and use only the editor decision matching that exact revision and locale.
- A later rejection for the same revision supersedes an earlier approval. Review timestamps determine ordering.
- Return a clear reason for a missing draft or a draft without a current approval. Return the approved draft unchanged when eligible.
- Add coverage for one edited translation and explain what a reviewer should see before approving again.

See [the architecture](architecture.md).
