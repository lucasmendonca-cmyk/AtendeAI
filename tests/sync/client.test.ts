// @vitest-environment node
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { AtendeAIDb, db } from '../../src/crm/db';
import { memoryFolder, type FolderLike } from '../../src/sync/folder';
import {
  createSyncClient, distributeWithoutFolder, FolderPermissionError, markProvisional, syncInterval, type SyncResult, type SyncStatus,
} from '../../src/sync/client';
import {
  emptyGroup, readGroup, readRequests, writeGroup, writePresence, type GroupState, type SharedLead,
} from '../../src/sync/protocol';
import type { DistributionConfig, Perms, Role, Seller } from '../../src/shared/types';

const GPC = '00000000-0000-4000-8000-000000000001';
const PC2 = '00000000-0000-4000-8000-000000000002';
const PC3 = '00000000-0000-4000-8000-000000000003';
const L1 = '5531900000001@c.us';
const L9 = '5531900000009@c.us';
const INTERVAL = 3000;

const all: Perms = { transferir: true, moverFunil: true, pegarFila: true, verOutros: false, etiquetas: true, importarCsv: true, dashProprio: true, dashGeral: false, distribuir: false };
const mkSeller = (id: string, pcId: string | null, name = id): Seller => ({ id, name, color: '#000', pcId, absent: false, perms: all });
const lead = (id: string, o: Partial<SharedLead> = {}): SharedLead => ({
  id, phone: id.split('@')[0], name: 'x', ownerId: null, provisional: false, stage: 'novo', tags: [], noAutomation: false,
  followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [], ...o,
});

const gerenteDb = new AtendeAIDb('AtendeAI-gerente-teste');

function wrap(role: Role, folder: () => Promise<FolderLike | null>, pcId: string, sellerId: string | null, localDb: AtendeAIDb) {
  let state: GroupState | null = null;
  let status: SyncStatus | null = null;
  const results: SyncResult[] = [];
  const c = createSyncClient({
    folder, role, pcId, sellerId, intervalMs: INTERVAL, now: () => new Date(), db: localDb,
    onState: (s) => { state = s; }, onStatus: (s) => { status = s; }, onResult: (r) => { results.push(r); },
  });
  return { ...c, state: () => state!, status: () => status!, results };
}

async function setup(f: FolderLike, o: { dist?: Partial<DistributionConfig>; leads?: SharedLead[]; sellers?: Seller[] } = {}) {
  const s = emptyGroup();
  s.sellers = o.sellers ?? [mkSeller('g1', GPC), mkSeller('s2', PC2), mkSeller('s3', PC3, 'Fulano')];
  s.distribution = { ...s.distribution, ...o.dist };
  s.leads = Object.fromEntries((o.leads ?? []).map((l) => [l.id, l]));
  s.pcs = Object.fromEntries(s.sellers.filter((x) => x.pcId).map((x) => [x.pcId!, {
    sellerId: x.id, approved: true, role: x.pcId === GPC ? 'gerente' as const : 'vendedor' as const, joinedAt: '2026-01-01T00:00:00Z',
  }]));
  await writeGroup(f, s);
}
const mgr = (f: FolderLike) => wrap('gerente', async () => f, GPC, 'g1', gerenteDb);
const seller = (f: FolderLike, pcId: string, sellerId: string) => wrap('vendedor', async () => f, pcId, sellerId, db);

beforeEach(async () => {
  await Promise.all([db, gerenteDb].flatMap((d) => [d.leads.clear(), d.outbox.clear(), d.kv.clear()]));
});
afterEach(() => { vi.useRealTimers(); });

