export const section = (id, text) => ({ id, heading:id, text });
export const policy = (id, revision, audience, ...sections) => ({ kind:'upsert', id, revision, audience, sections });
