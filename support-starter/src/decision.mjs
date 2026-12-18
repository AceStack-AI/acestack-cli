import { answerWithStatus, routeToSupport } from './contract.mjs';

export function decideSupportAction(request, lookup) {
    if (request.intent !== 'shipment_status') {
        return routeToSupport('out_of_scope');
    }
    if (request.confidence >= 0.8) {
        return answerWithStatus(lookup.orderStatus);
    }
    return routeToSupport('low_confidence');
}
