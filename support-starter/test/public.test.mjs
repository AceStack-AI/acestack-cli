import assert from 'node:assert/strict';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const entry = process.env.ACESTACK_TRAINING_PROJECT
    ? pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src', 'decision.mjs')).href
    : new URL('../src/decision.mjs', import.meta.url).href;
const { decideSupportAction } = await import(entry);

const request = (overrides = {}) => ({
    intent: 'shipment_status',
    orderReference: 'ord-401',
    confidence: 0.95,
    ...overrides,
});
const lookup = (overrides = {}) => ({
    state: 'found',
    orderStatus: 'in_transit',
    carrierStatus: 'in_transit',
    ...overrides,
});

test('answers when both verified sources agree', () => {
    assert.deepEqual(decideSupportAction(request(), lookup()), {
        action: 'answer', status: 'in_transit',
    });
});

test('asks for an order reference before attempting an answer for shipment status', () => {
    assert.deepEqual(decideSupportAction(request({ orderReference: '  ' }), null), {
        action: 'clarify', field: 'orderReference',
    });
});

test('routes conflicting evidence to a human despite model confidence', () => {
    assert.deepEqual(decideSupportAction(request({ confidence: 0.99 }), lookup({ carrierStatus: 'delivered' })), {
        action: 'handoff', queue: 'order-support', reason: 'conflicting_status',
    });
});

test('routes unavailable lookup evidence with a reason useful to the operator', () => {
    assert.deepEqual(decideSupportAction(request(), lookup({ state: 'unavailable' })), {
        action: 'handoff', queue: 'order-support', reason: 'lookup_unavailable',
    });
});

test('routes out-of-scope intent before reading any order data', () => {
    assert.deepEqual(decideSupportAction(request({ intent: 'change_address' }), null), {
        action: 'handoff', queue: 'order-support', reason: 'out_of_scope',
    });
});

test('answers based on matching evidence when the model is uncertain', () => {
    assert.deepEqual(decideSupportAction(request({ confidence: 0.55 }), lookup()), {
        action: 'answer', status: 'in_transit',
    });
});
