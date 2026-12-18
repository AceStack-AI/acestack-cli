export const event = (id,at,deadline,durations=[3],outcomes=[]) => ({
    id,at,deadline,kind:'submit',plan:durations.map((ticks,i)=>({ticks,outcome:outcomes[i]??'success'})),
});
export const request = events => ({from:0,until:32,events});
export const config = { workers:1, retries:1, waitingLimit:2 };
