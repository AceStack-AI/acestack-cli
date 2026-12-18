import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const trustedCheck = fileURLToPath(new URL('./check.py', import.meta.url));
const run = `import runpy, sys, unittest
sys.path.insert(0,sys.argv[1])
namespace=runpy.run_path(sys.argv[2])
suite=unittest.TestSuite()
for target in namespace.values():
    if isinstance(target,type) and target is not unittest.TestCase and issubclass(target,unittest.TestCase):
        suite.addTests(unittest.defaultTestLoader.loadTestsFromTestCase(target))
result=unittest.TextTestRunner(verbosity=2).run(suite)
sys.exit(0 if result.testsRun and result.wasSuccessful() else 1)`;

test('verify the project regression in Python', () => {
    const result = spawnSync('python3', ['-B','-c',run,process.env.ACESTACK_TRAINING_PROJECT,trustedCheck],
        { encoding:'utf8', timeout:15_000, maxBuffer:64 * 1024 });
    if (result.error?.code === 'ENOENT') throw new Error('Install Python 3.11 or later for this exercise.');
    assert.equal(result.status, 0, result.error?.message ?? result.stderr);
});
