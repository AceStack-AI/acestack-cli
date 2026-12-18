import { decideRelease } from './release-gate.mjs';

export function buildReleaseReport({ baseline, candidate, policy }) {
    return decideRelease(baseline, candidate, policy);
}
