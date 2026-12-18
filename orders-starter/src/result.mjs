export function accepted(order) {
    return { accepted: true, order };
}

export function denied(reason) {
    return { accepted: false, reason };
}
