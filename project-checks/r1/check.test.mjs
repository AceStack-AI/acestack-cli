import assert from 'node:assert/strict';
import { test } from 'node:test';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const { createPolicyService } = await import(pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src/app/policy-service.mjs')));
import { policy, section } from './helpers.mjs';

test('answers from the latest revision when old and new both match', () => {
    const service = createPolicyService([
        policy('returns', 1, 'public', section('window', 'The return window is five days.')),
        policy('returns', 2, 'public', section('window', 'The return window is seven days.')),
    ]);
    const reply = service.answer('return window', 'public');
    assert.deepEqual(reply.citations.map(item => item.revision), [2]);
    assert.match(reply.answer, /seven days/);
});
