# Retrieve the current policy

The Acorn Workshop assistant answers policy questions from a local corpus. A retired policy and its replacement can both match the same question. Customer support reported that the assistant sometimes cites the retired rule.

Start with `npm test`. Inspect `src/retrieve.mjs` and `src/answer.mjs` before editing. Keep `buildAnswer` and `retrieve` signatures unchanged.

1. Select the highest numbered revision of each policy before filtering on status and matching the query. If that revision is retired, remove that policy from consideration.
2. Keep at most one result per policy. Preserve token matching and rank by total term hits. Break score ties by ascending policy ID.
3. Return at most `limit` results. A limit of zero yields no results. Keep the existing no-result response and citation shape.
4. Add one regression check covering an edge case the supplied tests miss. Be ready to show the failing behavior and explain why your check catches it.

Rehearse a 40-minute round. Spend five minutes tracing the bug, 25 minutes changing and checking code, and ten minutes on defense. AI assistance is optional. If you use an agent, inspect the diff and independently run the checks.
