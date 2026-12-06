// @vitest-environment node
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { NEED_WHATSAPP, dispatchGroupOp } from '../../src/app/groupOp';
import { AtendeAIDb } from '../../src/crm/db';
import { createSyncClient } from '../../src/sync/client';
import { memoryFolder, type FolderLike } from '../../src/sync/folder';
import { OP_IDS_MAX, applyGroupOp, type GroupOp } from '../../src/sync/manage';
import { DEFAULT_PERMS } from '../../src/sync/membership';
import { emptyGroup, initFolder, readGroup, writeGroup, type SharedLead } from '../../src/sync/protocol';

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
  test('outro escritor grava o estado.json durante um tique do painel: a gravação dele e os pedidos aplicados sobrevivem', async () => {
    const { f, client } = await setup();
    await askStage(f);
    let lists = 0;
    let injected = false;
    // O 2º list('pcs') do tique é a leitura dos pedidos: aí outro escritor (versão antiga, cópia restaurada) grava na pasta.
    const slow: FolderLike = {
      ...f,
      readText: (p) => f.readText(p), writeText: (p, t) => f.writeText(p, t), writeBlob: (p, b) => f.writeBlob(p, b), readBlob: (p) => f.readBlob(p), remove: (p) => f.remove(p),
      async list(dir) {
        if (dir === 'pcs' && ++lists === 2 && !injected) {
          injected = true;
          const cur = (await readGroup(f))!;
          await writeGroup(f, { ...applyGroupOp(cur, { t: 'updateSeller', id: 's3', patch: { color: '#abcdef' } }), rev: cur.rev + 1 });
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

describe('edição repetida (opId) e gravação confirmada', () => {
  test('a mesma edição aplicada duas vezes não cria dois vendedores nem duas etapas', () => {
    const g = { ...emptyGroup(), pcs: {} };
    const addS: GroupOp = { t: 'addSeller', name: 'Caio', id: 'x1', opId: 'op1' };
    const addE: GroupOp = { t: 'addStage', name: 'Visita', color: '#123456', mark: 'aberto', id: 'e1', opId: 'op2' };
    const once = applyGroupOp(applyGroupOp(g, addS), addE);
    const twice = applyGroupOp(applyGroupOp(once, addS), addE);
    expect(twice).toBe(once);
    expect(twice.sellers.filter((x) => x.name === 'Caio')).toHaveLength(1);
    expect(twice.funnel!.filter((x) => x.id === 'e1')).toHaveLength(1);
    // Mesmo id com outro opId (página reenviou carimbando de novo): continua um só.
    expect(applyGroupOp(once, { ...addS, opId: 'op3' }).sellers.filter((x) => x.id === 'x1')).toHaveLength(1);
    expect(applyGroupOp(once, { ...addE, opId: 'op4' }).funnel!.filter((x) => x.id === 'e1')).toHaveLength(1);
    // moveStage repetido com o mesmo opId move uma vez só.
    const mv: GroupOp = { t: 'moveStage', id: 'e1', dir: -1, opId: 'op5' };
    const moved = applyGroupOp(once, mv);
    expect(applyGroupOp(moved, mv).funnel).toEqual(moved.funnel);
  });

  test('os opIds guardados ficam limitados aos mais recentes', () => {
    let g = { ...emptyGroup(), pcs: {} };
    for (let i = 0; i < OP_IDS_MAX + 10; i++) g = applyGroupOp(g, { t: 'setFollowupCap', perHour: (i % 30) + 1, opId: `op${i}` });
    expect(g.opIds).toHaveLength(OP_IDS_MAX);
    expect(g.opIds!.at(-1)).toBe(`op${OP_IDS_MAX + 9}`);
  });

  test('painel recebe a mesma edição duas vezes (reenvio depois do prazo): um só vendedor na pasta', async () => {
    const { f, client } = await setup();
    await client.tick();
    const op: GroupOp = { t: 'addSeller', name: 'Caio', id: 'x1', opId: 'op-caio' };
    expect(await client.applyOp(op)).toEqual({ ok: true });
    expect(await client.applyOp(op)).toEqual({ ok: true });
    expect((await readGroup(f))!.sellers.filter((x) => x.name === 'Caio')).toHaveLength(1);
  });

  test('outro escritor grava entre a edição e a gravação do painel: o painel reaplica e só responde ok com a edição na pasta', async () => {
    const { f } = await setup();
    let reads = 0;
    let armed = false;
    const racy: FolderLike = {
      ...f,
      readText: async (p) => {
        if (armed && p === 'gerente/estado.json' && ++reads === 2) {
          // Entre a 1ª leitura (estado mais novo) e a gravação da edição, outro escritor grava a pasta.
          const cur = (await readGroup(f))!;
          await writeGroup(f, { ...applyGroupOp(cur, { t: 'updateSeller', id: 's3', patch: { color: '#abcdef' } }), rev: cur.rev + 5 });
        }
        return f.readText(p);
      },
      writeText: (p, t) => f.writeText(p, t), writeBlob: (p, b) => f.writeBlob(p, b), readBlob: (p) => f.readBlob(p), remove: (p) => f.remove(p), list: (d) => f.list(d),
    };
    const c = createSyncClient({ folder: async () => racy, role: 'gerente', pcId: GPC, sellerId: null, intervalMs: 3000, now: () => new Date(), db: gdb, onState() {}, onStatus() {} });
    await c.tick();
    armed = true;
    expect(await c.applyOp({ t: 'addSeller', name: 'Caio', id: 'x1', opId: 'op-caio' })).toEqual({ ok: true });
    const g = (await readGroup(f))!;
    expect(g.sellers.filter((x) => x.id === 'x1')).toHaveLength(1);
    expect(g.sellers.find((x) => x.id === 's3')!.color).toBe('#abcdef');
    expect(g.opIds).toContain('op-caio');
  });

  test('pasta fora do alcance: responde erro (não ok)', async () => {
    const { f, client } = await setup();
    await client.tick();
    f.offline = true;
    const r = await client.applyOp({ t: 'addSeller', name: 'Caio', id: 'x1', opId: 'op-x' });
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/fora do alcance/);
  });
});

describe('cadastro do gerente como vendedor (a cada tique do painel)', () => {
  test('criado no primeiro tique com o nome da pessoa, uma vez só', async () => {
    const { f } = await setup();
    const c = createSyncClient({ folder: async () => f, role: 'gerente', pcId: GPC, sellerId: null, intervalMs: 3000, now: () => new Date(), db: gdb, userName: async () => 'Lia', onState() {}, onStatus() {} });
    await c.tick(); await c.tick();
    const g = (await readGroup(f))!;
    const lia = g.sellers.filter((x) => x.pcId === GPC);
    expect(lia).toHaveLength(1);
    expect(lia[0].name).toBe('Lia');
    expect(g.pcs[GPC]).toMatchObject({ role: 'gerente', sellerId: lia[0].id });
  });

  test('vaga do gerente apontando para vendedor que não existe (ou sem vendedor) é corrigida no tique seguinte', async () => {
    const { f } = await setup();
    const g0 = (await readGroup(f))!;
    g0.pcs[GPC].sellerId = 'sumiu';
    await writeGroup(f, { ...g0, rev: g0.rev + 1 });
    let name: string | null = null;
    const c = createSyncClient({ folder: async () => f, role: 'gerente', pcId: GPC, sellerId: null, intervalMs: 3000, now: () => new Date(), db: gdb, userName: async () => name, onState() {}, onStatus() {} });
    await c.tick();
    let g = (await readGroup(f))!;
    let me = g.sellers.find((x) => x.pcId === GPC)!;
    expect(me.name).toBe('Gerente');
    expect(g.pcs[GPC].sellerId).toBe(me.id);
    // Desligado de fora (cópia antiga da pasta): o próximo tique liga de novo, sem duplicar.
    g.pcs[GPC].sellerId = null;
    await writeGroup(f, { ...g, rev: g.rev + 1 });
    name = 'Lia';
    await c.tick();
    g = (await readGroup(f))!;
    me = g.sellers.find((x) => x.pcId === GPC)!;
    expect(g.sellers.filter((x) => x.pcId === GPC)).toHaveLength(1);
    expect(g.pcs[GPC].sellerId).toBe(me.id);
  });
});

test('vaga do gerente aponta para vendedor existente sem o PC dele: religa sem criar outro', async () => {
  const { f } = await setup();
  const g0 = (await readGroup(f))!;
  g0.sellers.push({ id: 'g1', name: 'Lia', color: '#333333', pcId: null, absent: false, perms: { ...DEFAULT_PERMS } });
  g0.pcs[GPC].sellerId = 'g1';
  await writeGroup(f, { ...g0, rev: g0.rev + 1 });
  const c = createSyncClient({ folder: async () => f, role: 'gerente', pcId: GPC, sellerId: null, intervalMs: 3000, now: () => new Date(), db: gdb, userName: async () => 'Outro', onState() {}, onStatus() {} });
  await c.tick();
  const g = (await readGroup(f))!;
  expect(g.sellers.filter((x) => x.pcId === GPC).map((x) => x.id)).toEqual(['g1']);
  expect(g.sellers).toHaveLength(3);
  expect(g.pcs[GPC].sellerId).toBe('g1');
});

describe('dispatchGroupOp (a página nunca grava na pasta)', () => {
  const op: GroupOp = { t: 'updateSeller', id: 's3', patch: { name: 'Novo' } };
  test('com painel respondendo: envia a edição com opId', async () => {
    const send = vi.fn(async (_o: GroupOp) => ({ ok: true }));
    expect(await dispatchGroupOp(op, { send })).toEqual({ ok: true });
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ ...op, opId: expect.any(String) }));
  });
  test('resposta de erro do painel é repassada', async () => {
    expect(await dispatchGroupOp(op, { send: async () => ({ ok: false, error: 'x' }) })).toEqual({ ok: false, error: 'x' });
  });
  test('sem receptor ou sem resposta no prazo: pede para abrir o WhatsApp Web e não grava nada', async () => {
    const { f } = await setup();
    const before = JSON.stringify([...f.files]);
    const none = { ok: false, error: NEED_WHATSAPP };
    expect(await dispatchGroupOp(op, { send: () => new Promise(() => {}), timeoutMs: 30 })).toEqual(none);
    expect(await dispatchGroupOp(op, { send: async () => { throw new Error('Receiving end does not exist'); } })).toEqual(none);
    expect(await dispatchGroupOp(op, { send: async () => undefined })).toEqual(none);
    expect(JSON.stringify([...f.files])).toBe(before);
    expect(NEED_WHATSAPP).toBe('Abra o WhatsApp Web neste computador para salvar esta alteração.');
  });
  test('tentar de novo a mesma edição reaproveita ids e opId; depois de confirmada, a próxima é nova', async () => {
    const sent: GroupOp[] = [];
    const add: GroupOp = { t: 'addSeller', name: 'Caio' };
    await dispatchGroupOp(add, { send: async (o) => { sent.push(o); return undefined; } });
    await dispatchGroupOp(add, { send: async (o) => { sent.push(o); return { ok: true }; } });
    await dispatchGroupOp(add, { send: async (o) => { sent.push(o); return { ok: true }; } });
    expect(sent[0]).toMatchObject({ t: 'addSeller', id: expect.any(String), opId: expect.any(String) });
    expect(sent[1]).toEqual(sent[0]);
    expect(sent[2].opId).not.toBe(sent[0].opId);
    expect((sent[2] as { id?: string }).id).not.toBe((sent[0] as { id?: string }).id);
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
