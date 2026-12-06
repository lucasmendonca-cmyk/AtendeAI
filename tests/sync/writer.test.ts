// @vitest-environment node
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { AtendeAIDb } from '../../src/crm/db';
import { STATUS_KEY, createSyncClient, type SyncClient, type SyncResult, type SyncStatus } from '../../src/sync/client';
import { memoryFolder, type FolderLike } from '../../src/sync/folder';
import { initFolder, readGroup, writeGroup, type GroupState } from '../../src/sync/protocol';
import { OTHER_TAB, createReaderClient, runWriterCall, singleWriter, type WriterCall } from '../../src/sync/writer';

const GPC = '00000000-0000-4000-8000-000000000001';
const L1 = '5531900000001@c.us';
const wdb = new AtendeAIDb('AtendeAI-writer');

beforeEach(async () => { await Promise.all([wdb.leads.clear(), wdb.kv.clear(), wdb.outbox.clear()]); });

/** Trava do navegador de mentira: a primeira aba fica com ela; as outras esperam a vez, em ordem. */
function fakeLocks() {
  let held = false;
  const queue: Array<() => void> = [];
  return {
    acquire(granted: () => void) { if (held) queue.push(granted); else { held = true; granted(); } },
    release() { const next = queue.shift(); if (next) next(); else held = false; },
  };
}

/** Pasta que conta quem grava (por aba). */
function counted(f: FolderLike) {
  const writes: string[] = [];
  const folder: FolderLike = {
    readText: (p) => f.readText(p), readBlob: (p) => f.readBlob(p), list: (d) => f.list(d), remove: (p) => f.remove(p),
    writeText: async (p, t) => { writes.push(p); await f.writeText(p, t); },
    writeBlob: async (p, b) => { writes.push(p); await f.writeBlob(p, b); },
  };
  return { folder, writes };
}

interface Tab {
  client: ReturnType<typeof singleWriter>; writer: SyncClient; writes: string[]; results: SyncResult[];
  answers(): boolean; state(): GroupState | null; close(): void;
}

/** Um painel (aba do WhatsApp Web) do gerente neste PC. Todas as abas usam o mesmo banco local (mesma extensão). */
function tab(f: FolderLike, locks: ReturnType<typeof fakeLocks>, tabs: Tab[]): Tab {
  const { folder, writes } = counted(f);
  let state: GroupState | null = null;
  const writer = createSyncClient({
    folder: async () => folder, role: 'gerente', pcId: GPC, sellerId: null, intervalMs: 60_000, now: () => new Date(), db: wdb,
    userName: async () => 'Lia', onState: (s) => { state = s; }, onStatus() {},
  });
  let answers = false;
  const results: SyncResult[] = [];
  const reader = createReaderClient({
    role: 'gerente', intervalMs: 60_000, now: () => new Date(), db: wdb, onState: (s) => { state = s; }, onStatus() {},
    onResult: (r) => results.push(r),
    // chrome.runtime.sendMessage chega só a quem escuta: o escritor de outra aba.
    forward: async (call: WriterCall) => {
      const w = tabs.find((t) => t.answers());
      return w ? runWriterCall(w.client, call) : undefined;
    },
  });
  const client = singleWriter({ writer, reader, acquire: (g) => locks.acquire(g), onWriter: () => { answers = true; } });
  const t: Tab = { client, writer, writes, results, answers: () => answers, state: () => state, close() { client.stop(); answers = false; locks.release(); } };
  tabs.push(t);
  return t;
}

