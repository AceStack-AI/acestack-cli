import assert from 'node:assert/strict';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const entry = process.env.ACESTACK_TRAINING_PROJECT
    ? pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src', 'summary.mjs')).href
    : new URL('../src/summary.mjs', import.meta.url).href;
const { calculateActivation } = await import(entry);

const period = { startMs: 100, endMs: 200 };
const workspaces = [{ id: 'a', createdAt: 90 }, { id: 'b', createdAt: 100 }];
const event = (id, occurredAt, type = 'feature_used') => ({ id, occurredAt, type });

test('uses the eligible population as the denominator', () => {
    assert.deepEqual(calculateActivation(workspaces, [event('a', 110)], period), { active: 1, eligible: 2, rate: 0.5 });
});

test('counts one qualifying workspace even when it emits repeated events', () => {
    assert.deepEqual(calculateActivation(workspaces, [event('a', 110), event('a', 130)], period), { active: 1, eligible: 2, rate: 0.5 });
});

test('ignores scheduled health checks and unknown IDs', () => {
    assert.deepEqual(calculateActivation(workspaces, [event('a', 110, 'heartbeat'), event('x', 120)], period), { active: 0, eligible: 2, rate: 0 });
});

test('includes an event at the start and excludes events at the end', () => {
    assert.deepEqual(calculateActivation(workspaces, [event('a', 100), event('b', 200)], period), { active: 1, eligible: 2, rate: 0.5 });
});

test('excludes workspaces created after the period and returns an explicit empty result', () => {
    assert.deepEqual(calculateActivation([{ id: 'c', createdAt: 210 }], [event('c', 220)], period), { active: 0, eligible: 0, rate: null });
});
