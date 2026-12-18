import assert from 'node:assert/strict';
import { test } from 'node:test';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { main } = await import(pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src/cli.mjs')));

test('the candidate regression in the priority slice holds the release', async () => {
    const report = await main('gate');
    assert.ok(report.aggregate.delta > 0);
    assert.equal(report.decision.state, 'hold');
    assert.ok(report.decision.blockers.some(entry=>entry.segment==='priority' && entry.reason==='quality_regression'));
});
