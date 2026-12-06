// @vitest-environment node
// Gerente reinstalado ou em PC novo (pcId novo) na mesma pasta, e restauração de backup do gerente.
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test } from 'vitest';
import { AtendeAIDb } from '../../src/crm/db';
import { createSyncClient, type SyncStatus } from '../../src/sync/client';
import { memoryFolder, type FolderLike } from '../../src/sync/folder';
import { managerSeller } from '../../src/sync/manage';
import { initFolder, readGroup, writeGroup, writePresence, type GroupState, type SharedLead } from '../../src/sync/protocol';
import type { Perms, Seller } from '../../src/shared/types';

const OLD = '00000000-0000-4000-8000-0000000000a1';
const NEW = '00000000-0000-4000-8000-0000000000b2';
const PC2 = '00000000-0000-4000-8000-000000000002';
const NUM = '5531999990000';
const L1 = '5531900000001@c.us';
const INTERVAL = 3000;
const MIN = 60_000;
const tdb = new AtendeAIDb('AtendeAI-takeover');

const seller = (id: string, pcId: string | null, name = id): Seller => ({ id, name, color: '#000', pcId, absent: false, perms: {} as Perms });
const lead = (id: string, o: Partial<SharedLead> = {}): SharedLead => ({
  id, phone: id.split('@')[0], name: 'Cli', ownerId: 's2', provisional: false, stage: 'atendimento', tags: [], noAutomation: false,
  followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [], ...o,
});

/** Pasta montada pelo gerente antigo (OLD): ele, um vendedor e um lead. */
async function oldFolder(): Promise<FolderLike & { files: Map<string, string | Blob> }> {
  const f = memoryFolder();
  await initFolder(f, 'Loja', OLD, NUM);
  const g = (await readGroup(f))!;
  g.sellers = [seller('g1', OLD, 'Lia'), seller('s2', PC2, 'Ana')];
  g.pcs = {
    [OLD]: { sellerId: 'g1', approved: true, role: 'gerente', joinedAt: '2026-01-01T00:00:00Z' },
    [PC2]: { sellerId: 's2', approved: true, role: 'vendedor', joinedAt: '2026-01-01T00:00:00Z' },
  };
  g.distribution = { ...g.distribution, mode: 'roleta', members: ['g1', 's2'] };
  g.leads = { [L1]: lead(L1) };
  g.rev = 10;
  await writeGroup(f, g);
  return f;
}

function newGerente(f: FolderLike, clock: { t: number }, intervalMs = INTERVAL) {
  let status: SyncStatus | null = null;
  const c = createSyncClient({
    folder: async () => f, role: 'gerente', pcId: NEW, sellerId: null, intervalMs, now: () => new Date(clock.t), db: tdb,
    userName: async () => 'Lia', onState() {}, onStatus: (s) => { status = s; },
  });
  return { c, status: () => status! };
}
const oldPresence = (f: FolderLike, at: number, online = true) =>
  writePresence(f, OLD, { sellerId: 'g1', role: 'gerente', online, absent: false, at: new Date(at).toISOString(), version: '1', waNumber: NUM });

beforeEach(async () => { await Promise.all([tdb.leads.clear(), tdb.kv.clear(), tdb.outbox.clear()]); });

