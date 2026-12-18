# Preserve MCP tool result semantics

A stdio tool server exposes a read-only release-notes lookup. Its current dispatcher reports success for missing data and returns a confusing response for a request that does not match the declared tool. Repair the dispatcher.

## Run locally

Requires Node.js 22 or newer. The project has no dependencies. Run `npm ci` and `npm test`. The starter intentionally fails the checks for the missing behavior.

## Task

- Return the existing valid tool descriptor for tools/list.
- Use the declared releaseId string to look up a fixture. Return text and structured release details on success.
- Return a tool result with isError for a well-formed lookup with no matching release. Return a JSON-RPC parameter error for invalid arguments and an unknown-tool error for unlisted tools.
- Keep request IDs and distinguish a notification from a request. Add an error-handling test.

See [the architecture](architecture.md).
