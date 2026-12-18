import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FROM, TO, legacy } from './helpers.mjs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { connector } = await import(pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src/app/connector.mjs')));

test('an accepted correction supersedes the earlier review row',()=>{
    const model=connector([legacy('p',1,'review'),legacy('p',2)],['north']);
    const report=model.report('north',FROM,TO);
    assert.deepEqual(report.counts,{accepted:1,review:0,rejected:0});
    assert.deepEqual(report.taskList,[]);
});
