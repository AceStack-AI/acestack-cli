import { acceptedTypes } from './accepted-events.mjs';

export function reconcile(state, events) {
    let next = state;
    for (const event of events) {
        if (acceptedTypes.has(event.type)) {
            next = { ...next, revision: event.sequence, status: event.type, applied: [...next.applied, event.id] };
        }
    }
    return next;
}
