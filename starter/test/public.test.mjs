import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';

const project = process.env.ACESTACK_TRAINING_PROJECT;
const source = (file) => project ? pathToFileURL(resolve(project, 'src', file)).href : `../src/${file}`;
const { retrieve } = await import(source('retrieve.mjs'));
const { buildAnswer } = await import(source('answer.mjs'));

const row = (policyId, revision, status, rule) => ({ policyId, revision, status, rule });

test('cite the latest revision before ranking for overlapping terms', () => {
    const corpus = [
        row('kit', 1, 'retired', 'Microscope loans may be returned after seven days.'),
        row('kit', 2, 'active', 'Microscope loans are due by 09:00.'),
    ];
    assert.deepEqual(buildAnswer(corpus, 'Microscope loans seven days'), {
        answer: 'Microscope loans are due by 09:00.', citations: [{ policyId: 'kit', revision: 2 }],
    });
});

test('omit a policy whose latest revision is a retirement', () => {
    const corpus = [row('parking', 1, 'active', 'Parking permits are free.'), row('parking', 2, 'retired', '')];
    assert.deepEqual(buildAnswer(corpus, 'Parking permits'), { answer: null, citations: [] });
});

test('order score ties by policy ID and return each policy once', () => {
    const corpus = [
        row('z', 1, 'active', 'Projector reservation.'), row('a', 2, 'active', 'Projector return.'),
        row('a', 1, 'active', 'Projector checkout.'),
    ];
    assert.deepEqual(retrieve(corpus, 'projector', 3).map(({ policyId }) => policyId), ['a', 'z']);
});

test('keep the no-match response and zero-limit behavior', () => {
    const corpus = [row('kit', 1, 'active', 'Microscope loans are due by 09:00.')];
    assert.deepEqual(buildAnswer(corpus, 'projector'), { answer: null, citations: [] });
    assert.deepEqual(retrieve(corpus, 'microscope', 0), []);
});
