import assert from 'node:assert/strict';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const entry = process.env.ACESTACK_TRAINING_PROJECT
    ? pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src', 'reconcile.mjs')).href
    : new URL('../src/reconcile.mjs', import.meta.url).href;
const { reconcile } = await import(entry);

const start = () => ({ settlementId: 'payment-training', revision: 0, status: 'review_pending', applied: [] });
const event = (id, sequence, type, settlementId = 'payment-training') => ({ id, sequence, type, settlementId });

test('applies a new event without mutating the original state', () => {
    const state = start();
    assert.deepEqual(reconcile(state, [event('a', 1, 'settled')]), { ...state, status: 'settled', revision: 1, applied: ['a'] });
    assert.deepEqual(state, start());
});

test('preserves the latest outcome when an older event arrives later', () => {
    assert.deepEqual(reconcile(start(), [event('a', 2, 'settled'), event('b', 1, 'failed')]),
        { ...start(), status: 'settled', revision: 2, applied: ['a'] });
});

test('does not replace a known event ID with changed contents', () => {
    const state = { ...start(), status: 'settled', revision: 3, applied: ['accepted'] };
    assert.deepEqual(reconcile(state, [event('accepted', 4, 'failed')]), state);
});

test('ignores an unsupported type and a different settlement', () => {
    assert.deepEqual(reconcile(start(), [event('a', 1, 'draft'), event('b', 2, 'settled', 'other')]), start());
});

test('an equal sequence cannot replace the accepted result', () => {
    assert.deepEqual(reconcile(start(), [event('a', 2, 'settled'), event('b', 2, 'failed')]),
        { ...start(), status: 'settled', revision: 2, applied: ['a'] });
});
