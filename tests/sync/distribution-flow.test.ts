// @vitest-environment node
// Contato novo com o bot desligado: o gerente distribui na primeira mensagem, pela autoridade (pasta), uma vez só.
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test } from 'vitest';
import { db } from '../../src/crm/db';
import { createRunner } from '../../src/flow/runner';
import { createSyncClient } from '../../src/sync/client';
import { memoryFolder, type FolderLike } from '../../src/sync/folder';
import { emptyGroup, readGroup, writeGroup, writePresence } from '../../src/sync/protocol';
import type { InboundMsg } from '../../src/shared/messages';
import type { DistributionConfig, Perms, Seller, Settings } from '../../src/shared/types';
import { defaultSettings } from '../../src/shared/settings';

const GPC = '00000000-0000-4000-8000-000000000001';
const PC2 = '00000000-0000-4000-8000-000000000002';
const PC3 = '00000000-0000-4000-8000-000000000003';
const CHAT = '5531988887777@c.us';

const perms = {} as Perms;
const seller = (id: string, pcId: string): Seller => ({ id, name: id, color: '#000', pcId, absent: false, perms });

async function group(f: FolderLike, dist: Partial<DistributionConfig>, withVendors = true) {
  const s = emptyGroup();
  s.sellers = withVendors ? [seller('g1', GPC), seller('s2', PC2), seller('s3', PC3)] : [seller('g1', GPC)];
  s.pcs = Object.fromEntries(s.sellers.map((x) => [x.pcId!, { sellerId: x.id, approved: true, role: x.pcId === GPC ? 'gerente' as const : 'vendedor' as const, joinedAt: 'x' }]));
  s.distribution = { ...s.distribution, ...dist };
  await writeGroup(f, s);
  const at = new Date().toISOString();
  if (withVendors) for (const [pcId, sellerId] of [[PC2, 's2'], [PC3, 's3']]) await writePresence(f, pcId, { sellerId, role: 'vendedor', online: true, absent: false, at, version: '1' });
}

function gerente(f: FolderLike, settings: Partial<Settings> = {}) {
  const client = createSyncClient({ folder: async () => f, role: 'gerente', pcId: GPC, sellerId: null, intervalMs: 3000, now: () => new Date(), db, onState() {}, onStatus() {} });
  const runner = createRunner({
    bridge: { send: async () => ({ t: 'wa:result', reqId: '', ok: true }) }, db,
    getSettings: async () => ({ ...defaultSettings(), role: 'gerente', botEnabled: false, hours: { 0: null, 1: null, 2: null, 3: null, 4: null, 5: null, 6: null }, ...settings }),
    getFlow: async () => null,
    distribute: (id, reason, opts) => client.distribute(id, reason, opts),
    now: () => new Date(), delay: async () => {}, random: () => 0, ai: async () => '',
  });
  return { client, runner };
}
const msg = (id: string): InboundMsg => ({ id, chatId: CHAT, isGroup: false, isStatus: false, fromMe: false, body: 'oi', at: new Date().toISOString(), senderName: 'Cli' });
const assignments = (h: { type: string }[]) => h.filter((e) => e.type === 'atribuido' || e.type === 'transferido');

beforeEach(async () => { await db.delete(); await db.open(); });

describe('bot desligado: contato novo distribuído uma vez', () => {
  test.each([
    ['roleta', { mode: 'roleta', members: ['s2', 's3'] }, 's2'],
    ['porcentagem', { mode: 'porcentagem', members: ['s2', 's3'], weights: { s2: 30, s3: 70 } }, 's3'],
    ['fila (avulsa)', { mode: 'fila', members: ['s2', 's3'] }, null],
    ['manual', { mode: 'manual', members: ['s2', 's3'] }, null],
  ] as const)('%s', async (_name, dist, owner) => {
    const f = memoryFolder();
    await group(f, dist as unknown as Partial<DistributionConfig>);
    const { client, runner } = gerente(f);
    await client.tick();
    await runner.onMessage(msg('a'));
    await runner.onMessage(msg('b'));
    await client.tick();
    // Mesmo pedido de distribuição de novo (reentrega, outra aba), com o dono agora offline: não troca o dono nem conta de novo.
    if (owner) await writePresence(f, owner === 's2' ? PC2 : PC3, { sellerId: owner, role: 'vendedor', online: false, absent: false, at: new Date().toISOString(), version: '1' });
    await client.distribute(CHAT, 'Contato novo', { onlyUnowned: true });
    await runner.onMessage(msg('c'));
    await client.tick();
    const g = (await readGroup(f))!;
    expect(g.leads[CHAT].ownerId).toBe(owner);
    expect(assignments(g.leads[CHAT].history)).toHaveLength(owner ? 1 : 0);
    expect((await db.leads.get(CHAT))!.ownerId).toBe(owner);
    if (dist.mode === 'roleta') expect(g.distribution.cursor).toBe(1);
    if (dist.mode === 'porcentagem') expect(g.distribution.assigned).toEqual({ s3: 1 });
  });

  test('o gerente é membro da roleta (sem outro interruptor): pode receber', async () => {
    const f = memoryFolder();
    await group(f, { mode: 'roleta', members: ['g1', 's2'] });
    const { client, runner } = gerente(f);
    await client.tick();
    await runner.onMessage(msg('a'));
    expect((await readGroup(f))!.leads[CHAT].ownerId).toBe('g1');
  });

  test('grupo só com o PC do gerente: o gerente fica com o contato, mesmo no modo manual', async () => {
    const f = memoryFolder();
    await group(f, { mode: 'manual', members: [] }, false);
    const { client, runner } = gerente(f);
    await client.tick();
    await runner.onMessage(msg('a'));
    await runner.onMessage(msg('b'));
    const g = (await readGroup(f))!;
    expect(g.leads[CHAT].ownerId).toBe('g1');
    expect(assignments(g.leads[CHAT].history)).toHaveLength(1);
  });
});
