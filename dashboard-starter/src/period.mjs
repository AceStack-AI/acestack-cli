export function inPeriod(timestamp, period) {
    return timestamp >= period.startMs && timestamp < period.endMs;
}
