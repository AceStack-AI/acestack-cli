# Architecture

An offline evaluator emits independent verdicts for the baseline and a candidate assistant. A case ID identifies the same evaluation example across runs. Each row records its cohort and a boolean pass verdict.

`src/report.mjs` forwards both runs and the release policy to `src/release-gate.mjs`. The release gate owns pairing, evidence counts and decisions, and the caller owns how the result is displayed. The starter gate compares a global average and can return a release decision after a required cohort regresses or has no comparable evidence.

Each required cohort is a separate decision boundary. A pair is a case that occurs once in each run and belongs to the same cohort in both. No code here calls a model, stores personal data, or sends a notification.
