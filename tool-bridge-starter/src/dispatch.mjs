import { tool, releaseNotes } from './catalog.mjs';

export function dispatch(request) {
    if (!('id' in request)) return null;
    const reply = (result) => ({ jsonrpc: '2.0', id: request.id, result });
    if (request.method === 'initialize') return reply({ protocolVersion: '2025-11-25', serverInfo: { name:'release-notes-fixture',version:'1' }, capabilities:{tools:{}} });
    if (request.method === 'tools/list') return reply({ tools:[tool] });
    const release = releaseNotes[request.params?.arguments?.releaseId];
    return reply({ content: [{ type:'text', text: release?.notes || 'Nothing found' }] });
}
