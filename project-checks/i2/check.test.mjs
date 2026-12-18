import assert from 'node:assert/strict';
import { test } from 'node:test';
import { config, event, request } from './helpers.mjs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { simulate } = await import(pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src/app/simulate.mjs')));

test('a full wait queue responds with backpressure',()=>{
    const result=simulate(request([event('a',0,20,[6]),event('b',1,20),event('c',1,20),event('d',1,20)]),config);
    const rejected=result.events.find(row=>row.id==='d'&&row.kind==='rejected');
    assert.equal(rejected?.reason,'capacity');
    assert.equal(result.events.filter(row=>row.kind==='succeeded').length,3);
});
