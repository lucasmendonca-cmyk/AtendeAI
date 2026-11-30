// Pasta de trabalho compartilhada: abstração de leitura/escrita + File System Access + handle salvo.
import { db } from '../crm/db';

export interface FolderLike {
  readText(path: string): Promise<string | null>;
  writeText(path: string, text: string): Promise<void>;
  writeBlob(path: string, b: Blob): Promise<void>;
  readBlob(path: string): Promise<Blob | null>;
  /** Nomes (arquivos e pastas) dentro de `dir`; pasta inexistente = []. */
  list(dir: string): Promise<string[]>;
  /** Remover algo que não existe não é erro. */
  remove(path: string): Promise<void>;
}

export class FolderOfflineError extends Error {
  constructor(message = 'A pasta de trabalho não está acessível.', options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'FolderOfflineError';
  }
}

const split = (path: string): string[] => path.split('/').filter(Boolean);

export function memoryFolder(): FolderLike & { files: Map<string, string | Blob>; offline: boolean } {
  const files = new Map<string, string | Blob>();
  const self = {
    files,
    offline: false,
    async readText(path: string) {
      self.check();
      const v = files.get(path);
      if (v === undefined) return null;
      return typeof v === 'string' ? v : v.text();
    },
    async writeText(path: string, text: string) { self.check(); files.set(path, text); },
    async writeBlob(path: string, b: Blob) { self.check(); files.set(path, b); },
    async readBlob(path: string) {
      self.check();
      const v = files.get(path);
      if (v === undefined) return null;
      return typeof v === 'string' ? new Blob([v]) : v;
    },
    async list(dir: string) {
      self.check();
      const prefix = split(dir).join('/') + '/';
      const out = new Set<string>();
      for (const k of files.keys()) if (k.startsWith(prefix)) out.add(k.slice(prefix.length).split('/')[0]);
      return [...out];
    },
    async remove(path: string) { self.check(); files.delete(path); },
    check() { if (self.offline) throw new FolderOfflineError(); },
  };
  return self;
}

// TypeMismatchError: o nome existe, mas com outro tipo (ex.: arquivo perdido em pcs/, como desktop.ini) — trata como ausente.
const isNotFound = (e: unknown) => ['NotFoundError', 'TypeMismatchError'].includes((e as { name?: string })?.name ?? '');

const supportsMove = () => typeof FileSystemFileHandle !== 'undefined' && 'move' in FileSystemFileHandle.prototype;

type MovableFile = FileSystemFileHandle & { move?: (name: string) => Promise<void> };

/**
 * Pasta real (File System Access). Caminhos com '/' viram diretórios aninhados (criados na escrita).
 * Qualquer falha que não seja "não existe" (rede caiu, Drive desconectado, permissão) vira FolderOfflineError.
 */
export function fsFolder(root: FileSystemDirectoryHandle): FolderLike {
  async function dirOf(parts: string[], create: boolean): Promise<FileSystemDirectoryHandle | null> {
    let d = root;
    for (const p of parts) {
      try { d = await d.getDirectoryHandle(p, { create }); } catch (e) { if (isNotFound(e)) return null; throw e; }
    }
    return d;
  }
  async function getFile(path: string): Promise<File | null> {
    const parts = split(path);
    const name = parts.pop()!;
    const d = await dirOf(parts, false);
    if (!d) return null;
    try { return await (await d.getFileHandle(name)).getFile(); } catch (e) { if (isNotFound(e)) return null; throw e; }
  }
  async function put(path: string, data: string | Blob): Promise<void> {
    const parts = split(path);
    const name = parts.pop()!;
    const d = (await dirOf(parts, true))!;
    const write = async (h: FileSystemFileHandle) => {
      const w = await h.createWritable();
      await w.write(data);
      await w.close();
    };
    // Sem move(): o createWritable() já grava num arquivo temporário e só troca ao fechar (close),
    // então a escrita direta no arquivo final também é atômica para quem lê.
    if (!supportsMove()) { await write(await d.getFileHandle(name, { create: true })); return; }
    const tmp = await d.getFileHandle(name + '.tmp', { create: true }) as MovableFile;
    await write(tmp);
    try {
      await tmp.move!(name);
    } catch {
      await write(await d.getFileHandle(name, { create: true }));
      await d.removeEntry(name + '.tmp').catch(() => {});
    }
  }
  const guard = async <T>(fn: () => Promise<T>): Promise<T> => {
    try { return await fn(); } catch (e) {
      if (e instanceof FolderOfflineError) throw e;
      throw new FolderOfflineError(undefined, { cause: e });
    }
  };
  return {
    readText: (p) => guard(async () => (await getFile(p))?.text() ?? null),
    readBlob: (p) => guard(async () => (await getFile(p)) ?? null),
    writeText: (p, t) => guard(() => put(p, t)),
    writeBlob: (p, b) => guard(() => put(p, b)),
    list: (dir) => guard(async () => {
      const d = await dirOf(split(dir), false);
      if (!d) return [];
      const out: string[] = [];
      for await (const [name] of (d as unknown as { entries(): AsyncIterable<[string, unknown]> }).entries()) out.push(name);
      return out;
    }),
    remove: (p) => guard(async () => {
      const parts = split(p);
      const name = parts.pop()!;
      const d = await dirOf(parts, false);
      if (!d) return;
      try { await d.removeEntry(name); } catch (e) { if (!isNotFound(e)) throw e; }
    }),
  };
}

const KV_KEY = 'folder';
const OPTS = { mode: 'readwrite' } as const;
type PermHandle = FileSystemDirectoryHandle & {
  queryPermission(o: typeof OPTS): Promise<PermissionState>;
  requestPermission(o: typeof OPTS): Promise<PermissionState>;
};

/** SÓ na página app.html (topo): o seletor não funciona dentro do iframe do painel. Não salva: valide e chame saveFolder. */
export function pickFolder(): Promise<FileSystemDirectoryHandle> {
  return (window as unknown as { showDirectoryPicker(o: typeof OPTS): Promise<FileSystemDirectoryHandle> }).showDirectoryPicker(OPTS);
}

/** Guarda a pasta escolhida (só depois de validada). */
export async function saveFolder(handle: FileSystemDirectoryHandle): Promise<void> {
  await db.kv.put({ key: KV_KEY, value: handle });
}

/** Funciona em qualquer contexto (app e painel): só consulta, nunca pede permissão. */
export async function getSavedFolder(): Promise<{ handle: FileSystemDirectoryHandle; permission: PermissionState } | null> {
  const row = await db.kv.get(KV_KEY);
  if (!row?.value) return null;
  const handle = row.value as PermHandle;
  return { handle, permission: await handle.queryPermission(OPTS) };
}

/** SÓ na página app.html, a partir de um clique do usuário (requestPermission exige gesto). */
export async function reconnectFolder(): Promise<boolean> {
  const row = await db.kv.get(KV_KEY);
  if (!row?.value) return false;
  return (await (row.value as PermHandle).requestPermission(OPTS)) === 'granted';
}

/** Pasta salva já liberada (permissão concedida) pronta para uso; null se não há pasta ou falta reconectar. */
export async function openSavedFolder(): Promise<FolderLike | null> {
  const saved = await getSavedFolder();
  return saved && saved.permission === 'granted' ? fsFolder(saved.handle) : null;
}