describe('um só escritor por PC (várias abas do WhatsApp Web)', () => {
  test('só a aba com a trava grava a pasta e responde às edições; a outra repassa e assume quando a primeira fecha', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', GPC);
    const locks = fakeLocks();
    const tabs: Tab[] = [];
    const a = tab(f, locks, tabs);
    const b = tab(f, locks, tabs);
    a.client.start(); b.client.start();
    expect(a.client.isWriter()).toBe(true);
    expect(b.client.isWriter()).toBe(false);
    await a.client.tick();
    // A aba sem a trava: tique e distribuição vão para o escritor; ela mesma nunca grava na pasta.
    await b.client.tick();
    await b.client.distribute(L1, 'Contato novo');
    b.client.setWaNumber('5531999990000');
    expect(b.writes).toEqual([]);
    expect(a.writes).toContain('gerente/estado.json');
    // Edição da página do app: só o escritor responde; aplicada uma vez.
    const responders = tabs.filter((t) => t.answers());
    expect(responders).toHaveLength(1);
    const op = { t: 'addSeller' as const, name: 'Caio', id: 'x1', opId: 'op1' };
    expect(await responders[0].writer.applyOp(op)).toEqual({ ok: true });
    expect((await b.client.applyOp(op)).ok).toBe(false);
    expect((await readGroup(f))!.sellers.filter((x) => x.id === 'x1')).toHaveLength(1);
    // A aba que tinha a trava fecha: a outra passa a escrever (e a responder).
    a.close();
    expect(b.client.isWriter()).toBe(true);
    expect(b.answers()).toBe(true);
    await b.client.tick();
    expect(b.writes).toContain(`pcs/${GPC}/presenca.json`);
    b.close();
  });

  test('leitor: mostra o estado e a situação que o escritor guardou no banco local', async () => {
    await wdb.kv.put({ key: 'group', value: { rev: 7, sellers: [{ id: 's1', name: 'Ana', color: '#000', pcId: null, absent: false }], sync: { baseRev: 7 } } });
    await wdb.leads.put({ id: L1, phone: '5531900000001', name: 'Cli', ownerId: 's1', provisional: false, stage: 'novo', tags: [], noAutomation: false,
      followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [], botActive: true });
    const st: SyncStatus = { folder: 'ok', managerOnline: true, pendingLocal: 0, lastSyncAt: null, access: { ok: true } };
    await wdb.kv.put({ key: STATUS_KEY, value: st });
    const onState = vi.fn();
    const onStatus = vi.fn();
    const r = createReaderClient({ role: 'vendedor', intervalMs: 60_000, now: () => new Date(), db: wdb, onState, onStatus, forward: async () => undefined });
    await r.tick();
    const s = onState.mock.calls.at(-1)![0] as GroupState;
    expect(s.rev).toBe(7);
    expect(s.leads[L1]).toMatchObject({ ownerId: 's1' });
    expect(s.leads[L1]).not.toHaveProperty('botActive');
    expect(s).not.toHaveProperty('sync');
    expect(onStatus).toHaveBeenLastCalledWith(st);
  });

  test('leitor: pedido do vendedor vai para o outbox (o escritor entrega); do gerente sem escritor, avisa', async () => {
    const v = createReaderClient({ role: 'vendedor', intervalMs: 60_000, now: () => new Date(), db: wdb, onState() {}, onStatus() {}, forward: async () => undefined });
    const id = await v.request({ kind: 'etapa', leadId: L1, stage: 'aguardando' });
    expect((await wdb.outbox.get(id))?.req).toMatchObject({ kind: 'etapa', leadId: L1 });
    const results: SyncResult[] = [];
    const g = createReaderClient({ role: 'gerente', intervalMs: 60_000, now: () => new Date(), db: wdb, onState() {}, onStatus() {}, onResult: (x) => results.push(x), forward: async () => undefined });
    expect(await g.request({ kind: 'pegar', leadId: L1 })).toBe('');
    expect(results).toEqual([{ reqId: '', ok: false, message: OTHER_TAB }]);
    const fwd = createReaderClient({ role: 'gerente', intervalMs: 60_000, now: () => new Date(), db: wdb, onState() {}, onStatus() {}, forward: async () => 'req-1' });
    expect(await fwd.request({ kind: 'pegar', leadId: L1 })).toBe('req-1');
  });

  test('o escritor guarda a situação da sincronização para as outras abas', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', GPC);
    const c = createSyncClient({ folder: async () => f, role: 'gerente', pcId: GPC, sellerId: null, intervalMs: 3000, now: () => new Date(), db: wdb, onState() {}, onStatus() {} });
    await c.tick();
    expect((await wdb.kv.get(STATUS_KEY))?.value).toMatchObject({ folder: 'ok' });
  });
});

describe('número do WhatsApp visto em outra aba', () => {
  const PC2 = '00000000-0000-4000-8000-000000000002';
  const NUM = '5531999990000';

  test('a aba com a trava não está logada; a outra informa o número: o escritor usa esse número (aprovado e online, não sem_whatsapp)', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', GPC, NUM);
    const g = (await readGroup(f))!;
    g.sellers = [{ id: 's2', name: 'Ana', color: '#000', pcId: PC2, absent: false, perms: {} as never }];
    g.pcs[PC2] = { sellerId: 's2', approved: true, role: 'vendedor', joinedAt: 'x' };
    await writeGroup(f, g);
    const locks = fakeLocks();
    const facades: Array<ReturnType<typeof singleWriter>> = [];
    const statuses: SyncStatus[] = [];
    const mk = () => {
      const writer = createSyncClient({
        folder: async () => f, role: 'vendedor', pcId: PC2, sellerId: 's2', intervalMs: 60_000, now: () => new Date(), db: wdb,
        onState() {}, onStatus: (s) => statuses.push(s),
      });
      const reader = createReaderClient({
        role: 'vendedor', intervalMs: 60_000, now: () => new Date(), db: wdb, onState() {}, onStatus() {},
        forward: async (call: WriterCall) => { const w = facades.find((x) => x.isWriter()); return w ? runWriterCall(w, call) : undefined; },
      });
      const c = singleWriter({ writer, reader, acquire: (gr) => locks.acquire(gr) });
      facades.push(c);
      return c;
    };
    const a = mk(); const b = mk();
    a.start(); b.start();
    expect(a.isWriter()).toBe(true);
    a.setWaNumber(null); // aba parada no QR code / "Usar aqui"
    b.setWaNumber(NUM); // aba logada (sem a trava)
    await new Promise((r) => setTimeout(r, 20));
    await a.tick();
    expect(statuses.at(-1)!.access).toEqual({ ok: true });
    const p = JSON.parse(f.files.get(`pcs/${PC2}/presenca.json`) as string);
    expect(p).toMatchObject({ online: true, waNumber: NUM });
    // A aba logada desconecta: o escritor volta a não ter número.
    b.setWaNumber(null);
    await new Promise((r) => setTimeout(r, 20));
    await a.tick();
    expect(statuses.at(-1)!.access).toMatchObject({ ok: false, reason: 'sem_whatsapp' });
    a.stop(); b.stop();
  });
});
