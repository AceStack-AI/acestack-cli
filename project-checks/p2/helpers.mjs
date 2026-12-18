import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const { createApp } = await import(pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src/server.mjs')));

export async function startWorkbench(context, options = {}) {
    const directory = await mkdtemp(join(tmpdir(), 'support-workbench-'));
    const server = createApp({ logPath: join(directory, 'events.jsonl'), ...options });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    context.after(async () => {
        await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
        await rm(directory, { recursive: true, force: true });
    });
    return (path, method = 'GET', payload) => fetch(`http://127.0.0.1:${server.address().port}${path}`, {
        method,
        ...(payload ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) } : {}),
    });
}

export async function requestDraft(request, message = 'The order is still missing after three business days.') {
    const result = await request('/api/drafts', 'POST', { message, queue: 'delivery' });
    if (result.status !== 201) throw new Error('Unable to prepare the fixture draft.');
    return result.json();
}
