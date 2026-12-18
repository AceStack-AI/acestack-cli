import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startWorkbench } from './helpers.mjs';

test('aggregate success does not authorize rollout for a failing required segment', async context => {
    const request = await startWorkbench(context);
    const result = await request('/api/rollout');
    assert.equal(result.status, 200);
    const report = await result.json();
    assert.ok(report.aggregate.successRate >= .8);
    assert.equal(report.segments.accessibility.successRate, .5);
    assert.equal(report.decision.state, 'hold');
    assert.ok(report.decision.blockers.some(entry =>
        entry.segment === 'accessibility' && entry.reason === 'quality'));
});
