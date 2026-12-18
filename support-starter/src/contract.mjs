export function answerWithStatus(status) {
    return { action: 'answer', status };
}

export function routeToSupport(reason) {
    return { action: 'handoff', queue: 'order-support', reason };
}

export function askForOrder() {
    return { action: 'clarify', field: 'orderReference' };
}
