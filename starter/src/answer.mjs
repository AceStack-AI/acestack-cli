import { retrieve } from './retrieve.mjs';

export function buildAnswer(corpus, question) {
    const [policy] = retrieve(corpus, question, 1);
    if (!policy) return { answer: null, citations: [] };
    return {
        answer: policy.rule,
        citations: [{ policyId: policy.policyId, revision: policy.revision }],
    };
}
