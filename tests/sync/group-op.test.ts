// @vitest-environment node
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { dispatchGroupOp } from '../../src/app/groupOp';
import { AtendeAIDb } from '../../src/crm/db';
import { createSyncClient } from '../../src/sync/client';
import { memoryFolder, type FolderLike } from '../../src/sync/folder';
import { applyGroupOp, updateGroupInFolder, type GroupOp } from '../../src/sync/manage';
import { DEFAULT_PERMS } from '../../src/sync/membership';
import { initFolder, readGroup, writeGroup, type SharedLead } from '../../src/sync/protocol';

const GPC = '00000000-0000-4000-8000-000000000001';
const PC2 = '00000000-0000-4000-8000-000000000002';
const L1 = '5531900000001@c.us';
const gdb = new AtendeAIDb('AtendeAI-groupop');

const lead = (id: string, ownerId: string | null): SharedLead => ({
  id, phone: id.split('@')[0], name: 'Cli', ownerId, provisional: false, stage: 'atendimento', tags: [], noAutomation: false,
  followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [],
});

async function setup() {
  const f = memoryFolder();
  await initFolder(f, 'Loja', GPC);
  const g = (await readGroup(f))!;
  g.sellers = [
    { id: 's2', name: 'Ana', color: '#111111', pcId: PC2, absent: false, perms: { ...DEFAULT_PERMS, moverFunil: true } },
    { id: 's3', name: 'Beto', color: '#222222', pcId: null, absent: false, perms: { ...DEFAULT_PERMS } },
  ];
  g.pcs[PC2] = { sellerId: 's2', approved: true, role: 'vendedor', joinedAt: 'x' };
  g.leads = { [L1]: lead(L1, 's2') };
  await writeGroup(f, g);
  const client = createSyncClient({ folder: async () => f, role: 'gerente', pcId: GPC, sellerId: null, intervalMs: 3000, now: () => new Date(), db: gdb, onState() {}, onStatus() {} });
  return { f, client };
}
const askStage = (f: FolderLike) => f.writeText(`pcs/${PC2}/pedidos.json`, JSON.stringify({
  pcId: PC2, seq: 1, items: [{ reqId: 'r1', seq: 1, at: '2026-11-29T10:00:00Z', kind: 'etapa', leadId: L1, stage: 'concluido' }],
}));

beforeEach(async () => { await Promise.all([gdb.leads.clear(), gdb.kv.clear(), gdb.outbox.clear()]); });

