# AceStack AI Repository Interview

This package runs original, pinned repository exercises. It requires Node 22 or newer and Git. The verified environment is macOS with Node 22 and 24 and Git 2.52.0.

```sh
npm install --global https://github.com/AceStack-AI/acestack-cli/releases/download/v0.1.7/acestackai-repository-interview-0.1.7.tgz
acestack doctor
```

| Exercise | Focus | Pinned Git commit |
| --- | --- | --- |
| Retrieve the current policy | AI Product Engineer and retrieval | `93cc860e31d23a5321367119408ba2ae456ea07b` |
| Guard a cohort rollout | AI Evaluation Engineer and regression observability | `67cfaaf6be91aeae150258f20fbc0eb42a94e1b0` |
| Recover notification delivery | AI-native Software Engineer and queue recovery | `134b485bbe764ef7d80645090d53a2b2c0e364ed` |
| Verify a support handoff | AI Product Engineer and customer support routing | `0510602b2c5e3d613ff7985636eb15c94ae0319d` |
| Amend an order before cutoff | AI-native Software Engineer and order consistency | `9e6a03e363be97abf96eed5f74b46202b81e151e` |
| Measure active workspaces | AI Product Engineer and cohort and event denominator correctness | `064d326a79eea0b7c1634fe9f1d358e141b9c8b9` |
| Reconcile synthetic settlement events | AI-native Software Engineer and ordered reconciliation of synthetic provider events | `e3d5fa47938ea27305ad5241251a5e630d1cbcdb` |
| Publish only the reviewed content revision | AI Product Engineer and approval bound to the generated content revision | `de0c14338e55c2e9614709f77c4c0e522ea523f8` |
| Preserve MCP tool result semantics | Agent Engineer and typed MCP tool lookup and recovery | `7d6928aea777c82877cb15cfeb7a12560b8ca965` |
| Resume the approved agent draft | Agent Engineer and approval-aware agent resumption and retries | `0d869eab3fabdda52de6065a3c9e37b0ccb9e3d5` |

## Install locally

From the AceStack AI checkout root:

```bash
pilot_dir=$(mktemp -d)
package_file=$(npm pack ./scripts/repository-interview --pack-destination "$pilot_dir" --silent)
npm install --prefix "$pilot_dir/install" "$pilot_dir/$package_file"
export PATH="$pilot_dir/install/node_modules/.bin:$PATH"
acestack doctor
acestack tasks
```

## Run the interview

```bash
acestack interview start retrieve-current-policy/v1 --dir ./retrieval-practice --from-github
acestack interview status --dir ./retrieval-practice
acestack interview diff --dir ./retrieval-practice
acestack interview check --dir ./retrieval-practice --allow-local-code
```

The command fetches the public GitHub tag, verifies its commit against the exercise version, and opens that commit. Omit `--from-github` for the bundled offline starter. The initial checkout reproduces three failing public cases. Read `retrieval-practice/README.md`, edit the project in your IDE, and add a regression check. Stage new files in `src` or `test` so they are included in evidence. Run `npm test` in the training repository for your own checks. The CLI's `check` command runs the four supplied cases against the candidate implementation. It uses your OS account and requires `--allow-local-code` after you inspect the changes.

For the evaluation exercise, start a separate checkout with `acestack interview start guard-cohort-rollout --dir ./evaluation-practice`. Its README explains the release contract and its public checks. Use the usual status, diff, check and submit commands with that directory.

For the queue exercise, run `acestack interview start retry-notifications-once --dir ./notification-practice`. Its tests cover repeat deliveries, temporary failures and recovery across batches.

For the customer support exercise, run `acestack interview start verify-support-handoff --dir ./support-practice`. Its tests cover direct answers, clarifications and human handoffs.

For order management, run `acestack interview start amend-order-before-cutoff --dir ./orders-practice`. Its tests cover stale updates, unavailable choices and the exact cutoff boundary.

All ten starters include their licenses and lockfiles. Run `npm ci` in a fresh checkout on Node 22 or later. Retrieval includes the setup files beside the historical pinned commit.

```bash
acestack interview check --dir ./retrieval-practice --allow-local-code
acestack interview submit --dir ./retrieval-practice
acestack interview report --dir ./retrieval-practice > report.json
```

Open the report at `/learn/tracks/ai-engineering#repository-interview` in the preview build. The companion reads the file in the browser and shows the pinned baseline, changed-file count, checks and submission receipt. Use the 40-minute worksheet and defend one decision using the public rubric.

To sync any listed scenario, sign in to AceStack AI and select the scenario you initialized. Choose **Start account session**, then **Pair your checkout**. Run the command from the page and paste the code at the terminal prompt. The pairing code is valid for one use within five minutes. The CLI retains its session credential for up to four hours in a private state file outside the training repository.

```bash
acestack interview sync --dir ./retrieval-practice
```

Refresh the synced report in the workspace. The session appears under **Progress → Sessions**. The report records the pinned revision, fingerprint, check summary and submission state. The checks are candidate-reported evidence. When the workspace offers **Start technical defense**, open it to speak or write an answer about the submitted report. Progress opens the defense and its review when an evaluator is available. Project Deep Dive uses the existing account access rules.

