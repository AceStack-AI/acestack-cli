import assert from 'node:assert/strict';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const entry = process.env.ACESTACK_TRAINING_PROJECT
    ? pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src', 'resume.mjs')).href
    : new URL('../src/resume.mjs', import.meta.url).href;
const { chooseNext } = await import(entry);

const state = (overrides = {}) => ({ draftVersion:3, approval:{approvedVersion:3}, run:null, ...overrides });

test('schedules the currently approved draft', () => {
    assert.deepEqual(chooseNext(state()),{action:'schedule',draftVersion:3});
});

test('waits when a reviewer has not approved the new version', () => {
    assert.deepEqual(chooseNext(state({approval:{approvedVersion:2}})),{action:'wait',reason:'approval_outdated'});
});

test('returns an existing run for a retry on the same approved version', () => {
    const initial = state({run:{id:'run-4',draftVersion:3}});
    assert.deepEqual(chooseNext(initial),{action:'reuse',runId:'run-4'});
    assert.equal(initial.run.id,'run-4');
});

test('does not reuse an execution attached to a previous draft', () => {
    assert.deepEqual(chooseNext(state({run:{id:'run-4',draftVersion:2}})),{action:'schedule',draftVersion:3});
});

test('waits when an approval is missing regardless of prior runs', () => {
    assert.deepEqual(chooseNext(state({approval:null,run:{id:'ran-earlier',draftVersion:2}})),{action:'wait',reason:'approval_required'});
});
