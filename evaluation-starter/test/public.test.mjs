import assert from 'node:assert/strict';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';

const entry = process.env.ACESTACK_TRAINING_PROJECT
    ? pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src', 'report.mjs')).href
    : new URL('../src/report.mjs', import.meta.url).href;
const { buildReleaseReport } = await import(entry);

const row = (id, cohort, passed) => ({ id, cohort, passed });

test('holds a regressing required cohort when another cohort improves', () => {
    const baseline = [
        row('1', 'assisted', true), row('2', 'assisted', true),
        row('3', 'self-service', false), row('4', 'self-service', false),
    ];
    const candidate = [
        row('1', 'assisted', false), row('2', 'assisted', true),
        row('3', 'self-service', true), row('4', 'self-service', true),
    ];
    const policy = { minimumPairs: 2, maxRegressionRate: 0.25, requiredCohorts: ['self-service', 'assisted'] };
    assert.deepEqual(buildReleaseReport({ baseline, candidate, policy }), {
        decision: 'hold',
        cohorts: [
            { cohort: 'assisted', pairs: 2, regressions: 1, status: 'regressed' },
            { cohort: 'self-service', pairs: 2, regressions: 0, status: 'ready' },
        ],
    });
});

test('reports cohorts with no evidence and ignores unrequired cohorts', () => {
    const baseline = [row('metro', 'central', true), row('extra', 'optional', true)];
    const candidate = [row('metro', 'central', true), row('extra', 'optional', false)];
    const policy = { minimumPairs: 1, maxRegressionRate: 0, requiredCohorts: ['new-region', 'central'] };
    assert.deepEqual(buildReleaseReport({ baseline, candidate, policy }), {
        decision: 'hold',
        cohorts: [
            { cohort: 'central', pairs: 1, regressions: 0, status: 'ready' },
            { cohort: 'new-region', pairs: 0, regressions: 0, status: 'insufficient' },
        ],
    });
});

test('uses stable cases in the same cohort as the denominator', () => {
    const baseline = [row('stable', 'one', true), row('moved', 'one', true), row('old', 'one', true)];
    const candidate = [row('stable', 'one', true), row('moved', 'two', false), row('new', 'one', false)];
    const policy = { minimumPairs: 2, maxRegressionRate: 0.5, requiredCohorts: ['one'] };
    assert.deepEqual(buildReleaseReport({ baseline, candidate, policy }), {
        decision: 'hold',
        cohorts: [{ cohort: 'one', pairs: 1, regressions: 0, status: 'insufficient' }],
    });
});

test('permits a regression rate exactly at the stated maximum', () => {
    const baseline = [
        row('1', 'one', true), row('2', 'one', true), row('3', 'one', false), row('4', 'one', true),
    ];
    const candidate = [
        row('1', 'one', false), row('2', 'one', true), row('3', 'one', true), row('4', 'one', true),
    ];
    const policy = { minimumPairs: 4, maxRegressionRate: 0.25, requiredCohorts: ['one'] };
    assert.deepEqual(buildReleaseReport({ baseline, candidate, policy }), {
        decision: 'release',
        cohorts: [{ cohort: 'one', pairs: 4, regressions: 1, status: 'ready' }],
    });
});
