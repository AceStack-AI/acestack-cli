import { inPeriod } from './period.mjs';

export function calculateActivation(workspaces, events, period) {
    const active = events.filter(event => inPeriod(event.occurredAt, period)).length;
    return { active, eligible: workspaces.length, rate: active / workspaces.length };
}