describe('sync client', () => {
  test('gerente + 1 vendedor: lead da roleta aparece para o vendedor certo', async () => {
    const f = memoryFolder();
    await setup(f, { dist: { mode: 'roleta', members: ['s2'] } });
    const g = mgr(f); const v = seller(f, PC2, 's2');
    await v.tick(); // presença do vendedor (sem presença ninguém recebe)
    await g.distribute(L1, 'Pediu atendente'); await g.tick(); await v.tick();
    expect(v.state().leads[L1].ownerId).toBe('s2');
    expect((await db.leads.get(L1))?.ownerId).toBe('s2');
    expect(v.state().leads[L1].history.at(-1)).toMatchObject({ type: 'atribuido', to: 's2', reason: 'Pediu atendente' });
  });

  test('pasta offline: pedido vai para outbox e é entregue quando volta', async () => {
    const f = memoryFolder(); await setup(f);
    const v = seller(f, PC2, 's2'); f.offline = true;
    await v.request({ kind: 'etapa', leadId: L1, stage: 'aguardando' });
    await v.tick(); expect(v.status().folder).toBe('offline'); expect(await db.outbox.count()).toBe(1);
    expect(v.status().pendingLocal).toBe(1);
    f.offline = false; await v.tick();
    expect((await readRequests(f, PC2)).items).toHaveLength(1);
    // Entregue: a linha fica marcada até o gerente responder.
    expect(await db.outbox.filter((r) => !r.sent).count()).toBe(0);
    expect(v.status()).toMatchObject({ folder: 'ok', pendingLocal: 0 });
    await mgr(f).tick(); await v.tick();
    expect(await db.outbox.count()).toBe(0);
  });

  test('outbox esvaziado em ordem e sem duplicar', async () => {
    const f = memoryFolder(); await setup(f);
    const v = seller(f, PC2, 's2'); f.offline = true;
    const a = await v.request({ kind: 'nova_etiqueta', tag: 'a' });
    const b = await v.request({ kind: 'nova_etiqueta', tag: 'b' });
    const c = await v.request({ kind: 'nova_etiqueta', tag: 'c' });
    f.offline = false; await v.tick(); await v.tick();
    const items = (await readRequests(f, PC2)).items;
    expect(items.map((i) => i.reqId)).toEqual([a, b, c]);
    expect(items.map((i) => i.seq)).toEqual([1, 2, 3]);
  });

  test('gerente parado: vendedor vê "gerente offline" e pega como provisório', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const f = memoryFolder(); await setup(f);
    const g = mgr(f); const v = seller(f, PC2, 's2');
    await g.tick(); await v.tick();
    expect(v.status().managerOnline).toBe(true);
    vi.advanceTimersByTime(60_000); await v.tick();
    expect(v.status().managerOnline).toBe(false);
    await v.request({ kind: 'provisorio', leadId: L9 });
    await g.tick(); await v.tick();
    expect(v.status().managerOnline).toBe(true);
    expect(v.state().leads[L9]).toMatchObject({ ownerId: 's2', provisional: false });
  });

  test('presença do gerente vale até 3×intervalo + 10 s', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const f = memoryFolder(); await setup(f);
    const g = mgr(f); const v = seller(f, PC2, 's2');
    await g.tick();
    vi.advanceTimersByTime(3 * INTERVAL + 10_000); await v.tick();
    expect(v.status().managerOnline).toBe(true);
    vi.advanceTimersByTime(1); await v.tick();
    expect(v.status().managerOnline).toBe(false);
  });

  test('resultado recusado volta para o painel com o nome do dono', async () => {
    const f = memoryFolder(); await setup(f, { leads: [lead(L1, { ownerId: 's3' })] });
    const g = mgr(f); const v = seller(f, PC2, 's2');
    const reqId = await v.request({ kind: 'pegar', leadId: L1 });
    await g.tick(); await v.tick();
    expect(v.results).toEqual([{ reqId, ok: false, message: 'Lead já atribuído a Fulano' }]);
    await v.tick();
    expect(v.results).toHaveLength(1);
  });

  test('sem permissão na pasta: status sem_permissao e pedido guardado', async () => {
    const v = wrap('vendedor', async () => { throw new FolderPermissionError(); }, PC2, 's2', db);
    await v.request({ kind: 'nova_etiqueta', tag: 'x' });
    await v.tick();
    expect(v.status().folder).toBe('sem_permissao');
    expect(await db.outbox.count()).toBe(1);
    const n = wrap('vendedor', async () => null, PC2, 's2', db);
    await n.tick();
    expect(n.status().folder).toBe('sem_pasta');
  });

  test('vendedor espelha o estado no banco e preserva campos locais', async () => {
    const f = memoryFolder(); await setup(f, { leads: [lead(L1, { ownerId: 's2', stage: 'atendimento' })] });
    await db.leads.put({ ...lead(L1), botActive: true });
    const v = seller(f, PC2, 's2');
    await v.tick();
    expect(await db.leads.get(L1)).toMatchObject({ ownerId: 's2', stage: 'atendimento', botActive: true });
    expect((await db.kv.get('group'))?.value).toMatchObject({ sellers: expect.any(Array), tags: [], distribution: expect.any(Object) });
  });

  test('mudança otimista do vendedor não é desfeita enquanto o pedido está pendente', async () => {
    const f = memoryFolder(); await setup(f, { leads: [lead(L1, { ownerId: 's2' })] });
    const g = mgr(f); const v = seller(f, PC2, 's2');
    await v.tick();
    await db.leads.update(L1, { stage: 'aguardando' }); // o painel atualiza na hora
    await v.request({ kind: 'etapa', leadId: L1, stage: 'aguardando' });
    await v.tick();
    expect((await db.leads.get(L1))?.stage).toBe('aguardando');
    await g.tick(); await v.tick();
    expect(v.state().leads[L1].stage).toBe('aguardando');
    expect((await db.leads.get(L1))?.stage).toBe('aguardando');
  });

  test('gerente ignora pastas em pcs/ que não são de PC', async () => {
    const f = memoryFolder(); await setup(f, { sellers: [mkSeller('g1', GPC), mkSeller('s2', 'pc2')] });
    f.files.set('pcs/desktop.ini', 'x');
    await writePresence(f, 'pc2', { sellerId: 's2', role: 'vendedor', online: true, absent: false, at: new Date().toISOString(), version: '1' });
    f.files.set('pcs/pc2/pedidos.json', JSON.stringify({ pcId: 'pc2', seq: 1, items: [{ reqId: 'r1', seq: 1, at: new Date().toISOString(), kind: 'nova_etiqueta', tag: 'z' }] }));
    const g = mgr(f);
    await g.tick();
    expect(g.state().tags).toEqual([]);
    expect(g.status().folder).toBe('ok');
  });

  test('gerente leva as alterações locais (bot e painel) para o estado', async () => {
    const f = memoryFolder(); await setup(f);
    const g = mgr(f);
    await gerenteDb.leads.put({ ...lead(L1, { stage: 'atendimento', tags: ['vip'] }), botActive: true });
    await g.tick();
    const s = await readGroup(f);
    expect(s!.leads[L1]).toMatchObject({ stage: 'atendimento', tags: ['vip'] });
    expect(s!.leads[L1]).not.toHaveProperty('botActive');
    const rev = s!.rev;
    await g.tick();
    expect((await readGroup(f))!.rev).toBe(rev);
  });

  test('gerente: lead local numa etapa que não existe no funil entra na primeira etapa (nunca etapa órfã)', async () => {
    const f = memoryFolder(); await setup(f, { leads: [lead(L1, { stage: 'aguardando', ownerId: 's2' })] });
    const g = mgr(f);
    await g.tick();
    await gerenteDb.leads.update(L1, { stage: 'etapa-apagada', tags: ['vip'] });
    await g.tick();
    expect((await readGroup(f))!.leads[L1]).toMatchObject({ stage: 'novo', tags: ['vip'] });
    expect((await gerenteDb.leads.get(L1))!.stage).toBe('novo');
    const rev = (await readGroup(f))!.rev;
    await g.tick();
    expect((await readGroup(f))!.rev).toBe(rev);
  });

  test('licença bloqueada: presença sai como offline e a distribuição pula o PC (roleta e cliente que volta)', async () => {
    const f = memoryFolder();
    await setup(f, { dist: { mode: 'roleta', members: ['s2', 's3'] }, leads: [lead(L9, { ownerId: 's2', stage: 'concluido' })] });
    let blocked = true;
    const v = createSyncClient({
      folder: async () => f, role: 'vendedor', pcId: PC2, sellerId: 's2', intervalMs: INTERVAL, now: () => new Date(), db,
      license: async () => ({ expires: '2026-11-01', state: blocked ? 'vencida' : 'paga', blocked }), onState() {}, onStatus() {},
    });
    const v3 = seller(f, PC3, 's3');
    await v.tick(); await v3.tick();
    expect(JSON.parse(f.files.get(`pcs/${PC2}/presenca.json`) as string).online).toBe(false);
    const g = mgr(f);
    await g.distribute(L1, 'Contato novo');
    await g.distribute(L9, 'Voltou');
    expect((await readGroup(f))!.leads[L1].ownerId).toBe('s3');
    expect((await readGroup(f))!.leads[L9].ownerId).toBe('s3');
    // Licença renovada: volta a receber.
    blocked = false;
    await v.tick();
    expect(JSON.parse(f.files.get(`pcs/${PC2}/presenca.json`) as string).online).toBe(true);
    const L2 = '5531900000002@c.us';
    await g.distribute(L2, 'Contato novo');
    expect((await readGroup(f))!.leads[L2].ownerId).toBe('s2');
  });

  test('gerente com pasta offline continua distribuindo e grava quando volta', async () => {
    const f = memoryFolder(); await setup(f, { dist: { mode: 'roleta', members: ['s2'] } });
    const g = mgr(f); const v = seller(f, PC2, 's2');
    await v.tick(); await g.tick();
    f.offline = true;
    await g.distribute(L1, 'Pediu atendente');
    await g.tick();
    expect(g.status().folder).toBe('offline');
    expect(g.state().leads[L1].ownerId).toBe('s2');
    expect((await gerenteDb.leads.get(L1))?.ownerId).toBe('s2');
    f.offline = false; await g.tick();
    expect((await readGroup(f))!.leads[L1].ownerId).toBe('s2');
  });

  test('gerente aplica as próprias alterações direto pelo request()', async () => {
    const f = memoryFolder(); await setup(f, { leads: [lead(L1, { ownerId: 's2' })] });
    const g = mgr(f);
    await g.tick();
    await g.request({ kind: 'transferir', leadId: L1, to: 's3' });
    expect((await readGroup(f))!.leads[L1].ownerId).toBe('s3');
    expect((await gerenteDb.leads.get(L1))?.ownerId).toBe('s3');
  });

  test('start/stop: tique periódico e presença offline ao parar', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    const f = memoryFolder(); await setup(f);
    const v = seller(f, PC2, 's2');
    v.start();
    await vi.waitFor(() => expect(f.files.has(`pcs/${PC2}/presenca.json`)).toBe(true));
    f.files.delete(`pcs/${PC2}/presenca.json`);
    vi.advanceTimersByTime(INTERVAL);
    await vi.waitFor(() => expect(f.files.has(`pcs/${PC2}/presenca.json`)).toBe(true));
    v.stop();
    await vi.waitFor(() => expect(JSON.parse(f.files.get(`pcs/${PC2}/presenca.json`) as string).online).toBe(false));
  });
});