describe('gerente reinstalado ou em PC novo', () => {
  test('gerente antigo parado há mais de 5 min: o novo assume a vaga, o vendedor dele e a distribuição', async () => {
    const f = await oldFolder();
    const clock = { t: Date.parse('2026-12-05T12:00:00Z') };
    await oldPresence(f, clock.t - 5 * MIN - 1000, false);
    const { c, status } = newGerente(f, clock);
    c.setWaNumber(NUM);
    await c.tick();
    const g = (await readGroup(f))!;
    expect(g.pcs[OLD]).toBeUndefined();
    expect(g.pcs[NEW]).toMatchObject({ role: 'gerente', approved: true, sellerId: 'g1' });
    expect(Object.values(g.pcs).filter((p) => p.role === 'gerente')).toHaveLength(1);
    expect(g.sellers.find((x) => x.id === 'g1')!.pcId).toBe(NEW);
    expect(managerSeller(g)!.id).toBe('g1');
    expect(g.sellers).toHaveLength(2); // nenhum vendedor fantasma criado
    expect(g.distribution.members).toEqual(['g1', 's2']);
    expect(g.leads[L1].ownerId).toBe('s2');
    expect(status().access).toEqual({ ok: true });
    // Tique seguinte não muda nada.
    const rev = g.rev;
    await c.tick();
    expect((await readGroup(f))!.rev).toBe(rev);
  });

  test('gerente antigo ainda ativo: o novo fica bloqueado ("Já existe um gerente ativo nesta pasta") sem gravar; assume quando o antigo some', async () => {
    const f = await oldFolder();
    const clock = { t: Date.parse('2026-12-05T12:00:00Z') };
    await oldPresence(f, clock.t - 1000);
    const before = (await readGroup(f))!;
    const { c, status } = newGerente(f, clock);
    c.setWaNumber(NUM);
    await c.tick();
    expect(status().access).toEqual({ ok: false, reason: 'gerente_ativo', message: 'Já existe um gerente ativo nesta pasta.' });
    expect(await readGroup(f)).toEqual(before);
    const r = await c.applyOp({ t: 'addSeller', name: 'Caio', id: 'x1', opId: 'op1' });
    expect(r).toEqual({ ok: false, error: 'Já existe um gerente ativo nesta pasta.' });
    await c.distribute(L1, 'Contato novo');
    expect(await readGroup(f)).toEqual(before);
    // Parado há 4 min (bem mais que 3× o intervalo, menos que 5 min): continua bloqueado.
    clock.t += 4 * MIN;
    await c.tick();
    expect(status().access).toMatchObject({ ok: false, reason: 'gerente_ativo' });
    // Parado há mais de 5 min: o novo assume.
    clock.t += 1 * MIN + 1000;
    await c.tick();
    expect(status().access).toEqual({ ok: true });
    const g = (await readGroup(f))!;
    expect(g.pcs[OLD]).toBeUndefined();
    expect(g.pcs[NEW]).toMatchObject({ role: 'gerente', sellerId: 'g1' });
  });

  test('o gerente antigo que volta depois da troca fica bloqueado e não recria a vaga dele', async () => {
    const f = await oldFolder();
    const clock = { t: Date.parse('2026-12-05T12:00:00Z') };
    await oldPresence(f, clock.t - 10 * MIN, false);
    const { c } = newGerente(f, clock);
    c.setWaNumber(NUM);
    await c.tick();
    const after = (await readGroup(f))!;
    const odb = new AtendeAIDb('AtendeAI-takeover-old');
    await Promise.all([odb.leads.clear(), odb.kv.clear()]);
    let st: SyncStatus | null = null;
    const old = createSyncClient({ folder: async () => f, role: 'gerente', pcId: OLD, sellerId: null, intervalMs: INTERVAL, now: () => new Date(clock.t), db: odb, onState() {}, onStatus: (s) => { st = s; } });
    old.setWaNumber(NUM);
    await old.tick();
    expect(st!.access).toMatchObject({ ok: false, reason: 'gerente_ativo' });
    const g = (await readGroup(f))!;
    expect(g.pcs).toEqual(after.pcs);
    expect(g.rev).toBe(after.rev);
  });

  test('edição aplicada antes do primeiro tique não tira a vaga de um gerente vivo', async () => {
    const f = await oldFolder();
    const clock = { t: Date.parse('2026-12-05T12:00:00Z') };
    await oldPresence(f, clock.t - 1000);
    await tdb.kv.put({ key: 'company', value: { number: NUM } }); // número da empresa já conhecido de uma sessão anterior
    const before = (await readGroup(f))!;
    const { c } = newGerente(f, clock);
    const r = c.applyOp({ t: 'addSeller', name: 'Caio', id: 'x1', opId: 'op1' }); // ainda sem nenhuma leitura de presença
    c.setWaNumber(NUM);
    expect(await r).toEqual({ ok: false, error: 'Já existe um gerente ativo nesta pasta.' });
    expect((await readGroup(f))!.pcs).toEqual(before.pcs);
  });

  test.each([
    ['presença de 4 min bloqueia (intervalo 15 s)', 15_000, 4 * MIN, false],
    ['presença de 6 min permite (intervalo 15 s)', 15_000, 6 * MIN, true],
    ['intervalo de 60 s (Drive): 5,5 min ainda bloqueia', 60_000, 5.5 * MIN, false],
    ['intervalo de 60 s (Drive): 6 min e pouco permite', 60_000, 6 * MIN + 1000, true],
  ] as const)('%s', async (_n, interval, age, takes) => {
    const f = await oldFolder();
    const clock = { t: Date.parse('2026-12-05T12:00:00Z') };
    await oldPresence(f, clock.t - age);
    const { c, status } = newGerente(f, clock, interval);
    c.setWaNumber(NUM);
    await c.tick();
    const g = (await readGroup(f))!;
    if (takes) {
      expect(status().access).toEqual({ ok: true });
      expect(g.pcs[OLD]).toBeUndefined();
    } else {
      expect(status().access).toMatchObject({ ok: false, reason: 'gerente_ativo' });
      expect(g.pcs[OLD]).toBeDefined();
    }
  });

  test('número de WhatsApp diferente do da empresa não assume a vaga', async () => {
    const f = await oldFolder();
    const clock = { t: Date.parse('2026-12-05T12:00:00Z') };
    await oldPresence(f, clock.t - 10 * MIN, false);
    const before = (await readGroup(f))!;
    const { c, status } = newGerente(f, clock);
    c.setWaNumber('5531888880000');
    await c.tick();
    expect(status().access).toMatchObject({ ok: false });
    expect(await readGroup(f)).toEqual(before);
  });
});

