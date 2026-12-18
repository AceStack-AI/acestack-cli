import assert from 'node:assert/strict';
import { test } from 'node:test';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const { createPolicyService } = await import(pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src/app/policy-service.mjs')));
import { policy, section } from './helpers.mjs';

test('a delivery retry does not duplicate index sections and a deletion removes them', () => {
    const item = policy('returns', 1, 'public', section('window', 'Returns are available for seven days.'));
    const service = createPolicyService([item]);
    service.applyEvent(item);
    assert.equal(service.report().indexedSections, 1);
    service.applyEvent({ kind:'delete', id:'returns', revision:2 });
    assert.equal(service.report().indexedSections, 0);
    assert.equal(service.answer('returns','public').state,'no_evidence');
});
