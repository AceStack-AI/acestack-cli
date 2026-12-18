export const schedule = (version) => ({ action:'schedule', draftVersion:version });
export const wait = (reason) => ({ action:'wait', reason });
export const reuse = (runId) => ({ action:'reuse', runId });
