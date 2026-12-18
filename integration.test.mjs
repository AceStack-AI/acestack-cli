import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const cli = (...args) => JSON.parse(execFileSync(process.execPath, ['cli.mjs', ...args], { encoding: 'utf8' }));

test('public package can open every pinned baseline', () => {
    assert.match(cli('doctor').git, /^git version /);
    const tasks = cli('tasks');
    assert.equal(tasks.filter(task => !task.publicStarter).length, 10);
    assert.equal(tasks.filter(task => task.publicStarter).length, 16);
    const root = mkdtempSync(join(tmpdir(), 'acestack-cli-test-'));
    try {
        for (const task of tasks) {
            const directory = join(root, task.id);
            assert.equal(cli('interview', 'start', task.id + '/v' + task.version, '--dir', directory).baseline, task.baselineSha);
            const state = cli('interview', 'status', '--dir', directory);
            assert.equal(state.changedFiles, 0);
            assert.equal(state.check, null);
            if (task.publicStarter) {
                const check = spawnSync(process.execPath, ['cli.mjs', 'interview', 'check', '--dir', directory, '--allow-local-code'],
                    { encoding: 'utf8' });
                assert.equal(check.status, 1, check.stderr);
                const result = JSON.parse(check.stdout);
                assert.equal(result.passed, false);
                assert.equal(result.cases, 1);
            }
        }
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});
