const tokens = (text) => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];

export function retrieve(corpus, question, limit) {
    const query = new Set(tokens(question));
    return corpus.map((policy) => ({
        policy,
        score: tokens(policy.rule).filter((token) => query.has(token)).length,
    }))
        .filter(({ score }) => score > 0)
        .sort((left, right) => right.score - left.score)
        .slice(0, limit)
        .map(({ policy }) => policy);
}