describe('distributeWithoutFolder', () => {
  test('só o gerente atende quando managerServes', () => {
    expect(distributeWithoutFolder({ sellerId: 'g1', managerServes: true })).toBe('g1');
    expect(distributeWithoutFolder({ sellerId: 'g1', managerServes: false })).toBeNull();
    expect(distributeWithoutFolder({ sellerId: null, managerServes: true })).toBeNull();
  });
});

describe('markProvisional', () => {
  beforeEach(async () => { await db.leads.clear(); });
  test('contato sem dono vira provisório; com dono não muda; grupo ignorado', async () => {
    await markProvisional(L9, 'Ana');
    expect(await db.leads.get(L9)).toMatchObject({ name: 'Ana', ownerId: null, provisional: true, botActive: false });
    await db.leads.put({ ...lead(L1, { ownerId: 's3' }), botActive: false });
    await markProvisional(L1, 'Bia');
    expect(await db.leads.get(L1)).toMatchObject({ ownerId: 's3', provisional: false });
    await markProvisional('123@g.us', 'Grupo');
    expect(await db.leads.get('123@g.us')).toBeUndefined();
  });
});

describe('sync client — revisão', () => {
  const L2 = '5531900000002@c.us';

  test('gerente com pasta offline: edição local depois de distribuir sobrevive à reconexão', async () => {
    const f = memoryFolder(); await setup(f, { dist: { mode: 'roleta', members: ['s2'] }, leads: [lead(L2)] });
    const g = mgr(f); const v = seller(f, PC2, 's2');
    await v.tick(); await g.tick();
    f.offline = true;
    await g.distribute(L1, 'Pediu atendente');
    await gerenteDb.leads.update(L2, { stage: 'aguardando' });
    await g.tick(); await g.tick();
    expect((await gerenteDb.leads.get(L2))?.stage).toBe('aguardando');
    f.offline = false; await g.tick();
    expect((await gerenteDb.leads.get(L2))?.stage).toBe('aguardando');
    const s = (await readGroup(f))!;
    expect(s.leads[L2].stage).toBe('aguardando');
    expect(s.leads[L1].ownerId).toBe('s2');
  });

  test('edição local durante a leitura dos pedidos não é desfeita', async () => {
    const mem = memoryFolder();
    await setup(mem, { leads: [lead(L1, { ownerId: 's2' }), lead(L2, { ownerId: 's2' })] });
    let hook: (() => Promise<void>) | null = null;
    const f: FolderLike = {
      ...mem,
      readText: async (p) => {
        if (hook && p.endsWith('pedidos.json')) { const h = hook; hook = null; await h(); }
        return mem.readText(p);
      },
    };
    const g = mgr(f); const v = seller(mem, PC2, 's2');
    await g.tick();
    await v.request({ kind: 'etapa', leadId: L1, stage: 'aguardando' });
    hook = async () => {
      await gerenteDb.leads.update(L2, { stage: 'perdido' });
      await gerenteDb.leads.update(L1, { tags: ['vip'] }); // mesmo lead do pedido, campo diferente
    };
    await g.tick();
    expect((await gerenteDb.leads.get(L2))?.stage).toBe('perdido');
    expect(await gerenteDb.leads.get(L1)).toMatchObject({ stage: 'aguardando', tags: ['vip'] });
    await g.tick();
    const s = (await readGroup(mem))!;
    expect(s.leads[L2].stage).toBe('perdido');
    expect(s.leads[L1]).toMatchObject({ stage: 'aguardando', tags: ['vip'] });
  });

  test('gerente novo, pasta offline ao abrir: lead criado aqui entra inteiro no estado da pasta', async () => {
    const f = memoryFolder(); await setup(f, { leads: [lead(L1, { ownerId: 's2' })] });
    f.offline = true;
    const g = mgr(f);
    await g.tick();
    await gerenteDb.leads.put({ ...lead(L2, { stage: 'atendimento' }), botActive: false });
    await g.tick();
    f.offline = false; await g.tick();
    const s = (await readGroup(f))!;
    expect(s.leads[L2].stage).toBe('atendimento');
    expect(s.leads[L1].ownerId).toBe('s2');
    expect((await gerenteDb.leads.get(L1))?.ownerId).toBe('s2');
    expect(s.sellers.map((x) => x.id)).toEqual(['g1', 's2', 's3']);
  });

  test('pedido entregue sobrevive a recarregar o painel e a recusa ainda aparece', async () => {
    const f = memoryFolder(); await setup(f, { leads: [lead(L1, { ownerId: 's3' })] });
    const v1 = seller(f, PC2, 's2');
    const reqId = await v1.request({ kind: 'pegar', leadId: L1 });
    expect((await readRequests(f, PC2)).items).toHaveLength(1);
    const v2 = seller(f, PC2, 's2'); // painel recarregado
    await mgr(f).tick(); await v2.tick();
    expect(v2.results).toEqual([{ reqId, ok: false, message: 'Lead já atribuído a Fulano' }]);
    expect(await db.outbox.count()).toBe(0);
  });

  test('vendedor só avisa o painel quando o rev muda ou um pedido é respondido', async () => {
    const f = memoryFolder(); await setup(f);
    let n = 0;
    const v = createSyncClient({
      folder: async () => f, role: 'vendedor', pcId: PC2, sellerId: 's2', intervalMs: INTERVAL, now: () => new Date(), db,
      onState: () => { n++; }, onStatus: () => {},
    });
    await v.tick(); expect(n).toBe(1);
    await v.tick(); expect(n).toBe(1);
    await v.request({ kind: 'nova_etiqueta', tag: 'x' });
    await mgr(f).tick(); await v.tick(); expect(n).toBe(2);
    await v.tick(); expect(n).toBe(2);
  });
});