describe('edição do gerente: único escritor', () => {
  test('edição da página do app durante um tique do painel: a edição e os pedidos aplicados sobrevivem', async () => {
    const { f, client } = await setup();
    await askStage(f);
    let lists = 0;
    let injected = false;
    // O 2º list('pcs') do tique é a leitura dos pedidos: aí a "página do app" grava direto na pasta.
    const slow: FolderLike = {
      ...f,
      readText: (p) => f.readText(p), writeText: (p, t) => f.writeText(p, t), writeBlob: (p, b) => f.writeBlob(p, b), readBlob: (p) => f.readBlob(p), remove: (p) => f.remove(p),
      async list(dir) {
        if (dir === 'pcs' && ++lists === 2 && !injected) {
          injected = true;
          await updateGroupInFolder(f, (s) => applyGroupOp(s, { t: 'updateSeller', id: 's3', patch: { color: '#abcdef' } }));
        }
        return f.list(dir);
      },
    };
    const c = createSyncClient({ folder: async () => slow, role: 'gerente', pcId: GPC, sellerId: null, intervalMs: 3000, now: () => new Date(), db: gdb, onState() {}, onStatus() {} });
    await c.tick();
    expect(injected).toBe(true);
    const g = (await readGroup(f))!;
    expect(g.sellers.find((x) => x.id === 's3')!.color).toBe('#abcdef');
    expect(g.leads[L1].stage).toBe('concluido');
    expect(g.acks[PC2].results.r1).toEqual({ ok: true });
    // Um tique seguinte não desfaz nada.
    await c.tick();
    const g2 = (await readGroup(f))!;
    expect(g2.sellers.find((x) => x.id === 's3')!.color).toBe('#abcdef');
    expect(g2.leads[L1].stage).toBe('concluido');
    void client;
  });

  test('applyOp pelo painel: grava na pasta com rev maior e espelha os leads localmente', async () => {
    const { f, client } = await setup();
    await client.tick();
    const before = (await readGroup(f))!.rev;
    expect(await client.applyOp({ t: 'deleteSeller', sellerId: 's2', destino: 's3' })).toEqual({ ok: true });
    const g = (await readGroup(f))!;
    expect(g.rev).toBeGreaterThan(before);
    expect(g.sellers.map((x) => x.id)).not.toContain('s2');
    expect(g.leads[L1].ownerId).toBe('s3');
    expect(g.pcs[PC2]).toBeUndefined();
    expect((await gdb.leads.get(L1))!.ownerId).toBe('s3');
    await client.tick();
    expect((await readGroup(f))!.leads[L1].ownerId).toBe('s3');
  });

  test('applyOp com erro devolve a mensagem e não mexe na pasta', async () => {
    const { f, client } = await setup();
    await client.tick();
    const rev = (await readGroup(f))!.rev;
    const r = await client.applyOp({ t: 'removePc', pcId: GPC, destino: null });
    expect(r).toMatchObject({ ok: false, error: 'O PC do gerente não pode ser removido.' });
    expect((await readGroup(f))!.rev).toBe(rev);
  });
});

describe('dispatchGroupOp', () => {
  const op: GroupOp = { t: 'updateSeller', id: 's3', patch: { name: 'Novo' } };
  test('com painel respondendo, não escreve na pasta', async () => {
    const { f } = await setup();
    const rev = (await readGroup(f))!.rev;
    const send = vi.fn(async () => ({ ok: true }));
    expect(await dispatchGroupOp(op, { folder: async () => f, send })).toEqual({ ok: true });
    expect(send).toHaveBeenCalledWith(op);
    expect((await readGroup(f))!.rev).toBe(rev);
  });
  test('resposta de erro do painel é repassada sem escrever', async () => {
    const { f } = await setup();
    const r = await dispatchGroupOp(op, { folder: async () => f, send: async () => ({ ok: false, error: 'x' }) });
    expect(r).toEqual({ ok: false, error: 'x' });
    expect((await readGroup(f))!.sellers[1].name).toBe('Beto');
  });
  test('sem resposta em 2 s (aqui 30 ms) ou sem receptor, aplica direto na pasta', async () => {
    const { f } = await setup();
    expect(await dispatchGroupOp(op, { folder: async () => f, send: () => new Promise(() => {}), timeoutMs: 30 })).toEqual({ ok: true });
    expect((await readGroup(f))!.sellers[1].name).toBe('Novo');
    expect(await dispatchGroupOp({ t: 'updateSeller', id: 's3', patch: { name: 'Outro' } }, { folder: async () => f, send: async () => { throw new Error('Receiving end does not exist'); } })).toEqual({ ok: true });
    expect((await readGroup(f))!.sellers[1].name).toBe('Outro');
  });
});

test('teto do follow-up por hora: gerente grava no grupo (1 a 30) e cada PC lê do espelho local', async () => {
  const { f, client } = await setup();
  await client.tick();
  expect(await client.applyOp({ t: 'setFollowupCap', perHour: 99 })).toEqual({ ok: true });
  expect((await readGroup(f))!.followupMaxPerHour).toBe(30);
  expect(((await gdb.kv.get('group'))!.value as { followupMaxPerHour?: number }).followupMaxPerHour).toBe(30);
  expect(applyGroupOp((await readGroup(f))!, { t: 'setFollowupCap', perHour: 0 }).followupMaxPerHour).toBe(1);
});
