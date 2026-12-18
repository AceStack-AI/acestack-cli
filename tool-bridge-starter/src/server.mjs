import { createInterface } from 'node:readline';
import { dispatch } from './dispatch.mjs';

const input = createInterface({input:process.stdin,crlfDelay:Infinity});
for await (const line of input) {
    try {
        const response = dispatch(JSON.parse(line));
        if (response) process.stdout.write(JSON.stringify(response) + '\n');
    } catch {
        process.stderr.write('Unable to process fixture request.\n');
    }
}
