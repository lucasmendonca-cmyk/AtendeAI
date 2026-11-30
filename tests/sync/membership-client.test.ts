// @vitest-environment node
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test } from 'vitest';
import { AtendeAIDb, db } from '../../src/crm/db';
import { createSyncClient, type SyncResult, type SyncStatus } from '../../src/sync/client';
import { memoryFolder, type FolderLike } from '../../src/sync/folder';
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
    expect((await readGroup(f))!.pcs[PCS[0]]).toMatchObject({ approved: true });
  });

  test('vendedor não troca o número da empresa', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', GPC, NUM);
    const v = wrap('vendedor', f, PCS[0], vendDbs[0]); v.setWaNumber('5531997980757');
    await v.confirmCompanyNumber();
    expect(await readCompanyNumber(f)).toBe(NUM);
  });
});
