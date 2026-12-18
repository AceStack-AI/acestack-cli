import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startForRequest } from './helpers.mjs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { selectChecks } = await import(pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src/ci/map.mjs')));

test('the affected integration check catches and rejects a stale acknowledgement',async context=>{
    const checks=selectChecks(['src/app/notices.mjs']);
    assert.ok(checks.includes('test/ack-revision.test.mjs'));
    const request=await startForRequest(context);
    assert.equal((await request('/notices/restock/ack',2)).status,409);
});
