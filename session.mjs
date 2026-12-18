import { spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { constants, cpSync, mkdtempSync, mkdirSync, openSync, readFileSync, readSync, closeSync, fstatSync, lstatSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { devNull } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { getPublicStarter, getScenarioDefinition } from './scenario.mjs';

const sessionFile = '.acestack-session.json';
const timestamp = '2026-12-12T12:00:00Z';
const maxDiffBytes = 48 * 1024;
const maxExcerptBytes = 4096;
const maxExcerptLines = 30;
const diffOptions = ['--no-ext-diff', '--no-textconv', '--no-renames', '--no-color'];
const defaultExerciseRoots = ['src', 'test'];

const gitEnvironment = {
    PATH: process.env.PATH,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: devNull,
    GIT_AUTHOR_NAME: 'AceStack AI',
    GIT_AUTHOR_EMAIL: 'training@acestack.ai',
    GIT_COMMITTER_NAME: 'AceStack AI',
    GIT_COMMITTER_EMAIL: 'training@acestack.ai',
    GIT_AUTHOR_DATE: timestamp,
    GIT_COMMITTER_DATE: timestamp,
    GIT_TERMINAL_PROMPT: '0',
};

function git(root, args, timeout = 5000) {
    const result = spawnSync('git', ['-c', 'core.hooksPath=' + devNull, '-c', 'core.fsmonitor=false',
        '-c', 'core.autocrlf=false', '-c', 'commit.gpgSign=false', ...args], {
        cwd: root, env: gitEnvironment, encoding: 'utf8', timeout, maxBuffer: 2 * 1024 * 1024,
    });
    if (result.error || result.status !== 0) throw new Error(`Git ${args[0]} failed. Check that Git is installed and the training checkout is intact.`);
    return result.stdout;
}

function writeSession(root, session) {
    const temporary = mkdtempSync(join(root, '.acestack-write-'));
    try {
        const temporaryFile = join(temporary, sessionFile);
        writeFileSync(temporaryFile, JSON.stringify(session, null, 2) + '\n', { mode: 0o600 });
        renameSync(temporaryFile, join(root, sessionFile));
    } finally {
        rmSync(temporary, { recursive: true, force: true });
    }
}

function readSession(directory) {
    const scopedRoot = resolve(directory);
    if (lstatSync(scopedRoot).isSymbolicLink()) throw new Error('Open the training checkout by its actual directory path.');
    const root = realpathSync(scopedRoot);
    const file = openSync(join(root, sessionFile), constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    try {
        const stat = fstatSync(file);
        if (!stat.isFile() || stat.size > 16_384) throw new Error('Invalid training session file.');
        const content = Buffer.alloc(stat.size);
        const length = readSync(file, content, 0, stat.size, 0);
        const session = JSON.parse(content.subarray(0, length).toString('utf8'));
        const definition = getScenarioDefinition(session.scenario);
        if (!definition || session.version !== definition.brief.version || session.baseline !== definition.brief.baselineSha) {
            throw new Error('Training session has an unsupported scenario or baseline.');
        }
        if (!lstatSync(join(root, '.git')).isDirectory()) throw new Error('The training checkout must have its own Git directory.');
        if (git(root, ['rev-parse', '--verify', `${session.baseline}^{commit}`]).trim() !== session.baseline) {
            throw new Error('The recorded training baseline is unavailable.');
        }
        return { root, session, definition };
    } finally {
        closeSync(file);
    }
}

function captureChanges(root, baseline, exerciseRoots) {
    const paths = ['--', ...exerciseRoots];
    const changed = git(root, ['diff', ...diffOptions, '--name-only', '-z', baseline, ...paths]).split('\0').filter(Boolean);
    const untracked = git(root, ['ls-files', '--others', '--exclude-standard', '-z', ...paths]).split('\0').filter(Boolean);
    const patch = git(root, ['diff', ...diffOptions, '--binary', baseline, ...paths]);
    return {
        changedFiles: changed.length,
        untrackedFiles: untracked.length,
        patchSha256: createHash('sha256').update(patch).digest('hex'),
    };
}

export function checkInstallation() {
    const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
    return { node: process.versions.node, git: git(process.cwd(), ['--version']).trim(), cli: version };
}

export function startInterview(scenarioId, directory, { fromGitHub = false } = {}) {
    const [id, version, ...extra] = scenarioId.split('/');
    const definition = getScenarioDefinition(id);
    if (!definition || extra.length || (version !== undefined && version !== `v${definition.brief.version}`)) {
        throw new Error('Unknown repository exercise or version. Run `acestack tasks`.');
    }
    const { brief, starter, baselinePaths, supplementalPaths = [] } = definition;
    const destination = resolve(directory);
    const root = join(realpathSync(dirname(destination)), basename(destination));
    mkdirSync(root, { mode: 0o700 });
    const source = starter ? fileURLToPath(new URL(starter, import.meta.url)) : null;
    try {
        git(root, ['init', '--quiet', '--template=', '--object-format=sha1', '--initial-branch=training']);
        if (fromGitHub || !source) {
            const { repositoryUrl, tag } = getPublicStarter(brief);
            const ref = `refs/tags/${tag}`;
            git(root, ['-c', 'http.followRedirects=false', 'fetch', '--quiet', '--depth=1', '--no-tags',
                '--no-recurse-submodules', '--', repositoryUrl + '.git', ref], 30_000);
            const fetched = git(root, ['rev-parse', '--verify', 'FETCH_HEAD^{commit}']).trim();
            if (fetched !== brief.baselineSha) throw new Error('The training repository failed its pinned version check.');
            git(root, ['checkout', '--quiet', '--detach', fetched]);
        } else {
            for (const entry of baselinePaths) {
                cpSync(join(source, entry), join(root, entry), { recursive: true });
            }
            git(root, ['add', '--', ...baselinePaths]);
            git(root, ['commit', '--quiet', '-m', 'Training baseline']);
            if (git(root, ['rev-parse', 'HEAD']).trim() !== brief.baselineSha) {
                throw new Error('The training repository failed its pinned version check.');
            }
        }

        for (const entry of supplementalPaths) {
            cpSync(join(source, entry), join(root, entry));
        }
        const gitInfo = join(root, '.git', 'info');
        mkdirSync(gitInfo, { recursive: true });
        writeFileSync(join(gitInfo, 'exclude'), [...supplementalPaths, sessionFile].map(entry => `/${entry}\n`).join(''));
        const session = {
            id: randomUUID(), scenario: brief.id, version: brief.version,
            baseline: brief.baselineSha, startedAt: new Date().toISOString(),
        };
        writeSession(root, session);
        return { folder: root, ...session };
    } catch (error) {
        rmSync(root, { recursive: true, force: true });
        throw error;
    }
}

function publicStatus(root, session, definition) {
    const changes = captureChanges(root, session.baseline, definition.exerciseRoots ?? defaultExerciseRoots);
    const check = session.check?.patchSha256 === changes.patchSha256 && changes.untrackedFiles === 0 ? session.check : null;
    return {
        id: session.id, scenario: session.scenario, version: session.version, baseline: session.baseline,
        startedAt: session.startedAt, ...changes, check, submitted: session.submission?.patchSha256 === changes.patchSha256 && Boolean(check),
    };
}

export function getInterview(directory) {
    const { root, session, definition } = readSession(directory);
    return publicStatus(root, session, definition);
}

export function getDiff(directory) {
    const { root, session, definition } = readSession(directory);
    const patch = git(root, ['diff', ...diffOptions, session.baseline, '--', ...(definition.exerciseRoots ?? defaultExerciseRoots)]);
    if (/^(?:old mode|new mode|new file mode|deleted file mode) 120000$/m.test(patch)) {
        throw new Error('Remove symlinks from the training diff before opening it.');
    }
    if (Buffer.byteLength(patch) > maxDiffBytes) throw new Error('The training diff is too large to open here. Review it in your local editor.');
    return { baseline: session.baseline, patch };
}

export function getDiffExcerpt(directory, file, hunk) {
    const { root, session, definition } = readSession(directory);
    const allowedRoots = definition.exerciseRoots ?? defaultExerciseRoots;
    if (!/^[A-Za-z0-9._/-]+$/.test(file) || !allowedRoots.includes(file.split('/')[0]) || !file.includes('/')
        || file.split('/').some(segment => !segment || segment === '.' || segment === '..')) {
        throw new Error('Choose a changed file within the exercise directories.');
    }
    if (!Number.isSafeInteger(hunk) || hunk < 1) throw new Error('Choose a hunk number starting at 1.');
    const patch = git(root, [
        '--literal-pathspecs', 'diff', ...diffOptions, '--unified=2', session.baseline, '--', file,
    ]);
    const headers = patch.match(/^diff --git .+$/gm);
    if (headers?.length !== 1 || headers[0] !== `diff --git a/${file} b/${file}`) {
        throw new Error('Choose one changed file within the exercise directories.');
    }
    if (/^(?:old mode|new mode|new file mode|deleted file mode|index .+) 120000$/m.test(patch)) {
        throw new Error('Choose a text file from the training diff.');
    }
    const parts = patch.replace(/\n$/, '').split(/^(?=@@ )/m);
    const excerpt = parts[hunk];
    if (!excerpt) throw new Error('The file has no text diff with that hunk number.');
    const selected = parts[0] + excerpt;
    if (Buffer.byteLength(selected) > maxExcerptBytes || selected.split('\n').length > maxExcerptLines) {
        throw new Error('The hunk is too large to share here. Choose a smaller hunk.');
    }
    return selected;
}

export function getFollowUp(directory, number) {
    const { root, session, definition } = readSession(directory);
    const status = publicStatus(root, session, definition);
    let question = definition.brief.followUps[number - 1];
    if (number === 1 && !status.check && status.changedFiles) {
        question = 'Your current changes have no check result. Which changed line would you test first, and what output would prove your fix?';
    } else if (number === 1 && status.check?.passed === false && definition.checkFollowUps) {
        question = definition.checkFollowUps.failing;
    } else if (number === 1 && status.check?.passed && definition.checkFollowUps) {
        question = definition.checkFollowUps.passing;
    }
    return {
        question,
        evidence: { changedFiles: status.changedFiles, check: status.check, submitted: status.submitted },
    };
}

export function runChecks(directory) {
    const { root, session, definition } = readSession(directory);
    for (const file of definition.requiredSources) {
        const absolute = join(root, file);
        if (realpathSync(absolute) !== absolute || !lstatSync(absolute).isFile()) {
            throw new Error('Candidate source files must be contained in the training directory.');
        }
    }
    const exerciseRoots = definition.exerciseRoots ?? defaultExerciseRoots;
    const before = captureChanges(root, session.baseline, exerciseRoots);
    if (before.untrackedFiles) throw new Error('Inspect your new files and stage the interview changes before running the checks.');
    const checkFile = definition.publicChecks ?? `${definition.starter}test/public.test.mjs`;
    const publicTest = fileURLToPath(new URL(checkFile, import.meta.url));
    const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', publicTest], {
        cwd: root, env: { PATH: process.env.PATH, ACESTACK_TRAINING_PROJECT: root },
        encoding: 'utf8', timeout: 20_000, maxBuffer: 256 * 1024,
    });
    if (result.error) throw new Error('Public checks did not finish within the execution limits.');
    process.stderr.write(result.stdout);
    const after = captureChanges(root, session.baseline, exerciseRoots);
    if (after.untrackedFiles || after.patchSha256 !== before.patchSha256) throw new Error('Interview files changed during the checks. Run them again.');
    const passed = result.status === 0;
    const cases = Number(/^# tests (\d+)$/m.exec(result.stdout)?.[1] ?? 0);
    if (cases < 1) throw new Error('The public checks completed without a recognizable test count.');
    const check = { passed, cases, patchSha256: before.patchSha256 };
    writeSession(root, { ...session, check });
    return check;
}

export function submitEvidence(directory) {
    const { root, session, definition } = readSession(directory);
    const status = publicStatus(root, session, definition);
    if (!status.check?.passed || !status.changedFiles) throw new Error('Make a change and run the public checks on the current diff before submitting.');
    if (status.submitted) return getReport(directory);
    const submission = { patchSha256: status.patchSha256, submittedAt: new Date().toISOString() };
    writeSession(root, { ...session, submission });
    return getReport(directory);
}

export function getReport(directory) {
    const { root, session, definition } = readSession(directory);
    const status = publicStatus(root, session, definition);
    return {
        ...status,
        submittedAt: status.submitted ? session.submission.submittedAt : null,
        defenseQuestions: definition.brief.followUps,
        assessment: 'local-public-check-evidence',
    };
}

export function repositorySourceSnapshot(directory) {
    const { root, session, definition } = readSession(directory);
    if (!definition.verificationSources) throw new Error('Independent checks are unavailable for this exercise.');
    const before = publicStatus(root, session, definition);
    if (!before.submitted) throw new Error('Run the public checks and submit before requesting independent checks.');
    const paths = git(root, ['diff', ...diffOptions, '--name-only', '-z', session.baseline, '--', ...definition.verificationSources])
        .split('\0').filter(Boolean).sort();
    if (!paths.length) throw new Error('Make a change to an editable source file before requesting independent checks.');
    const files = paths.map(path => {
        const absolute = join(root, path);
        if (realpathSync(absolute) !== absolute || !lstatSync(absolute).isFile()) {
            throw new Error('Verification needs regular files inside the checkout.');
        }
        const content = new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(absolute));
        if (content.includes('\0')) throw new Error('Verification accepts text source files only.');
        return { path, content };
    });
    const encoded = JSON.stringify(files);
    if (Buffer.byteLength(encoded) > 96 * 1024) throw new Error('The project source changes exceed the verification limit.');
    const after = publicStatus(root, session, definition);
    if (after.patchSha256 !== before.patchSha256 || !after.submitted) {
        throw new Error('The checkout changed. Run the public checks and submit this version again.');
    }
    return { checkoutId: session.id, patchSha256: before.patchSha256,
        sourceSha256: createHash('sha256').update(encoded).digest('hex'), files };
}
