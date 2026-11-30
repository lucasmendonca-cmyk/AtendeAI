// @vitest-environment node
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test } from 'vitest';
import { AtendeAIDb, db } from '../../src/crm/db';
import { createSyncClient, type SyncResult, type SyncStatus } from '../../src/sync/client';
import { memoryFolder, type FolderLike } from '../../src/sync/folder';
import { removePc } from '../../src/sync/membership';
import { initFolder, readCompanyNumber, readGroup, readPresences, readRequests, writeGroup, type GroupState } from '../../src/sync/protocol';
import type { Role } from '../../src/shared/types';

const GPC = '00000000-0000-4000-8000-000000000001';
const PCS = [2, 3, 4, 5].map((n) => `00000000-0000-4000-8000-00000000000${n}`);
const NUM = '5531900001234';
const L1 = '5531900000001@c.us';
const gerenteDb = new AtendeAIDb('AtendeAI-membership-gerente');
const vendDbs = PCS.map((_, i) => new AtendeAIDb(`AtendeAI-membership-v${i}`));

function wrap(role: Role, f: FolderLike, pcId: string, localDb: AtendeAIDb, name: string | null = 'Ana') {
  let state: GroupState | null = null;
  let status: SyncStatus | null = null;
  const results: SyncResult[] = [];
  const c = createSyncClient({
    folder: async () => f, role, pcId, sellerId: null, intervalMs: 3000, now: () => new Date(), db: localDb,
    identity: async () => (name ? { name, machineKey: 'KEY-' + pcId.slice(-1) } : null),
    onState: (s) => { state = s; }, onStatus: (s) => { status = s; }, onResult: (r) => { results.push(r); },
  });
  return { ...c, state: () => state!, status: () => status!, results };
}

beforeEach(async () => {
  await Promise.all([db, gerenteDb, ...vendDbs].flatMap((d) => [d.leads.clear(), d.outbox.clear(), d.kv.clear()]));
});