describe('restaurar backup do gerente', () => {
  async function gerenteSetup() {
    const f = memoryFolder();
    await initFolder(f, 'Loja', OLD);
    const g = (await readGroup(f))!;
    g.sellers = [seller('g1', OLD, 'Lia'), { ...seller('s2', PC2, 'Ana'), perms: { moverFunil: true } as Perms }];
    g.pcs[OLD] = { ...g.pcs[OLD], sellerId: 'g1' };
    g.pcs[PC2] = { sellerId: 's2', approved: true, role: 'vendedor', joinedAt: 'x' };
    g.leads = { [L1]: lead(L1) };
    await writeGroup(f, g);
    const c = createSyncClient({ folder: async () => f, role: 'gerente', pcId: OLD, sellerId: null, intervalMs: INTERVAL, now: () => new Date(), db: tdb, onState() {}, onStatus() {} });
    await c.tick();
    return { f, c };
  }

  test('pedidos do vendedor já respondidos não são reaplicados; vagas, removidos e respostas continuam os atuais', async () => {
    const { f, c } = await gerenteSetup();
    const snapshot: GroupState = structuredClone((await readGroup(f))!); // backup feito agora
    // Depois do backup: o vendedor pede para mudar a etapa (o gerente aplica e responde) e o gerente muda de novo.
    await f.writeText(`pcs/${PC2}/pedidos.json`, JSON.stringify({
      pcId: PC2, seq: 1, items: [{ reqId: 'r1', seq: 1, at: '2026-12-05T10:00:00Z', kind: 'etapa', leadId: L1, stage: 'concluido' }],
    }));
    await c.tick();
    let g = (await readGroup(f))!;
    expect(g.leads[L1].stage).toBe('concluido');
    expect(g.acks[PC2].lastReqSeq).toBe(1);
    const PC3 = '00000000-0000-4000-8000-000000000003';
    g.removed = { [PC3]: '2026-12-05T11:00:00Z' };
    await writeGroup(f, { ...g, rev: g.rev + 1 });
    await c.tick();

    expect(await c.applyOp({ t: 'replaceGroup', state: snapshot, opId: 'restore-1' })).toEqual({ ok: true });
    await c.tick(); await c.tick();
    g = (await readGroup(f))!;
    expect(g.leads[L1].stage).toBe('atendimento'); // o do backup; o pedido r1 não voltou a valer
    expect(g.acks[PC2].lastReqSeq).toBe(1);
    expect(g.acks[PC2].results.r1).toEqual({ ok: true });
    expect(g.removed).toEqual({ [PC3]: '2026-12-05T11:00:00Z' });
    expect(Object.keys(g.pcs).sort()).toEqual([OLD, PC2].sort());
  });

  test('backup do gerente restaurado num PC novo: o vendedor do gerente no backup passa a ser o do PC atual', async () => {
    const { f } = await gerenteSetup();
    const snapshot: GroupState = structuredClone((await readGroup(f))!);
    // PC novo assumiu (gerente antigo sumiu) e ainda não tinha o vendedor dele.
    const g0 = (await readGroup(f))!;
    delete g0.pcs[OLD];
    g0.pcs[NEW] = { sellerId: 'gx', approved: true, role: 'gerente', joinedAt: 'x' };
    g0.sellers = [...g0.sellers.filter((x) => x.id !== 'g1'), seller('gx', NEW, 'Lia (novo)')];
    await writeGroup(f, { ...g0, rev: g0.rev + 1 });
    const ndb = new AtendeAIDb('AtendeAI-takeover-restore');
    await Promise.all([ndb.leads.clear(), ndb.kv.clear()]);
    const c = createSyncClient({ folder: async () => f, role: 'gerente', pcId: NEW, sellerId: null, intervalMs: INTERVAL, now: () => new Date(), db: ndb, onState() {}, onStatus() {} });
    await c.tick();
    expect(await c.applyOp({ t: 'replaceGroup', state: snapshot, opId: 'restore-2' })).toEqual({ ok: true });
    await c.tick();
    const g = (await readGroup(f))!;
    expect(g.pcs[OLD]).toBeUndefined();
    expect(g.pcs[NEW]).toMatchObject({ role: 'gerente', sellerId: 'g1' });
    expect(g.sellers.find((x) => x.id === 'g1')!.pcId).toBe(NEW);
    expect(managerSeller(g)!.id).toBe('g1');
    expect(Object.values(g.pcs).filter((p) => p.role === 'gerente')).toHaveLength(1);
  });
});
