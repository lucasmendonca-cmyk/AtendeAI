import { readFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
if (!existsSync('dist/manifest.json')) throw new Error('dist/ vazio: rode npm run build antes');
mkdirSync('release', { recursive: true });
const out = resolve('release', `AtendeAI-v${version}.zip`);
rmSync(out, { force: true });
execFileSync('zip', ['-r', '-q', out, '.'], { cwd: 'dist', stdio: 'inherit' });
console.log(out);
