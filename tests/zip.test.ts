import { expect, test } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { unzipSync, strFromU8 } from 'fflate';
import { zipDir } from '../scripts/zip-dir';

test('zipDir coloca os arquivos na raiz do ZIP, incluindo subpastas', () => {
  const root = mkdtempSync(join(tmpdir(), 'zip-'));
  const src = join(root, 'dist');
  mkdirSync(join(src, 'icons'), { recursive: true });
  writeFileSync(join(src, 'manifest.json'), '{"a":1}');
  writeFileSync(join(src, 'icons', 'i.png'), 'png');
  const out = join(root, 'release', 'x.zip');
  zipDir(src, out);
  const entries = unzipSync(new Uint8Array(readFileSync(out)));
  expect(Object.keys(entries).sort()).toEqual(['icons/i.png', 'manifest.json']);
  expect(strFromU8(entries['manifest.json'])).toBe('{"a":1}');
});
