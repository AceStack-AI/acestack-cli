#!/usr/bin/env node

import { parseArgs } from 'node:util';

import { listScenarios } from './scenario.mjs';
import { checkInstallation, getDiff, getDiffExcerpt, getInterview, getReport, runChecks, startInterview, submitEvidence } from './session.mjs';

const help = `AceStack AI repository interview

  acestack doctor
  acestack tasks [--role ROLE]
  acestack interview start TASK_ID[/vVERSION] --dir PATH [--from-github]
  acestack interview status --dir PATH
  acestack interview diff --dir PATH
  acestack interview excerpt --dir PATH --file FILE --hunk NUMBER
  acestack interview check --dir PATH --allow-local-code
  acestack interview submit --dir PATH
  acestack interview report --dir PATH
  acestack interview connect --dir PATH --link URL
  acestack interview sync --dir PATH
  acestack interview verify --dir PATH [--allow-source-upload]
  acestack interview disconnect --dir PATH
  acestack mcp --dir PATH
`;

const emit = (value) => process.stdout.write(JSON.stringify(value, null, 2) + '\n');

async function readPairingCode() {
    if (process.stdin.isTTY) process.stderr.write('Paste the one-time code and press Enter.\n');
    let line = '';
    for await (const chunk of process.stdin) {
        line += chunk.toString('utf8');
        if (line.length > 80) throw new Error('Paste a valid one-time pairing code.');
        if (line.includes('\n')) break;
    }
    return line.trim();
}

async function main() {
    const { values, positionals } = parseArgs({
        allowPositionals: true,
        options: {
            dir: { type: 'string' },
            link: { type: 'string' },
            file: { type: 'string' },
            hunk: { type: 'string' },
            role: { type: 'string' },
            'allow-local-code': { type: 'boolean' },
            'allow-source-upload': { type: 'boolean' },
            'from-github': { type: 'boolean' },
            help: { type: 'boolean' },
        },
    });
    if (values.help || !positionals.length) {
        process.stdout.write(help);
        return;
    }
    const [command, action, scenarioId] = positionals;
    if (positionals.length === 1 && command === 'doctor') return emit(checkInstallation());
    if (positionals.length === 1 && command === 'tasks') {
        const role = values.role?.trim().toLowerCase();
        return emit(listScenarios().filter((entry) => !role || entry.role.toLowerCase() === role));
    }
    if (!values.dir?.trim()) throw new Error('Supply the explicit training directory with --dir PATH.');

    if (positionals.length === 1 && command === 'mcp') {
        const { serve } = await import('./mcp.mjs');
        return serve(values.dir);
    }
    if (command !== 'interview' || positionals.length > 3) throw new Error('Unknown command. Use --help.');
    if (action === 'start' && scenarioId) {
        return emit(startInterview(scenarioId, values.dir, { fromGitHub: values['from-github'] }));
    }
    if (positionals.length !== 2) throw new Error('Unknown interview command. Use --help.');
    switch (action) {
        case 'status': return emit(getInterview(values.dir));
        case 'diff': return emit(getDiff(values.dir));
        case 'excerpt': {
            if (!values.file || !values.hunk || !/^[1-9]\d*$/.test(values.hunk)) {
                throw new Error('Choose a file with --file and a numbered hunk with --hunk.');
            }
            process.stdout.write(getDiffExcerpt(values.dir, values.file, Number(values.hunk)) + '\n');
            return;
        }
        case 'report': return emit(getReport(values.dir));
        case 'submit': return emit(submitEvidence(values.dir));
        case 'connect': {
            if (!values.link) throw new Error('Supply the displayed interview URL with --link URL.');
            const { connectAccount } = await import('./account-link.mjs');
            return emit(await connectAccount(values.dir, values.link, await readPairingCode()));
        }
        case 'sync': {
            const { syncAccount } = await import('./account-link.mjs');
            return emit(await syncAccount(values.dir));
        }
        case 'verify': {
            const { verifyAccount } = await import('./account-link.mjs');
            const result = await verifyAccount(values.dir, { upload: values['allow-source-upload'] });
            if (result.status === 'FAILED') process.exitCode = 1;
            return emit(result);
        }
        case 'disconnect': {
            const { disconnectAccount } = await import('./account-link.mjs');
            return emit(await disconnectAccount(values.dir));
        }
        case 'check': {
            if (!values['allow-local-code']) throw new Error('Review the training code and pass --allow-local-code to run it under your OS account.');
            const result = runChecks(values.dir);
            emit(result);
            if (!result.passed) process.exitCode = 1;
            return;
        }
        default: throw new Error('Unknown interview action. Use --help.');
    }
}

await main().catch((error) => {
    process.stderr.write((error instanceof Error ? error.message : String(error)) + '\n');
    process.exitCode = 1;
});
