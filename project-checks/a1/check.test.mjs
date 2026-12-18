import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drafts, publish } from './helpers.mjs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { runtime } = await import(pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src/app/runtime.mjs')));
const { makeApproval } = await import(pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src/domain/approval.mjs')));
const { createEffects } = await import(pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src/storage/effects.mjs')));
const { createCheckpoints } = await import(pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src/storage/checkpoints.mjs')));

test('recovery after a recorded publication reuses its receipt',async()=>{
    const first=runtime(drafts);
    const approval=makeApproval(publish,1,9);
    await assert.rejects(first.run(publish,{time:2,approval,afterEffect:()=>{throw new Error('stopped before checkpoint')}}),/stopped/);
    const before=first.effects.list(publish.session)[0].receipt;
    const recovered=runtime(drafts,{checkpoints:createCheckpoints(first.checkpoints.snapshot()),effects:createEffects(first.effects.snapshot())});
    const result=await recovered.run(publish,{time:3,approval});
    assert.equal(result.result.receipt,before);
    assert.equal(recovered.effects.list(publish.session).length,1);
});
