// @vitest-environment node
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { dispatchGroupOp } from '../../src/app/groupOp';
import { autoBackup, createBackup, restoreBackup, type BackupFile } from '../../src/backup/backup';
import { db } from '../../src/crm/db';
import { addNote, findByShortcut, listNotes, saveQuickReply } from '../../src/crm/repo';
import { AtendeAIDb } from '../../src/crm/db';
import { createSyncClient } from '../../src/sync/client';
import { memoryFolder } from '../../src/sync/folder';
import { applyGroupOp } from '../../src/sync/manage';
import { emptyGroup, initFolder, readGroup, type SharedLead } from '../../src/sync/protocol';
import type { Attachment } from '../../src/shared/types';
import { defaultCampaign } from '../../src/followup/rules';
import { loadCampaigns, saveCampaigns } from '../../src/followup/store';

const att = (name: string, content: string): Attachment => ({ id: name, name, mime: 'application/pdf', size: content.length, blob: new Blob([content], { type: 'application/pdf' }) });
const flow = (id: string) => ({ version: 1, id, name: id, startId: '', blocks: [], fallback: { repeat: 2, then: 'transferir', message: 'x' } });

beforeEach(async () => { await db.delete(); await db.open(); });

describe('backup e restauração', () => {
  test('ida e volta com anexos', async () => {
    await saveQuickReply({ id: 'q', shortcut: '/a', text: 't', attachments: [att('x.pdf', 'conteudo')], order: 0 }); await addNote('L', 'nota');
    const b = await createBackup('vendedor'); await db.delete(); await db.open();
    await restoreBackup(JSON.parse(JSON.stringify(b)), { folder: null });
    const q = await findByShortcut('/a'); expect(await q!.attachments[0].blob.text()).toBe('conteudo');
    expect(q!.attachments[0].blob.type).toBe('application/pdf');
    expect((await listNotes('L'))[0].text).toBe('nota');
  });

  test('chave de IA vai cifrada como está; restaurar mantém identidade deste PC e fluxos sem duplicar', async () => {
    await db.kv.put({ key: 'settings', value: { role: 'vendedor', pcId: 'A', sellerId: 's1', palette: 'salvia', ai: { provider: 'openai', keyEnc: 'CIFRADO' } } });
    await db.kv.put({ key: 'flow:draft', value: flow('f') }); await db.kv.put({ key: 'flow:active', value: flow('f') });
    const b = await createBackup('vendedor');
    expect(b.settings.ai).toEqual({ provider: 'openai', keyEnc: 'CIFRADO' });
    expect(b.flows).toHaveLength(1);
    await db.kv.put({ key: 'settings', value: { role: 'vendedor', pcId: 'B', sellerId: 's9', palette: 'brisa', ai: { provider: null, keyEnc: null } } });
    await restoreBackup(b, { folder: null });
    const s = (await db.kv.get('settings'))!.value as any;
    expect(s).toMatchObject({ pcId: 'B', sellerId: 's9', palette: 'salvia', ai: { keyEnc: 'CIFRADO' } });
    expect((await db.kv.get('flow:draft'))!.value).toMatchObject({ id: 'f' });
  });

  test('arquivo de outro app é recusado e nada muda', async () => {
    await addNote('L', 'fica');
    await expect(restoreBackup({ app: 'x' } as any, { folder: null })).rejects.toThrow('Arquivo de backup inválido');
    await expect(restoreBackup({ app: 'atendeai', format: 1, quickReplies: [{ id: 'q' }] } as any, { folder: null })).rejects.toThrow('Arquivo de backup inválido');
    expect((await listNotes('L'))).toHaveLength(1);
  });

  test('backup automático: 1 por dia, mantém 7', async () => {
    const f = memoryFolder();
    for (let d = 1; d <= 9; d++) { await autoBackup(f, 'pc1', 'gerente', `2026-12-0${d}`); await autoBackup(f, 'pc1', 'gerente', `2026-12-0${d}`); }
    expect((await f.list('backup/pc1')).sort()).toEqual(['2026-12-03.json', '2026-12-04.json', '2026-12-05.json', '2026-12-06.json', '2026-12-07.json', '2026-12-08.json', '2026-12-09.json']);
    expect(JSON.parse((await f.readText('backup/pc1/2026-12-09.json'))!).app).toBe('atendeai');
  });

  test('matriz de fluxos: só rascunho; rascunho≠ativo (mesmo id); rascunho=ativo; bot desligado com ativo', async () => {
    const roundTrip = async () => { const b = await createBackup('vendedor'); await db.kv.bulkDelete(['flow:draft', 'flow:active']); await restoreBackup(JSON.parse(JSON.stringify(b)), { folder: null, role: 'vendedor' }); return [(await db.kv.get('flow:draft'))?.value, (await db.kv.get('flow:active'))?.value]; };
    const d1 = flow('f'), a1 = { ...flow('f'), name: 'publicado' };
    await db.kv.put({ key: 'flow:draft', value: d1 });
    expect(await roundTrip()).toEqual([d1, undefined]);
    await db.kv.put({ key: 'flow:active', value: a1 });
    expect(await roundTrip()).toEqual([d1, a1]);
    await db.kv.put({ key: 'flow:active', value: d1 });
    const b = await createBackup('vendedor'); expect(b.flows).toHaveLength(1);
    expect(await roundTrip()).toEqual([d1, d1]);
    await db.kv.put({ key: 'settings', value: { botEnabled: false, ai: { provider: null, keyEnc: null } } });
    await db.kv.put({ key: 'flow:active', value: a1 });
    expect(await roundTrip()).toEqual([d1, a1]);
  });

  test('arquivo antigo sem activeFlowIndex: 2 fluxos = [rascunho, ativo]; 1 = só rascunho', async () => {
    const base = { format: 1, app: 'atendeai', role: 'vendedor', pcId: '', createdAt: '', settings: { ai: { provider: null, keyEnc: null } }, quickReplies: [], notes: [], tags: [] };
    await restoreBackup({ ...base, flows: [flow('a'), flow('b')] } as any, { folder: null, role: 'vendedor' });
    expect([(await db.kv.get('flow:draft'))!.value, (await db.kv.get('flow:active'))!.value]).toEqual([flow('a'), flow('b')]);
    await restoreBackup({ ...base, flows: [flow('a')] } as any, { folder: null, role: 'vendedor' });
    expect(await db.kv.get('flow:active')).toBeUndefined();
  });

  test('vendedor restaurando arquivo com grupo: pasta e kv(group) intocados', async () => {
    const f = memoryFolder(); await initFolder(f, 'Loja', '00000000-0000-4000-8000-000000000001');
    await db.kv.put({ key: 'group', value: { rev: 1 } });
    const snap = JSON.stringify([...f.files.entries()]);
    const dispatch = vi.fn();
    const b = { ...(await createBackup('vendedor')), group: { ...emptyGroup(), leads: { x: {} } } } as any;
    await restoreBackup(b, { folder: f, role: 'vendedor', dispatch });
    expect(dispatch).not.toHaveBeenCalled();
    expect(JSON.stringify([...f.files.entries()])).toBe(snap);
    expect((await db.kv.get('group'))!.value).toEqual({ rev: 1 });
  });

  test('grupo inválido é recusado; falha do grupo no gerente não altera dados locais', async () => {
    const b = await createBackup('gerente');
    await expect(restoreBackup({ ...b, group: { leads: {} } } as any, { folder: null, role: 'gerente' })).rejects.toThrow('Arquivo de backup inválido');
    await addNote('L', 'fica');
    await expect(restoreBackup({ ...b, notes: [] }, { folder: memoryFolder(), role: 'gerente', dispatch: async () => ({ ok: false, error: 'x' }) })).rejects.toThrow('x');
    expect(await listNotes('L')).toHaveLength(1);
  });

  test('createBackup só inclui o grupo no gerente', async () => {
    expect((await createBackup('vendedor')).group).toBeUndefined();
    expect((await createBackup('gerente')).group?.format).toBe(1);
  });

  test('tique do client faz o backup do dia uma vez, só com a pasta alcançada', async () => {
    const f = memoryFolder();
    const PC = '00000000-0000-4000-8000-000000000001';
    await initFolder(f, 'Loja', PC);
    const cdb = new AtendeAIDb('AtendeAI-backup-tick');
    let now = new Date(2026, 11, 5, 10);
    const c = createSyncClient({ folder: async () => f, role: 'gerente', pcId: PC, sellerId: null, intervalMs: 3000, now: () => now, db: cdb, onState() {}, onStatus() {} });
    f.offline = true; await c.tick();
    expect(await (async () => { f.offline = false; return f.list(`backup/${PC}`); })()).toEqual([]);
    await c.tick(); await c.tick();
    expect(await f.list(`backup/${PC}`)).toEqual(['2026-12-05.json']);
    now = new Date(2026, 11, 6, 9); await c.tick();
    expect((await f.list(`backup/${PC}`)).sort()).toEqual(['2026-12-05.json', '2026-12-06.json']);
  });

  test('autoBackup que falha no tique é só logado', async () => {
    const f = memoryFolder();
    const PC = '00000000-0000-4000-8000-000000000001';
    await initFolder(f, 'Loja', PC);
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const bad = { ...f, writeText: async (p: string, t: string) => { if (p.startsWith('backup/')) throw new Error('boom'); return f.writeText(p, t); } };
    const c = createSyncClient({ folder: async () => bad, role: 'vendedor', pcId: PC, sellerId: null, intervalMs: 3000, now: () => new Date(), db: new AtendeAIDb('AtendeAI-backup-fail'), onState() {}, onStatus() {} });
    await expect(c.tick()).resolves.toBeUndefined();
    expect(spy).toHaveBeenCalled(); spy.mockRestore();
  });
});

