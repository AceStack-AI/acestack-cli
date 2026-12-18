import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FROM, TO, legacy } from './helpers.mjs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { connector } = await import(pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src/app/connector.mjs')));

test('a v2 flat tracking reference works while the tracking object rolls out',()=>{
    const event=legacy('a',1,'review',{schema:2,
        data:{id:'a',branchCode:'Spruce',tracking:null,trackingRef:'parcel-a',scheduledAt:'2026-05-06T09:00:00Z'}});
    const model=connector([event],['north']);
    const report=model.report('north',FROM,TO);
    assert.equal(report.counts.review,1);
    assert.equal(report.taskList[0].parcel,'parcel-a');
});
