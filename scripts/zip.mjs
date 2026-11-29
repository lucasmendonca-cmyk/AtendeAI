import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { zipDir } from './zip-dir.ts';

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
if (!existsSync('dist/manifest.json')) throw new Error('dist/ vazio: rode npm run build antes');
const out = resolve('release', `AtendeAI-v${version}.zip`);
zipDir('dist', out);
console.log(out);