describe('restauração do grupo (gerente)', () => {
  const GPC = '00000000-0000-4000-8000-000000000001';
  const lead = (id: string, name: string): SharedLead => ({
    id, phone: id.split('@')[0], name, ownerId: null, provisional: false, stage: 'novo', tags: [], noAutomation: false,
    followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [],
  });

  test('replaceGroup pelo painel: estado.json com rev+1, leads antigos somem e não voltam no tique seguinte', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', GPC);
    const cdb = new AtendeAIDb('AtendeAI-backup-group');
    const client = createSyncClient({ folder: async () => f, role: 'gerente', pcId: GPC, sellerId: null, intervalMs: 3000, now: () => new Date(), db: cdb, onState() {}, onStatus() {} });
    await cdb.leads.put({ ...lead('5531900000009@c.us', 'Velho'), botActive: false });
    await client.tick();
    expect(Object.keys((await readGroup(f))!.leads)).toEqual(['5531900000009@c.us']);
    const before = (await readGroup(f))!;

    const restored = { ...emptyGroup(), leads: { '5531900000001@c.us': lead('5531900000001@c.us', 'Novo') }, tags: ['vip'] };
    const dispatch = (op: any) => dispatchGroupOp(op, { folder: async () => f, send: async (o) => client.applyOp(o) });
    const backup = { format: 1, app: 'atendeai', role: 'gerente', pcId: GPC, createdAt: '', settings: { ai: { provider: null, keyEnc: null } }, quickReplies: [], notes: [], tags: [], flows: [], group: restored } as unknown as BackupFile;
    await restoreBackup(backup, { folder: f, role: 'gerente', dispatch, db: cdb });

    const after = (await readGroup(f))!;
    expect(after.rev).toBeGreaterThan(before.rev);
    expect(Object.keys(after.leads)).toEqual(['5531900000001@c.us']);
    expect(after.tags).toEqual(['vip']);
    await client.tick();
    expect(Object.keys((await readGroup(f))!.leads)).toEqual(['5531900000001@c.us']);
    expect((await cdb.leads.toArray()).map((l) => l.id)).toEqual(['5531900000001@c.us']);
  });

  test('o funil e as automações vão no backup do gerente e voltam para a pasta; as chaves de licença não são tocadas', async () => {
    const funnel = [{ id: 'k1', name: 'Entrada', color: '#123456', mark: 'aberto' as const }, { id: 'k2', name: 'Fechou', color: '#654321', mark: 'ganho' as const }];
    const automations = { lostStageId: null, exhaustedStageId: 'k2', replyStageId: 'k1' };
    await db.kv.put({ key: 'group', value: { ...emptyGroup(), funnel, automations } });
    const b = JSON.parse(JSON.stringify(await createBackup('gerente'))) as BackupFile;
    expect(b.group).toMatchObject({ funnel, automations });

    const f = memoryFolder();
    await initFolder(f, 'Loja', GPC);
    const cdb = new AtendeAIDb('AtendeAI-backup-funnel');
    const client = createSyncClient({ folder: async () => f, role: 'gerente', pcId: GPC, sellerId: null, intervalMs: 3000, now: () => new Date(), db: cdb, onState() {}, onStatus() {} });
    await client.tick();
    const storage = { get: vi.fn(async () => ({ role: 'gerente', license: 'LIC1.x.y' })), set: vi.fn(), remove: vi.fn(), clear: vi.fn() };
    (globalThis as any).chrome = { storage: { local: storage } };
    try {
      await restoreBackup(b, { folder: f, dispatch: (op) => dispatchGroupOp(op, { folder: async () => f, send: async (o) => client.applyOp(o) }), db: cdb });
    } finally { delete (globalThis as any).chrome; }
    expect((await readGroup(f))!).toMatchObject({ funnel, automations });
    expect(storage.set).not.toHaveBeenCalled();
    expect(storage.remove).not.toHaveBeenCalled();
    expect(storage.clear).not.toHaveBeenCalled();
    // Funil inválido (vazio) recusa o arquivo.
    await expect(restoreBackup({ ...b, group: { ...b.group!, funnel: [] } }, { folder: f, role: 'gerente', dispatch: async () => ({ ok: true }) }))
      .rejects.toThrow('Arquivo de backup inválido');
  });

  test('applyGroupOp replaceGroup: rev atual + 1', () => {
    const cur = { ...emptyGroup(), rev: 7 };
    expect(applyGroupOp(cur, { t: 'replaceGroup', state: { ...emptyGroup(), rev: 2, tags: ['a'] } })).toMatchObject({ rev: 8, tags: ['a'] });
  });
});

describe('campanhas de follow-up no backup', () => {
  test('ida e volta com anexos, nos dois papéis; arquivo antigo não apaga as campanhas', async () => {
    const c = { ...defaultCampaign('c1'), name: 'Reativar', enabled: true, messages: [{ id: 'm', text: 'oi', attachments: [att('promo.pdf', 'promo')] }] };
    for (const role of ['vendedor', 'gerente'] as const) {
      await db.delete(); await db.open();
      await saveCampaigns([c]);
      const b = await createBackup(role);
      expect(b.campaigns?.[0].messages[0].attachments[0].dataB64).toBeTruthy();
      await db.delete(); await db.open();
      await restoreBackup(JSON.parse(JSON.stringify(b)), { folder: null, role, dispatch: async () => ({ ok: true }) });
      const [r] = await loadCampaigns();
      expect(r).toMatchObject({ id: 'c1', name: 'Reativar', enabled: true });
      expect(await r.messages[0].attachments[0].blob.text()).toBe('promo');
    }
    const old = await createBackup('vendedor');
    delete old.campaigns;
    await restoreBackup(JSON.parse(JSON.stringify(old)), { folder: null });
    expect(await loadCampaigns()).toHaveLength(1);
  });
});
