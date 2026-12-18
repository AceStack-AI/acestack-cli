function passRate(rows) {
    return rows.filter(row => row.passed).length / Math.max(1, rows.length);
}

export function decideRelease(baseline, candidate, policy) {
    const change = passRate(baseline) - passRate(candidate);
    const allowed = change <= policy.maxRegressionRate;
    return {
        decision: allowed ? 'release' : 'hold',
        cohorts: [],
    };
}