describe('vagas e número da empresa no client', () => {
  test('vendedor pede entrada uma vez, o gerente admite e o vendedor aprende o seu sellerId', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', GPC, NUM);
    const g = wrap('gerente', f, GPC, gerenteDb);
    g.setWaNumber(NUM);
    const v = wrap('vendedor', f, PCS[0], vendDbs[0]);
    v.setWaNumber(NUM);
    await v.tick();
    expect(v.status().access).toMatchObject({ ok: false, reason: 'aguardando_aprovacao' });
    const entrada = JSON.parse(f.files.get(`pcs/${PCS[0]}/entrada.json`) as string);
    expect(entrada).toMatchObject({ name: 'Ana', machineKey: 'KEY-2', waNumber: NUM });
    await g.tick(); await v.tick();
    const st = (await readGroup(f))!;
    const sid = st.pcs[PCS[0]].sellerId!;
    expect(st.sellers.find((x) => x.id === sid)).toMatchObject({ name: 'Ana', pcId: PCS[0] });
    expect(st.pcs[GPC]).toMatchObject({ approved: true, role: 'gerente' });
    expect(v.status().access).toEqual({ ok: true });
    expect((await vendDbs[0].kv.get('settings'))?.value).toMatchObject({ sellerId: sid });
    // O pedido não é repetido a cada tique.
    const at = entrada.at;
    await v.tick();
    expect(JSON.parse(f.files.get(`pcs/${PCS[0]}/entrada.json`) as string).at).toBe(at);
  });

  test('5º PC fica pendente (grupo cheio), sem ler leads nem mandar pedidos; vaga liberada o admite', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', GPC, NUM);
    const g = wrap('gerente', f, GPC, gerenteDb); g.setWaNumber(NUM);
    const vs = PCS.map((pc, i) => { const v = wrap('vendedor', f, pc, vendDbs[i]); v.setWaNumber(NUM); return v; });
    for (const v of vs) { await v.tick(); await new Promise((r) => setTimeout(r, 2)); }
    await g.tick();
    for (const v of vs) await v.tick();
    const st = (await readGroup(f))!;
    expect(Object.values(st.pcs).filter((p) => p.approved)).toHaveLength(4);
    const last = vs[3];
    expect(last.status().access).toMatchObject({ ok: false, reason: 'grupo_cheio' });
    // Lead no estado: o PC pendente não o recebe e o pedido é recusado sem ir para a pasta.
    await writeGroup(f, { ...(await readGroup(f))!, leads: { [L1]: { id: L1, phone: '1', name: 'x', ownerId: null, provisional: false, stage: 'novo', tags: [], noAutomation: false, followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [] } } });
    await last.tick();
    expect(await vendDbs[3].leads.count()).toBe(0);
    expect(await last.request({ kind: 'pegar', leadId: L1 })).toBe('');
    expect(last.results.at(-1)).toMatchObject({ ok: false, message: 'Grupo completo (4 de 4). Peça ao gerente para liberar uma vaga.' });
    expect((await readRequests(f, PCS[3])).items).toHaveLength(0);
  });

  test('número diferente: vendedor não lê leads nem pede; presença leva o número do WhatsApp', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', GPC, NUM);
    const g = wrap('gerente', f, GPC, gerenteDb); g.setWaNumber(NUM);
    const v = wrap('vendedor', f, PCS[0], vendDbs[0]);
    v.setWaNumber(NUM); await v.tick(); await g.tick(); await v.tick();
    expect(v.status().access).toEqual({ ok: true });
    v.setWaNumber('5531997980757'); await v.tick();
    expect(v.status().access).toMatchObject({ ok: false, reason: 'numero_diferente' });
    expect(await v.request({ kind: 'nova_etiqueta', tag: 'x' })).toBe('');
    expect((await readRequests(f, PCS[0])).items).toHaveLength(0);
    expect((await readPresences(f))[PCS[0]].waNumber).toBe('5531997980757');
  });

  test('gerente: sem número da empresa o primeiro wa:me vira o número; número diferente pausa e só troca ao confirmar', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', GPC);
    expect(await readCompanyNumber(f)).toBeNull();
    const g = wrap('gerente', f, GPC, gerenteDb);
    g.setWaNumber(NUM); await g.tick();
    expect(await readCompanyNumber(f)).toBe(NUM);
    expect(g.status().access).toEqual({ ok: true });

    const outro = '5531997980757';
    const v = wrap('vendedor', f, PCS[0], vendDbs[0]); v.setWaNumber(NUM);
    await v.tick();
    g.setWaNumber(outro); await g.tick();
    expect(g.status().access).toMatchObject({ ok: false, reason: 'numero_diferente' });
    // Pausado: não admite PCs nem distribui.
    expect((await readGroup(f))!.pcs[PCS[0]]).toBeUndefined();
    await g.confirmCompanyNumber();
    expect(await readCompanyNumber(f)).toBe(outro);
    expect(g.status().access).toEqual({ ok: true });
    // O pedido do vendedor foi feito com o número antigo: não entra no grupo do novo número.
    expect((await readGroup(f))!.pcs[PCS[0]]).toBeUndefined();
  });

  test('só entram PCs com o número da empresa; presença de outro número não recebe leads', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', GPC, NUM);
    const g = wrap('gerente', f, GPC, gerenteDb); g.setWaNumber(NUM);
    const bad = wrap('vendedor', f, PCS[0], vendDbs[0]); bad.setWaNumber('5531997980757');
    const good = wrap('vendedor', f, PCS[1], vendDbs[1]); good.setWaNumber(NUM);
    await bad.tick(); await good.tick(); await g.tick();
    const st = (await readGroup(f))!;
    expect(st.pcs[PCS[0]]).toBeUndefined();
    expect(st.pcs[PCS[1]]).toMatchObject({ approved: true });
    // Presença com número diferente é ignorada na distribuição.
    const sid = st.pcs[PCS[1]].sellerId!;
    await writeGroup(f, { ...st, distribution: { ...st.distribution, mode: 'roleta', members: [sid] } });
    await f.writeText(`pcs/${PCS[1]}/presenca.json`, JSON.stringify({ sellerId: sid, role: 'vendedor', online: true, absent: false, at: new Date().toISOString(), version: '1', waNumber: '5531997980757' }));
    await g.distribute(L1, 'x');
    expect((await readGroup(f))!.leads[L1]?.ownerId ?? null).toBeNull();
  });

  test('gerente: pasta fora do ar na abertura com número em cache e outro WhatsApp = pausado; sem cache = pausado', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', GPC, NUM);
    const g1 = wrap('gerente', f, GPC, gerenteDb); g1.setWaNumber(NUM); await g1.tick();
    expect(g1.status().access).toEqual({ ok: true });
    // Painel recarregado, pasta fora do ar, WhatsApp de outro número.
    f.offline = true;
    const g2 = wrap('gerente', f, GPC, gerenteDb); g2.setWaNumber('5531997980757'); await g2.tick();
    expect(g2.status().access).toMatchObject({ ok: false, reason: 'numero_diferente' });
    const g3 = wrap('gerente', f, GPC, gerenteDb); g3.setWaNumber(NUM); await g3.tick();
    expect(g3.status().access).toEqual({ ok: true });
    await gerenteDb.kv.clear();
    const g4 = wrap('gerente', f, GPC, gerenteDb); g4.setWaNumber(NUM); await g4.tick();
    expect(g4.status().access).toMatchObject({ ok: false });
    // Pasta lida e sem número definido: o primeiro wa:me define (não bloqueia).
    f.offline = false;
    await f.writeText('atendeai.json', JSON.stringify({ format: 1, company: 'Loja', companyNumber: null, groupId: 'g', createdAt: 'x' }));
    await g4.tick();
    expect(g4.status().access).toEqual({ ok: true });
  });

  test('PC removido: reload não pede de novo e vê "removido"; o clique readmite se há vaga', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', GPC, NUM);
    const g = wrap('gerente', f, GPC, gerenteDb); g.setWaNumber(NUM);
    const v = wrap('vendedor', f, PCS[0], vendDbs[0]); v.setWaNumber(NUM);
    await v.tick(); await g.tick(); await v.tick();
    const st = (await readGroup(f))!;
    await writeGroup(f, removePc(st, PCS[0], null));
    await g.tick();
    const v2 = wrap('vendedor', f, PCS[0], vendDbs[0]); v2.setWaNumber(NUM); // painel recarregado
    await v2.tick(); await g.tick(); await v2.tick();
    expect(v2.status().access).toMatchObject({ ok: false, reason: 'removido' });
    expect((await readGroup(f))!.pcs[PCS[0]]).toBeUndefined();
    await v2.requestRejoin(); await g.tick(); await v2.tick();
    expect(v2.status().access).toEqual({ ok: true });
    expect((await readGroup(f))!.removed?.[PCS[0]]).toBeUndefined();
  });

  test('vendedor não troca o número da empresa', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', GPC, NUM);
    const v = wrap('vendedor', f, PCS[0], vendDbs[0]); v.setWaNumber('5531997980757');
    await v.confirmCompanyNumber();
    expect(await readCompanyNumber(f)).toBe(NUM);
  });
});
