import assert from 'node:assert/strict';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const entry = process.env.ACESTACK_TRAINING_PROJECT
    ? pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src', 'publish.mjs')).href
    : new URL('../src/publish.mjs', import.meta.url).href;
const { choosePublishable } = await import(entry);

const draft = (locale, revision) => ({ locale, revision, text: 'Release notes' });
const review = (locale, revision, decision = 'approved', reviewedAt = 10) => ({ locale, revision, decision, reviewedAt });

test('selects a draft with a valid current approval', () => {
    assert.deepEqual(choosePublishable([draft('EN', 3)], [review('en', 3)], 'en'), { ready:true, draft:draft('EN', 3) });
});

test('requires a new decision after an edit', () => {
    assert.deepEqual(choosePublishable([draft('en', 2), draft('en', 3)], [review('en', 2)], 'en'), { ready:false, reason:'review_required' });
});

test('uses approval only for the matching locale', () => {
    assert.deepEqual(choosePublishable([draft('en', 2), draft('es', 2)], [review('en', 2)], 'es'), { ready:false, reason:'review_required' });
});

test('a rejection at a later time withdraws approval even when history is out of order', () => {
    assert.deepEqual(choosePublishable([draft('en', 3)], [review('en', 3, 'rejected', 20), review('en', 3)], 'en'), { ready:false, reason:'review_required' });
});

test('distinguishes missing content from missing review', () => {
    assert.deepEqual(choosePublishable([draft('en', 1)], [review('en', 1)], 'es'), { ready:false, reason:'draft_missing' });
});