test('intervalo vem das configurações (padrão 3 s)', () => {
  expect(syncInterval(undefined)).toBe(3000);
  expect(syncInterval({ syncIntervalMs: 15_000 })).toBe(15_000);
  expect(syncInterval({ syncIntervalMs: 10 })).toBe(3000);
  expect(syncInterval({ syncIntervalMs: '5000' })).toBe(3000);
});

describe('sync client — reconciliação do gerente (baseRev/dirtyLeads)', () => {
  const L2 = '5531900000002@c.us';
  const L3 = '5531900000003@c.us';
  const L4 = '5531900000004@c.us'; // só existe neste PC
  const folderWithState = async (rev = 2) => {
    const f = memoryFolder();
    await setup(f, { leads: [lead(L1, { ownerId: 's2' }), lead(L2), lead(L3, { ownerId: 's3', stage: 'concluido' })] });
    const s = (await readGroup(f))!; s.rev = rev; await writeGroup(f, s);
    return f;
  };

  test('gerente novo offline, duas edições em tiques diferentes: a pasta mantém vendedores e leads dela', async () => {
    const f = await folderWithState(0); f.offline = true; // pasta recém-preparada: rev 0
    const g = mgr(f);
    await g.tick();
    await gerenteDb.leads.put({ ...lead(L4, { stage: 'atendimento' }), botActive: false });
    await g.tick();
    await gerenteDb.leads.update(L4, { tags: ['vip'] });
    await g.tick(); await g.tick();
    f.offline = false; await g.tick();
    const s = (await readGroup(f))!;
    expect(s.sellers.map((x) => x.id)).toEqual(['g1', 's2', 's3']);
    expect(s.leads[L1].ownerId).toBe('s2');
    expect(s.leads[L3]).toMatchObject({ ownerId: 's3', stage: 'concluido' });
    expect(s.leads[L4]).toMatchObject({ stage: 'atendimento', tags: ['vip'] });
    expect(s.rev).toBeGreaterThan(0);
    expect((await gerenteDb.leads.get(L1))?.ownerId).toBe('s2');
  });

  test('o mesmo com o painel recarregado entre a edição e a reconexão', async () => {
    const f = await folderWithState(); f.offline = true;
    const g1 = mgr(f);
    await g1.tick();
    await gerenteDb.leads.put({ ...lead(L4, { stage: 'atendimento' }), botActive: false });
    await g1.tick(); await g1.tick();
    const g2 = mgr(f); // painel recarregado
    await g2.tick();
    f.offline = false; await g2.tick();
    const s = (await readGroup(f))!;
    expect(s.sellers.map((x) => x.id)).toEqual(['g1', 's2', 's3']);
    expect(s.leads[L1].ownerId).toBe('s2');
    expect(s.leads[L4].stage).toBe('atendimento');
    expect((await gerenteDb.leads.get(L4))?.stage).toBe('atendimento');
    expect(g2.status().pendingLocal).toBe(0);
  });

  test('gerente já sincronizado: edição offline continua depois de reconectar e recarregar', async () => {
    const f = await folderWithState();
    const g1 = mgr(f);
    await g1.tick();
    f.offline = true;
    await gerenteDb.leads.update(L2, { stage: 'perdido' });
    await g1.tick(); await g1.tick();
    expect(g1.status().pendingLocal).toBe(1);
    const g2 = mgr(f);
    f.offline = false; await g2.tick();
    const s = (await readGroup(f))!;
    expect(s.leads[L2].stage).toBe('perdido');
    expect(s.leads[L1].ownerId).toBe('s2');
    expect(s.sellers).toHaveLength(3);
    const rev = s.rev;
    await g2.tick();
    expect((await readGroup(f))!.rev).toBe(rev);
  });

  test('histórico de lead sujo é unido com o da pasta', async () => {
    const f = await folderWithState();
    const g = mgr(f);
    await g.tick();
    const s = (await readGroup(f))!;
    s.leads[L2].history = [{ at: '2026-11-01T00:00:00Z', type: 'atribuido', from: null, to: 's2' }];
    s.rev += 5; await writeGroup(f, s); // pasta à frente (ex.: banco restaurado)
    await gerenteDb.leads.update(L2, { history: [{ at: '2026-11-02T00:00:00Z', type: 'etapa', from: 'novo', to: 'perdido' }], stage: 'perdido' });
    await g.tick();
    const out = (await readGroup(f))!.leads[L2];
    expect(out.stage).toBe('perdido');
    expect(out.history.map((e) => e.type)).toEqual(['atribuido', 'etapa']);
  });
});

