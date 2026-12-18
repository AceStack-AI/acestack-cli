export const tool = {
    name:'get_release_notes',
    description:'Look up the notes for a release by ID.',
    inputSchema:{type:'object',properties:{releaseId:{type:'string'}},required:['releaseId'],additionalProperties:false},
};

export const releaseNotes = {
    'spring-3': { releaseId:'spring-3', notes:'The dashboard now tracks activation by workspace.' },
    'summer-1': { releaseId:'summer-1', notes:'The browser can resume a saved draft.' },
};