Run `interview status` again to resume after closing the terminal. Changing the candidate diff invalidates the displayed result for the previous diff. Repeating `submit` on the same verified diff returns its existing receipt. The report and sync store bounded metadata and a patch digest. Tests, notes and agent transcripts stay on your device.

When the workspace offers independent checks, preview the changed source files that the checker can receive.

```bash
acestack interview verify --dir ./your-project
acestack interview verify --dir ./your-project --allow-source-upload
```

The first command shows file names and a fingerprint. Review the diff before running the second command. It sends the changed editable source files, up to 96 KiB, and saves the isolated runner's result as a separate attempt in Progress. The attempt retains the submitted source used to reproduce the result. The workspace keeps the local report available while an independent check is pending or unavailable.

Use **Disconnect checkout** in the signed-in workspace or run `acestack interview disconnect --dir ./retrieval-practice`. This revokes the checkout credential and any outstanding pairing code. The terminal command also clears the local credential. The saved report and defense attempts remain available. Pair the checkout again to sync new work.

## Evidence and technical defense

| Evidence | Meaning |
| --- | --- |
| Local execution | The checkout reports a patch fingerprint, changed-file count and public check summary for the pinned exercise. Sync saves that receipt. |
| Candidate explanation | The spoken or written defense explains the change, the check input and its expected observation. Criterion feedback cites the submitted explanation. |
| Independent execution | When offered, an isolated runner tests the submitted source from the paired checkout and records its own result in Progress. |
| Missing evidence | A missing local check is shown as pending. A criterion with no supporting explanation receives no credit. |

The written defense accepts one optional candidate-selected diff hunk. Preview a hunk with `acestack interview excerpt --dir ./retrieval-practice --file src/retrieve.mjs --hunk 1`. Choose a changed file in `src` or `test` and a hunk number from the local diff. The command prints one bounded text excerpt locally. Review it for private information, then paste it into **Add a diff excerpt** and submit the written defense. It travels and is retained with that answer. The evaluator can use the hunk to interpret the explanation, while rubric quotations come from the explanation itself.

## Local execution and MCP transport

`interview check --allow-local-code` runs candidate code as the current OS user. The path checks, timeout, and output bounds protect the workflow. The process still has the OS user's permissions. Treat AI-generated changes like any other code before running them.

MCP tools use local stdio. The separate account connection uses HTTPS on AceStack AI and accepts loopback URLs for development. Independent execution starts only when you confirm the source upload.

## Connect via MCP

Launch stdio with an explicit path to the training checkout. Configure a client using the absolute paths to the installed `acestack` executable and the checkout:

```toml
[mcp_servers.acestack_training]
command = "/absolute/path/to/acestack"
args = ["mcp", "--dir", "/absolute/path/to/retrieval-practice"]
```

```json
{
  "mcpServers": {
    "acestack_training": {
      "command": "/absolute/path/to/acestack",
      "args": ["mcp", "--dir", "/absolute/path/to/retrieval-practice"]
    }
  }
}
```

The first form is for Codex, the second is the stdio configuration shape for Claude Code and compatible MCP hosts. A generic coding assistant can use the repository README while you run the CLI commands. Seven read-only tools cover discovery, the pinned version, requirements, status, the bounded text diff, defense prompts based on local check state, and the report. The task candidate chooses when to run tests, submit or sync. Sync connects to the AceStack AI HTTPS site or a loopback preview and shares a diff fingerprint instead of source.

Codex 0.146.0 used isolated stdio configuration to repeat the cohort rollout scenario on the integrated preview. It checked the pin, edited the checkout, passed four public checks, synchronized the receipt and retrieved the defense prompt. An earlier native receipt also has a linked browser defense and local model score in Progress. The generic MCP integration verified initialization, tool discovery, reads and invalid-input rejection. Claude Code and Cursor still await native verification.

Use [the native MCP setup guide](MCP.md) to connect Codex, Claude Code or Cursor to the current checkout.

## Multi-module projects

- [AI Product Workbench](https://github.com/AceStack-AI/ai-product-workbench) — recover assistant confirmations or block a rollout when one cohort fails.
- [RAG Support Service](https://github.com/AceStack-AI/rag-support-service) — bind answers to active versioned evidence or repair an incremental index.

Use `acestack tasks` for the exact IDs, versions and public pins. The CLI fetches the project from GitHub for the initial checkout. The project and supplied checks run locally after checkout. Sync records the local check result in the linked account session.

### More project families

- [Evaluation Release Pipeline](https://github.com/AceStack-AI/eval-release-pipeline)
- [Inference Gateway](https://github.com/AceStack-AI/inference-gateway)
- [Customer Delivery Connector](https://github.com/AceStack-AI/customer-delivery-connector)
- [Agent Workflow Runtime](https://github.com/AceStack-AI/agent-workflow-runtime)
- [Service Notice Board](https://github.com/AceStack-AI/ai-native-app-codebase)
- [ML Training and Serving Lab](https://github.com/AceStack-AI/ml-training-serving-lab)

For the ML exercises, install Python 3.11 or later and run `python3 --version`. The ML repository includes its notebook and deterministic inference fixtures.
