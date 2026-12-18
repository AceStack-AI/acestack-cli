import { once } from 'node:events';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { noticeStore } = await import(pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src/storage/notices.mjs')));
const { noticeService } = await import(pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src/app/notices.mjs')));
const { noticesHandler } = await import(pathToFileURL(join(process.env.ACESTACK_TRAINING_PROJECT, 'src/http/router.mjs')));

export const seed=[{id:'restock',revision:3,title:'Inventory check',acknowledged:false}];

export async function startForRequest(context) {
    const store=noticeStore(seed);
    const server=createServer(noticesHandler(noticeService(store),{ready:true}));
    server.listen(0,'127.0.0.1');await once(server,'listening');
    context.after(()=>new Promise(resolve=>server.close(resolve)));
    return (path, revision) => fetch('http://127.0.0.1:'+server.address().port+path, revision===undefined ? undefined : {
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision}),
    });
}
