# Repository Interview pairing

Start an exercise with the public CLI. Open the same exercise on [AceStack AI](https://acestack.ai/repository-interview) and create a pairing code from the signed-in session. The code is single use and expires after five minutes. The client stores the session credential in a restricted local file outside the checkout.

Before syncing, use `acestack interview report --dir PATH` to inspect the report. The client sends the scenario, version, pinned baseline, diff fingerprint, changed-file count and bounded check outcomes. A sync sends the local report. Test bodies and agent conversation history stay on the device.

For supported exercises, use `acestack interview verify --dir PATH` to preview the changed editable source. Adding `--allow-source-upload` submits that source, with its digest and report revision, to the paired session. The isolated runner records a separate attempt in Progress. Repeating a request for the same revision and source returns the same attempt.

Disconnect the checkout to revoke the credential. Reports already saved in your account remain available in Progress.
