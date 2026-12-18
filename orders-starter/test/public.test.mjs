import assert from 'node:assert/strict';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const entry = process.env.ACESTACK_TRAINING_PROJECT
    ? pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src', 'amendment.mjs')).href
    : new URL('../src/amendment.mjs', import.meta.url).href;
const { amendDeliveryWindow } = await import(entry);

const cutoffMs = Date.parse('2026-12-14T09:00:00Z');
const order = (overrides = {}) => ({
    id: 'order-016', status: 'open', version: 4, cutoffMs, deliveryWindow: 'morning',
    allowedWindows: ['morning', 'evening'], ...overrides,
});
const change = (overrides = {}) => ({ expectedVersion: 4, deliveryWindow: 'evening', ...overrides });

test('changes an open current order one millisecond before cutoff', () => {
    const original = order();
    const result = amendDeliveryWindow(original, change(), cutoffMs - 1);
    assert.deepEqual(result, { accepted: true, order: { ...original, version: 5, deliveryWindow: 'evening' } });
    assert.equal(original.deliveryWindow, 'morning');
    assert.equal(original.version, 4);
});

test('declines at the exact cutoff', () => {
    assert.deepEqual(amendDeliveryWindow(order(), change(), cutoffMs), { accepted: false, reason: 'cutoff_reached' });
});

test('declines after the cutoff', () => {
    assert.deepEqual(amendDeliveryWindow(order(), change(), cutoffMs + 1), { accepted: false, reason: 'cutoff_reached' });
});

test('asks a stale request to refresh before overwriting a more recent choice', () => {
    assert.deepEqual(amendDeliveryWindow(order({ version: 5 }), change(), cutoffMs - 1), { accepted: false, reason: 'version_conflict' });
});

test('declines a delivery window that is not offered for this order', () => {
    assert.deepEqual(amendDeliveryWindow(order(), change({ deliveryWindow: 'overnight' }), cutoffMs - 1),
        { accepted: false, reason: 'window_unavailable' });
});

test('gives the closed status precedence when a closed order is also stale', () => {
    assert.deepEqual(amendDeliveryWindow(order({ status: 'packed', version: 5 }), change(), cutoffMs),
        { accepted: false, reason: 'order_closed' });
});
