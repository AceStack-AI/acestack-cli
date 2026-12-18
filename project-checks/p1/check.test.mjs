import assert from 'node:assert/strict';
import { test } from 'node:test';
import { requestDraft, startWorkbench } from './helpers.mjs';

test('a retry of the same confirmed handoff returns the original receipt', async context => {
    const request = await startWorkbench(context);
    const draft = await requestDraft(request);
    const approve = { ...draft, approved: true };
    const first = await request('/api/confirm', 'POST', approve);
    assert.equal(first.status, 201);
    const receipt = (await first.json()).receipt;
    const retry = await request('/api/confirm', 'POST', approve);
    assert.equal(retry.status, 200);
    assert.deepEqual(await retry.json(), {
        operationId: draft.operationId, receipt, state: 'confirmed',
    });
});
