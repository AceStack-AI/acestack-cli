import assert from 'node:assert/strict';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const entry = process.env.ACESTACK_TRAINING_PROJECT
    ? pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src', 'dispatch.mjs')).href
    : new URL('../src/dispatch.mjs', import.meta.url).href;
const { dispatch } = await import(entry);

const create = (method, params = {}, id = 1) => ({ jsonrpc:'2.0', id, method, params });

test('initialization and discovery expose the read-only tool descriptor', () => {
    assert.deepEqual(dispatch(create('initialize')).result.capabilities, {tools:{}});
    const descriptor = dispatch(create('tools/list')).result.tools[0];
    assert.equal(descriptor.name,'get_release_notes');
    assert.deepEqual(descriptor.inputSchema.required,['releaseId']);
});

test('a successful call preserves request identity and returns structured evidence', () => {
    const result = dispatch(create('tools/call', {name:'get_release_notes',arguments:{releaseId:'spring-3'}}, 'r7'));
    assert.equal(result.id,'r7');
    assert.equal(result.result.content[0].type,'text');
    assert.equal(result.result.structuredContent.releaseId,'spring-3');
});

test('a well-formed unknown release returns a tool-level error', () => {
    assert.equal(dispatch(create('tools/call',{name:'get_release_notes',arguments:{releaseId:'missing'}})).result.isError,true);
});

test('rejects wrong argument type and unknown tool names with RPC errors', () => {
    assert.equal(dispatch(create('tools/call',{name:'get_release_notes',arguments:{releaseId:12}})).error.code,-32602);
    assert.equal(dispatch(create('tools/call',{name:'unknown',arguments:{releaseId:'summer-1'}})).error.code,-32602);
});

test('a notification produces no response', () => {
    assert.equal(dispatch({jsonrpc:'2.0',method:'notifications/initialized'}),null);
});
