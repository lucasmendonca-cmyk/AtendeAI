import { describe, expect, test } from 'vitest';
import { afterEach, vi } from 'vitest';
import { db } from '../../src/crm/db';
import { FolderOfflineError, fsFolder, memoryFolder, pickFolder, saveFolder, getSavedFolder } from '../../src/sync/folder';
import {
  appendRequest, initFolder, readGroup, readPresences, readRequests, readTrialStart, writeGroup, writePresence, writeTrialStart,
  type GroupState,
} from '../../src/sync/protocol';

const presence = (o: Partial<Parameters<typeof writePresence>[2]> = {}) =>
  ({ sellerId: null, role: 'gerente' as const, online: true, absent: false, at: new Date().toISOString(), version: '1.0.0', ...o });

describe('protocolo da pasta', () => {
  test('initFolder cria estrutura e detecta pasta existente', async () => {
    const f = memoryFolder();
    expect(await initFolder(f, 'Loja', 'pc1')).toBe('novo');
    expect(await initFolder(f, 'Loja', 'pc1')).toBe('existente');
    expect(JSON.parse(f.files.get('atendeai.json') as string)).toMatchObject({ format: 1, company: 'Loja' });
    const g = await readGroup(f);
    expect(g).toMatchObject({ format: 1, rev: 0, sellers: [], leads: {}, tags: [], managerServes: false, flowActiveId: null, acks: {} });
    expect(g!.distribution).toEqual({ mode: 'manual', members: [], weights: {}, cursor: 0, assigned: {} });
  });

  test('initFolder recusa se há outro gerente ativo; aceita o mesmo PC ou presença antiga', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', 'pc1');
    await writePresence(f, 'pc9', presence());
    await expect(initFolder(f, 'Loja', 'pc1')).rejects.toThrow('Esta pasta já tem um gerente ativo em outro computador.');
    await expect(initFolder(f, 'Loja', 'pc9')).resolves.toBe('existente');
    await writePresence(f, 'pc9', presence({ at: new Date(Date.now() - 3 * 60_000).toISOString() }));
    await expect(initFolder(f, 'Loja', 'pc1')).resolves.toBe('existente');
    await writePresence(f, 'pc9', presence({ role: 'vendedor' }));
    await expect(initFolder(f, 'Loja', 'pc1')).resolves.toBe('existente');
  });

  test('pedidos: só anexa no próprio arquivo, seq crescente', async () => {
    const f = memoryFolder();
    await appendRequest(f, 'pc2', { kind: 'pegar', leadId: 'L1' } as any);
    await appendRequest(f, 'pc2', { kind: 'pegar', leadId: 'L2' } as any);
    expect((await readRequests(f, 'pc2')).items.map((i) => i.seq)).toEqual([1, 2]);
    expect([...f.files.keys()].filter((k) => k.startsWith('pcs/'))).toEqual(['pcs/pc2/pedidos.json']);
  });

  test('pedidos confirmados pelo gerente são removidos e o seq não volta', async () => {
    const f = memoryFolder();
    await appendRequest(f, 'pc2', { kind: 'pegar', leadId: 'L1' } as any);
    await appendRequest(f, 'pc2', { kind: 'pegar', leadId: 'L2' } as any);
    await initFolder(f, 'Loja', 'pc1');
    const g = (await readGroup(f))!;
    await writeGroup(f, { ...g, acks: { pc2: { lastReqSeq: 2, results: { a: { ok: true } } } } } as GroupState);
    await appendRequest(f, 'pc2', { kind: 'etapa', leadId: 'L3' } as any);
    const r = await readRequests(f, 'pc2');
    expect(r.items.map((i) => i.seq)).toEqual([3]);
    expect(r.seq).toBe(3);
  });

  test('seq nunca fica abaixo do último ack mesmo com pedidos.json corrompido', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', 'pc1');
    const g = (await readGroup(f))!;
    await writeGroup(f, { ...g, acks: { pc2: { lastReqSeq: 5, results: {} } } });
    await f.writeText('pcs/pc2/pedidos.json', '{corrompido');
    expect((await appendRequest(f, 'pc2', { kind: 'pegar' } as any)).seq).toBe(6);
  });

  test('initFolder escreve estado antes da raiz e recria estado ausente', async () => {
    const f = memoryFolder();
    const order: string[] = [];
    const w = f.writeText;
    f.writeText = async (p, t) => { order.push(p); return w(p, t); };
    await initFolder(f, 'Loja', 'pc1');
    expect(order).toEqual(['gerente/estado.json', 'atendeai.json']);
    f.files.delete('gerente/estado.json');
    expect(await initFolder(f, 'Loja', 'pc1')).toBe('existente');
    expect(await readGroup(f)).not.toBeNull();
  });

  test('arquivo solto em pcs/ não derruba a leitura de presenças', async () => {
    const f = memoryFolder();
    await f.writeText('pcs/desktop.ini', 'x');
    await writePresence(f, 'pc1', presence());
    expect(Object.keys(await readPresences(f))).toEqual(['pc1']);
  });

  test('leitura de arquivos ausentes e presenças', async () => {
    const f = memoryFolder();
    expect(await readGroup(f)).toBeNull();
    expect(await readRequests(f, 'pcX')).toEqual({ pcId: 'pcX', seq: 0, items: [] });
    await writePresence(f, 'pc1', presence());
    await writePresence(f, 'pc2', presence({ role: 'vendedor', sellerId: 's1' }));
    expect(Object.keys(await readPresences(f)).sort()).toEqual(['pc1', 'pc2']);
  });

  test('trial na pasta', async () => {
    const f = memoryFolder();
    expect(await readTrialStart(f)).toBeNull();
    await writeTrialStart(f, '2026-12-01');
    expect(await readTrialStart(f)).toBe('2026-12-01');
  });

  test('memoryFolder offline lança FolderOfflineError', async () => {
    const f = memoryFolder();
    f.offline = true;
    await expect(f.readText('x')).rejects.toBeInstanceOf(FolderOfflineError);
    await expect(readGroup(f)).rejects.toBeInstanceOf(FolderOfflineError);
    await expect(f.list('pcs')).rejects.toBeInstanceOf(FolderOfflineError);
  });
});