describe('sync client — gerente que nunca sincronizou (atividade x dados da pasta)', () => {
  test('mensagem offline cria lead em branco; na reconexão a pasta mantém dono/etapa/etiquetas e ganha a atividade', async () => {
    const f = memoryFolder();
    await setup(f, { leads: [lead(L1, { ownerId: 's2', stage: 'atendimento', tags: ['vip'], name: 'Ana', lastInboundAt: '2026-11-01T10:00:00.000Z' })] });
    f.offline = true;
    const g = mgr(f);
    await g.tick();
    // O runner cria o lead (em branco) ao receber a mensagem.
    await gerenteDb.leads.put({ ...lead(L1, { name: '', lastInboundAt: '2026-11-20T10:00:00.000Z' }), botActive: false });
    await g.tick();
    f.offline = false; await g.tick();
    const s = (await readGroup(f))!;
    expect(s.leads[L1]).toMatchObject({ ownerId: 's2', stage: 'atendimento', tags: ['vip'], name: 'Ana', lastInboundAt: '2026-11-20T10:00:00.000Z' });
    expect(await gerenteDb.leads.get(L1)).toMatchObject({ ownerId: 's2', stage: 'atendimento', tags: ['vip'] });
  });

  test('edição seguida de recarregar (sem tique) chega à pasta no próximo tique', async () => {
    const f = memoryFolder(); await setup(f, { leads: [lead(L1, { ownerId: 's2' })] });
    const g1 = mgr(f);
    await g1.tick();
    await gerenteDb.leads.update(L1, { stage: 'perdido' });
    const g2 = mgr(f); // recarregou antes de qualquer tique
    await g2.tick();
    expect((await readGroup(f))!.leads[L1].stage).toBe('perdido');
  });
});
