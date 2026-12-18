export const drafts=[{id:'draft-1',session:'desk-a',text:'The North route opens Monday.',revision:3}];
export const publish={session:'desk-a',id:'command-1',tool:'publish_draft',args:{draftId:'draft-1',revision:3}};
export const lookup={...publish,id:'command-lookup',tool:'lookup_draft',args:{draftId:'draft-1'}};
