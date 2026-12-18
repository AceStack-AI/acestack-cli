import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const cli = (...args) => JSON.parse(execFileSync(process.execPath, ['cli.mjs', ...args], { encoding: 'utf8' }));

test('public package can open every pinned baseline', () => {
    assert.match(cli('doctor').git, /^git version /);
    const tasks = cli('tasks');
    assert.equal(tasks.length, 10);
    const root = mkdtempSync(join(tmpdir(), 'acestack-cli-test-'));
    try {
        for (const task of tasks) {
            const directory = join(root, task.id);
            assert.equal(cli('interview', 'start', task.id, '--dir', directory).baseline, task.baselineSha);
            const state = cli('interview', 'status', '--dir', directory);
            assert.equal(state.changedFiles, 0);
            assert.equal(state.check, null);
        }
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});
