import { accepted, denied } from './result.mjs';

export function amendDeliveryWindow(order, change, nowMs) {
    if (order.status !== 'open') return denied('order_closed');
    return accepted({ ...order, deliveryWindow: change.deliveryWindow, version: order.version + 1 });
}
