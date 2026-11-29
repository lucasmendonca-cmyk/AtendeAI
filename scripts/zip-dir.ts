import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { zipSync } from 'fflate';

function collect(dir: string, prefix: string, out: Record<string, Uint8Array>): void {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const abs = join(dir, e.name);
    const rel = posix.join(prefix, e.name);
    if (e.isDirectory()) collect(abs, rel, out);
    else if (e.isFile()) out[rel] = readFileSync(abs);
  }
}

/** Zipa o conteúdo de `dir` (arquivos na raiz do ZIP) em `outFile`, sem depender de CLI externa. */
export function zipDir(dir: string, outFile: string): void {
  const files: Record<string, Uint8Array> = {};
  collect(dir, '', files);
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, zipSync(files, { level: 9 }));
}
