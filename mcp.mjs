import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

import { getScenarioDefinition, listScenarios } from './scenario.mjs';
import { getDiff, getFollowUp, getInterview, getReport } from './session.mjs';

const result = (value) => ({ content: [{ type: 'text', text: JSON.stringify(value) }] });
const annotations = { readOnlyHint: true, openWorldHint: false };

export async function serve(directory) {
    const interview = getInterview(directory);
    const scenario = getScenarioDefinition(interview.scenario).brief;
    const server = new McpServer({ name: 'acestack-repository-interview', version: '0.1.0' });
    server.registerTool('search_tasks', {
        description: 'Find local repository exercises by title, role or identifier.',
        inputSchema: z.strictObject({ query: z.string().max(120).optional() }), annotations,
    }, ({ query = '' }) => result(listScenarios().filter(task =>
        `${task.id} ${task.title} ${task.role}`.toLowerCase().includes(query.trim().toLowerCase()),
    )));
    server.registerTool('get_repository', {
        description: 'Read the identity and version of the pinned training repository.',
        inputSchema: z.strictObject({}), annotations,
    }, () => result({ scenario: interview.scenario, version: interview.version, baseline: interview.baseline }));
    server.registerTool('get_requirements', {
        description: 'Read the candidate-facing brief and acceptance criteria.',
        inputSchema: z.strictObject({}), annotations,
    }, () => result(scenario));
    server.registerTool('get_interview', {
        description: 'Read the pinned session and current check status without accessing source contents.',
        inputSchema: z.strictObject({}), annotations,
    }, () => result(getInterview(directory)));
    server.registerTool('get_diff', {
        description: 'Read the bounded text diff against the pinned baseline from this training checkout.',
        inputSchema: z.strictObject({}), annotations,
    }, () => result(getDiff(directory)));
    server.registerTool('get_followup', {
        description: 'Read a defense question and the check evidence used to select it, using a one-based question number.',
        inputSchema: z.strictObject({ number: z.number().int().min(1).max(scenario.followUps.length) }), annotations,
    }, ({ number }) => result(getFollowUp(directory, number)));
    server.registerTool('get_report', {
        description: 'Read local test evidence and submission status for the pinned session.',
        inputSchema: z.strictObject({}), annotations,
    }, () => result(getReport(directory)));
    await server.connect(new StdioServerTransport());
}