// --- Fake mínimo de FileSystemDirectoryHandle ---
class NotFound extends Error { name = 'NotFoundError'; }
function fakeDir(): any {
  const dirs = new Map<string, any>();
  const files = new Map<string, Blob>();
  const dir: any = {
    kind: 'directory', files, dirs,
    async getDirectoryHandle(n: string, o?: { create?: boolean }) {
      if (!dirs.has(n)) { if (!o?.create) throw new NotFound(n); dirs.set(n, fakeDir()); }
      return dirs.get(n);
    },
    async getFileHandle(n: string, o?: { create?: boolean }) {
      if (!files.has(n)) { if (!o?.create) throw new NotFound(n); files.set(n, new Blob([''])); }
      return {
        kind: 'file', name: n,
        async getFile() { return files.get(n)!; },
        async createWritable() {
          return { async write(d: string | Blob) { files.set(n, new Blob([d])); }, async close() {} };
        },
        async move(to: string) { files.set(to, files.get(n)!); files.delete(n); },
      };
    },
    async removeEntry(n: string) { if (!files.delete(n) && !dirs.delete(n)) throw new NotFound(n); },
    async *entries() { for (const k of files.keys()) yield [k, {}]; for (const k of dirs.keys()) yield [k, {}]; },
  };
  return dir;
}

describe('fsFolder', () => {
  afterEach(() => { delete (globalThis as any).FileSystemFileHandle; });
  test('escreve/lê com diretórios aninhados e sem sobrar .tmp', async () => {
    const root = fakeDir();
    const f = fsFolder(root);
    await f.writeText('pcs/pc1/pedidos.json', '{"a":1}');
    await f.writeText('pcs/pc1/pedidos.json', '{"a":2}');
    expect(await f.readText('pcs/pc1/pedidos.json')).toBe('{"a":2}');
    expect([...root.dirs.get('pcs').dirs.get('pc1').files.keys()]).toEqual(['pedidos.json']);
    expect(await f.readText('pcs/pc9/pedidos.json')).toBeNull();
    expect(await f.list('pcs')).toEqual(['pc1']);
    expect(await f.list('nada')).toEqual([]);
  });

  test('blob e remove; remover inexistente não falha', async () => {
    const f = fsFolder(fakeDir());
    await f.writeBlob('gerente/sugestoes/s1/a.png', new Blob(['xyz']));
    expect(await (await f.readBlob('gerente/sugestoes/s1/a.png'))!.text()).toBe('xyz');
    expect(await f.readBlob('gerente/sugestoes/s1/b.png')).toBeNull();
    await f.remove('gerente/sugestoes/s1/a.png');
    await f.remove('gerente/sugestoes/s1/a.png');
    expect(await f.readBlob('gerente/sugestoes/s1/a.png')).toBeNull();
  });

  test('arquivo solto em pcs/ (fsFolder) é ignorado nas presenças', async () => {
    const root = fakeDir();
    const f = fsFolder(root);
    await f.writeText('pcs/desktop.ini', 'x');
    await writePresence(f, 'pc1', presence());
    const pcs = root.dirs.get('pcs');
    pcs.getDirectoryHandle = new Proxy(pcs.getDirectoryHandle, { apply(t, th, a) { if (pcs.files.has(a[0])) return Promise.reject(Object.assign(new Error('x'), { name: 'TypeMismatchError' })); return Reflect.apply(t, th, a); } });
    expect(Object.keys(await readPresences(f))).toEqual(['pc1']);
  });

  test('usa tmp + move quando move() existe', async () => {
    (globalThis as any).FileSystemFileHandle = class { move() {} };
    const root = fakeDir();
    await fsFolder(root).writeText('a.json', '1');
    expect([...root.files.keys()]).toEqual(['a.json']);
    expect(await fsFolder(root).readText('a.json')).toBe('1');
  });

  test('pickFolder não salva; saveFolder salva', async () => {
    const h = { name: 'x', queryPermission: async () => 'granted' };
    const rows = new Map<string, any>();
    vi.spyOn(db.kv, 'put').mockImplementation((async (r: any) => { rows.set(r.key, r); return r.key; }) as any);
    vi.spyOn(db.kv, 'get').mockImplementation((async (k: any) => rows.get(k)) as any);
    (window as any).showDirectoryPicker = async () => h;
    expect(await pickFolder()).toBe(h);
    expect(await getSavedFolder()).toBeNull();
    await saveFolder(h as any);
    expect((await getSavedFolder())!.permission).toBe('granted');
  });

  test('funciona sem move() e converte falha de acesso em FolderOfflineError', async () => {
    const root = fakeDir();
    const orig = root.getFileHandle.bind(root);
    root.getFileHandle = async (n: string, o?: any) => { const h = await orig(n, o); delete h.move; return h; };
    const f = fsFolder(root);
    await f.writeText('a.json', '1');
    expect(await f.readText('a.json')).toBe('1');
    expect([...root.files.keys()]).toEqual(['a.json']);
    root.getFileHandle = async () => { const e = new Error('x'); e.name = 'NotReadableError'; throw e; };
    await expect(f.readText('a.json')).rejects.toBeInstanceOf(FolderOfflineError);
  });
});
