import { randomUUID } from 'node:crypto';
import { constants, closeSync, fstatSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { homedir } from 'node:os';
import { join } from 'node:path';

import { scenario } from './scenario.mjs';
import { getReport, repositorySourceSnapshot } from './session.mjs';

const tokenPattern = /^[a-f0-9]{64}$/;
const maxResponseBytes = 16_384;

export function repositorySessionUrl(value) {
    const parsed = new URL(value);
    const production = parsed.origin === 'https://acestack.ai';
    const local = ['http:', 'https:'].includes(parsed.protocol) && ['127.0.0.1', '[::1]'].includes(parsed.hostname);
    if ((!production && !local) || parsed.username || parsed.password || parsed.search || parsed.hash
        || !/^\/api\/repository-interviews\/[a-z0-9_-]{12,64}$/.test(parsed.pathname)) {
        throw new Error('Use the repository interview URL displayed in AceStack AI.');
    }
    return parsed.toString();
}

function linkPath(checkoutId) {
    if (typeof checkoutId !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(checkoutId)) {
        throw new Error('The checkout identity is invalid.');
    }
    const directory = process.env.ACESTACK_REPOSITORY_STATE_DIR
        || join(homedir(), '.local', 'state', 'acestack-ai', 'repository-interview');
    mkdirSync(directory, { recursive: true, mode: 0o700 });
    return join(directory, checkoutId + '.json');
}

function readLink(checkoutId, allowMissing = false) {
    let descriptor;
    try {
        descriptor = openSync(linkPath(checkoutId), constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
        const stat = fstatSync(descriptor);
        if (!stat.isFile() || stat.size > 4_096 || (stat.mode & 0o077) !== 0) {
            throw new Error('The account connection file is invalid.');
        }
        const link = JSON.parse(readFileSync(descriptor, 'utf8'));
        if (typeof link?.token !== 'string' || !tokenPattern.test(link.token) || typeof link?.url !== 'string') {
            throw new Error('The account connection file is invalid.');
        }
        return { token: link.token, url: repositorySessionUrl(link.url) };
    } catch (error) {
        if (error?.code === 'ENOENT') {
            if (allowMissing) return null;
            throw new Error('Pair this checkout from the browser before syncing.');
        }
        throw error;
    } finally {
        if (descriptor !== undefined) closeSync(descriptor);
    }
}

async function request(url, endpoint, { method = 'GET', token, body, allowExpired = false, timeoutMs = 10_000 } = {}) {
    const target = new URL(url + endpoint);
    const transport = target.protocol === 'https:' ? httpsRequest : httpRequest;
    const payload = body ? JSON.stringify(body) : undefined;
    const response = await new Promise((accept, reject) => {
        const outgoing = transport(target, {
            method,
            ...(target.protocol === 'https:' ? { rejectUnauthorized: true } : {}),
            headers: {
                ...(token ? { 'x-acestack-repository-token': token } : {}),
                ...(payload ? { 'content-type': 'application/json', 'content-length': Buffer.byteLength(payload) } : {}),
            },
            signal: AbortSignal.timeout(timeoutMs),
        }, accept);
        outgoing.once('error', reject);
        outgoing.end(payload);
    });
    const status = response.statusCode;
    if (status < 200 || status >= 300) {
        response.destroy();
        if (status === 401 || status === 404) {
            if (status === 401 && allowExpired) return { connected: false };
            throw new Error('The connection has expired. Pair the checkout again.');
        }
        throw new Error(`AceStack AI could not update this session (HTTP ${status}).`);
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of response) {
        size += chunk.byteLength;
        if (size > maxResponseBytes) throw new Error('The session response exceeded the size limit.');
        chunks.push(chunk);
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8')).data;
}

export async function connectAccount(directory, link, code) {
    if (!/^[a-f0-9]{48}$/.test(code)) throw new Error('Paste a valid one-time pairing code.');
    const url = repositorySessionUrl(link);
    const report = getReport(directory);
    const selector = report.scenario === scenario.id && report.version === scenario.version
        ? {}
        : { scenario: report.scenario, version: report.version };
    const destination = linkPath(report.id);
    const pair = await request(url, '/connect', {
        method: 'POST',
        body: { code, checkoutId: report.id, baseline: report.baseline, ...selector },
    });
    if (typeof pair?.token !== 'string' || !tokenPattern.test(pair.token)) {
        throw new Error('AceStack AI did not return a session credential.');
    }
    const temporary = destination + '.' + randomUUID();
    try {
        writeFileSync(temporary, JSON.stringify({ url, token: pair.token }), { mode: 0o600, flag: 'wx' });
        renameSync(temporary, destination);
    } finally {
        rmSync(temporary, { force: true });
    }
    return { connected: true, expiresAt: pair.expiresAt };
}

export async function syncAccount(directory, sourceSnapshot) {
    const report = getReport(directory);
    if (report.untrackedFiles > 0) throw new Error('Review and stage untracked interview files before syncing.');
    if (sourceSnapshot && (sourceSnapshot.checkoutId !== report.id
        || sourceSnapshot.patchSha256 !== report.patchSha256 || !report.submitted)) {
        throw new Error('The checkout changed. Run the public checks and submit this version again.');
    }
    const { token, url } = readLink(report.id);
    const current = await request(url, '/evidence', { token });
    if (current?.scenario !== report.scenario || current.version !== report.version || current.baseline !== report.baseline) {
        throw new Error('Pair this checkout with an account session for the same scenario and version.');
    }
    return request(url, '/evidence', {
        method: 'PUT',
        token,
        body: {
            checkoutId: report.id, patchSha256: report.patchSha256, changedFiles: report.changedFiles,
            ...(sourceSnapshot ? { sourceSha256: sourceSnapshot.sourceSha256 } : {}),
            check: report.check ? { passed: report.check.passed, cases: report.check.cases } : null,
            submitted: report.submitted, revision: current.revision,
        },
    });
}

export async function verifyAccount(directory, { upload = false } = {}) {
    const snapshot = repositorySourceSnapshot(directory);
    if (!upload) {
        return { sourceFiles: snapshot.files.map(({ path }) => path), sourceSha256: snapshot.sourceSha256,
            command: 'Pass --allow-source-upload to send these project source files for independent checks.' };
    }
    const { url, token } = readLink(snapshot.checkoutId);
    const current = await syncAccount(directory, snapshot);
    if (current?.revision === undefined || current.evidence?.patchSha256 !== snapshot.patchSha256 || !current.evidence?.submitted) {
        throw new Error('The checkout changed. Run the public checks and submit this version again.');
    }
    return request(url, '/verification', { method: 'POST', token, timeoutMs: 90_000,
        body: { ...snapshot, revision: current.revision } });
}

export async function disconnectAccount(directory) {
    const { id } = getReport(directory);
    const link = readLink(id, true);
    if (!link) return { connected: false };
    const { token, url } = link;
    const disconnected = await request(url, '/connection', { method: 'DELETE', token, allowExpired: true });
    if (disconnected?.connected !== false) throw new Error('AceStack AI did not confirm that the checkout was disconnected.');
    if (readLink(id, true)?.token === token) rmSync(linkPath(id), { force: true });
    return disconnected;
}
