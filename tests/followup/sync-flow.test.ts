// @vitest-environment node
// Ponta a ponta pela pasta: o WhatsApp do gerente não vê a resposta; o PC do vendedor vê e avisa.
import 'fake-indexeddb/auto';
import { beforeEach, expect, test } from 'vitest';
import { AtendeAIDb } from '../../src/crm/db';
import { createFollowupScheduler, followupInbound, type Me } from '../../src/followup/scheduler';
import { defaultCampaign, type FollowupConfig } from '../../src/followup/rules';
import { createSyncClient } from '../../src/sync/client';
import { memoryFolder, type FolderLike } from '../../src/sync/folder';
import { emptyGroup, readGroup, writeGroup, type SharedLead } from '../../src/sync/protocol';
import type { WaCommandInput, WaResult } from '../../src/shared/messages';
import type { Perms } from '../../src/shared/types';

const GPC = '00000000-0000-4000-8000-000000000001';
const PC2 = '00000000-0000-4000-8000-000000000002';
const L1 = '5531900000001@c.us';
const DAY = 86_400_000;
const T0 = new Date(2026, 11, 1, 10, 0); // terça
const gdb = new AtendeAIDb('AtendeAI-fu-gerente');
const vdb = new AtendeAIDb('AtendeAI-fu-vendedor');
const perms: Perms = { transferir: false, moverFunil: false, pegarFila: false, verOutros: false, etiquetas: false, importarCsv: false, dashProprio: false, dashGeral: false, distribuir: false };
const cfg: FollowupConfig = { ...defaultCampaign('c1'), enabled: true, days: [0, 1, 2, 3, 4, 5, 6], messages: [{ id: 'm', text: 'Ainda tem interesse?', attachments: [] }] };

beforeEach(async () => { await Promise.all([gdb, vdb].flatMap((d) => [d.leads.clear(), d.kv.clear(), d.outbox.clear(), d.sentKeys.clear()])); });

async function setup(f: FolderLike) {
  const s = emptyGroup();
  s.sellers = [{ id: 'g1', name: 'Gê', color: '#000', pcId: GPC, absent: false, perms }, { id: 's2', name: 'Ana', color: '#111', pcId: PC2, absent: false, perms }];
  s.pcs = { [GPC]: { sellerId: 'g1', approved: true, role: 'gerente', joinedAt: 'x' }, [PC2]: { sellerId: 's2', approved: true, role: 'vendedor', joinedAt: 'x' } };
  const lead: SharedLead = {
    id: L1, phone: '5531900000001', name: 'Cli', ownerId: 's2', provisional: false, stage: 'perdido', tags: [], noAutomation: false,
    followupAttempts: 0, followupLastAt: null, lastInboundAt: new Date(T0.getTime() - 10 * DAY).toISOString(),
    lastOutboundAt: new Date(T0.getTime() - 9 * DAY).toISOString(), firstResponseMs: null,
    history: [{ at: new Date(T0.getTime() - 5 * DAY).toISOString(), type: 'etapa', from: 'aguardando', to: 'perdido' }],
  };
  s.leads = { [L1]: lead };
  await writeGroup(f, s);
}

test('gerente sem WhatsApp: resposta vista no vendedor chega ao gerente; sem 2ª tentativa e sem "Sem retorno"', async () => {
  const f = memoryFolder();
  await setup(f);
  const clock = { now: T0 };
  const client = (role: 'gerente' | 'vendedor', pcId: string, sellerId: string, d: AtendeAIDb) =>
    createSyncClient({ folder: async () => f, role, pcId, sellerId, intervalMs: 3000, now: () => clock.now, db: d, onState() {}, onStatus() {} });
  const g = client('gerente', GPC, 'g1', gdb);
  const v = client('vendedor', PC2, 's2', vdb);
  const sent: string[] = [];
  const bridge = { send: async (c: WaCommandInput): Promise<WaResult> => { if (c.t === 'wa:send') sent.push(c.chatId); return { t: 'wa:result', reqId: '', ok: true }; } };
  const sched = (d: AtendeAIDb, me: Me, request: (r: never) => Promise<string>) => createFollowupScheduler({
    bridge, db: d, getCampaigns: async () => [cfg], cap: async () => undefined, me: () => me, now: () => clock.now, random: () => 0,
    delay: async () => {}, request, changed: () => { void g.tick(); },
  });
  const vs = sched(vdb, { sellerId: 's2', role: 'vendedor' }, (r) => v.request(r));
  const gs = sched(gdb, { sellerId: 'g1', role: 'gerente' }, async () => '');

  await g.tick(); await v.tick();
  await vs.tick(); // 1ª tentativa sai do PC do vendedor
  expect(sent).toEqual([L1]);
  await g.tick(); await v.tick();
  expect((await readGroup(f))!.leads[L1].followupAttempts).toBe(1);

  // O cliente responde no dia seguinte; só o vendedor vê (o WhatsApp do gerente está fora do ar).
  clock.now = new Date(T0.getTime() + DAY);
  await followupInbound({ id: 'r', chatId: L1, isGroup: false, isStatus: false, fromMe: false, body: 'Tenho sim!', at: '', senderName: '' },
    { db: vdb, now: () => clock.now, request: (r) => v.request(r) });
  await v.tick(); // o espelho não apaga a resposta enquanto o pedido está pendente
  expect((await vdb.leads.get(L1))!.stage).toBe('atendimento');
  await g.tick(); await v.tick();
  const shared = (await readGroup(f))!.leads[L1];
  expect(shared).toMatchObject({ stage: 'atendimento', ownerId: 's2', followupAttempts: 0 });
  expect(shared.history.filter((e) => e.type === 'followup_respondido')).toHaveLength(1);
  expect((await vdb.leads.get(L1))!.stage).toBe('atendimento');

  // Dias depois: nem 2ª tentativa no vendedor, nem conclusão no gerente.
  for (const d of [4, 7, 12]) {
    clock.now = new Date(T0.getTime() + d * DAY);
    await vs.tick(); await gs.tick(); await g.tick(); await v.tick();
  }
  expect(sent).toEqual([L1]);
  expect((await readGroup(f))!.leads[L1].stage).not.toBe('concluido');
  expect((await readGroup(f))!.leads[L1].history.some((e) => e.reason === 'Sem retorno após follow-up')).toBe(false);
});
