// @vitest-environment node
import 'fake-indexeddb/auto';
import { describe, expect, test } from 'vitest';
import { AtendeAIDb } from '../../src/crm/db';
import { createSyncClient } from '../../src/sync/client';
import { memoryFolder } from '../../src/sync/folder';
import { initFolder, readPcLicense } from '../../src/sync/protocol';

const GPC = '00000000-0000-4000-8000-000000000001';
const PC2 = '00000000-0000-4000-8000-000000000002';

describe('licença do PC do vendedor na pasta', () => {
  test('grava só vencimento e situação em pcs/<pcId>/licenca.json, e só regrava quando muda', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', GPC);
    let lic = { expires: '2026-12-30', state: 'paga' };
    const c = createSyncClient({
      folder: async () => f, role: 'vendedor', pcId: PC2, sellerId: null, intervalMs: 3000, now: () => new Date(), db: new AtendeAIDb('AtendeAI-piclic'),
      license: async () => ({ ...lic }), onState() {}, onStatus() {},
    });
    await c.tick();
    expect(JSON.parse(f.files.get(`pcs/${PC2}/licenca.json`) as string)).toEqual({ expires: '2026-12-30', state: 'paga' });
    expect(await readPcLicense(f, PC2)).toEqual({ expires: '2026-12-30', state: 'paga' });
    f.files.delete(`pcs/${PC2}/licenca.json`);
    await c.tick();
    expect(f.files.has(`pcs/${PC2}/licenca.json`)).toBe(false); // igual ao último gravado: não regrava
    lic = { expires: '2027-01-30', state: 'paga' };
    await c.tick();
    expect(await readPcLicense(f, PC2)).toEqual({ expires: '2027-01-30', state: 'paga' });
  });
});
