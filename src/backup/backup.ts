// Backup e restauração dos dados deste PC (configurações, respostas rápidas com anexos, anotações, etiquetas, fluxos e, no gerente, o grupo).
// Nunca entram: chaves de licença (chrome.storage.local) e texto de conversas. A chave de IA vai cifrada, como já está guardada.
import { dispatchGroupOp, type OpReply } from '../app/groupOp';
import { db as appDb, type AtendeAIDb } from '../crm/db';
import type { Flow } from '../flow/schema';
import { validateFlow } from '../flow/schema';
import { isIndividualChat } from '../shared/ids';
import type { Attachment, Note, QuickReply, Role, Settings } from '../shared/types';
import type { FolderLike } from '../sync/folder';
import type { GroupOp } from '../sync/manage';
import { PATHS, emptyGroup, type GroupState, type SharedLead } from '../sync/protocol';

export const KEEP_BACKUPS = 7;
export const INVALID_BACKUP = 'Arquivo de backup inválido.';

export interface BackupFile {
  format: 1;
  app: 'atendeai';
  role: Role;
  pcId: string;
  createdAt: string;
  settings: Omit<Settings, 'ai'> & { ai: { provider: Settings['ai']['provider']; keyEnc: string | null } };
  quickReplies: Array<Omit<QuickReply, 'attachments'> & { attachments: Array<Omit<Attachment, 'blob'> & { dataB64: string }> }>;
  notes: Note[];
  tags: string[];
  group?: GroupState;
  flows: Flow[];
}

// ---------- Blob ⇄ base64 (páginas da extensão e Node) ----------

export async function blobToBase64(b: Blob): Promise<string> {
  if (typeof FileReader !== 'undefined') {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result).split(',', 2)[1] ?? '');
      r.onerror = () => reject(r.error);
      r.readAsDataURL(b);
    });
  }
  const bytes = new Uint8Array(await b.arrayBuffer());
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export function base64ToBlob(b64: string, mime: string): Blob {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

// ---------- Criar ----------

const kvValue = async <T>(d: AtendeAIDb, key: string): Promise<T | undefined> => (await d.kv.get(key))?.value as T | undefined;

export async function createBackup(role: Role, d: AtendeAIDb = appDb, pcId?: string): Promise<BackupFile> {
  const stored = (await kvValue<Partial<Settings>>(d, 'settings')) ?? {};
  const settings = { ...stored, ai: { provider: stored.ai?.provider ?? null, keyEnc: stored.ai?.keyEnc ?? null } } as BackupFile['settings'];

  const quickReplies = await Promise.all((await d.quickReplies.orderBy('order').toArray()).map(async (q) => ({
    ...q,
    attachments: await Promise.all((q.attachments ?? []).map(async ({ blob, ...a }) => ({ ...a, dataB64: await blobToBase64(blob) }))),
  })));

  const flows: Flow[] = [];
  for (const key of ['flow:draft', 'flow:active']) {
    const f = await kvValue<Flow>(d, key);
    if (f && typeof f === 'object' && !flows.some((x) => x.id === f.id)) flows.push(f);
  }

  const b: BackupFile = {
    format: 1, app: 'atendeai', role, pcId: pcId ?? settings.pcId ?? '', createdAt: new Date().toISOString(),
    settings, quickReplies,
    notes: await d.notes.toArray(),
    tags: (await d.tags.toArray()).map((t) => t.name),
    flows,
  };
  if (role === 'gerente') {
    const { sync: _sync, ...meta } = ((await kvValue<Record<string, unknown>>(d, 'group')) ?? {}) as Record<string, unknown>;
    const leads: Record<string, SharedLead> = {};
    for (const { botActive: _b, ...l } of await d.leads.toArray()) if (isIndividualChat(l.id)) leads[l.id] = l;
    b.group = { ...emptyGroup(), ...meta, leads } as GroupState;
  }
  return b;
}

// ---------- Restaurar ----------

function validate(b: unknown): BackupFile {
  const x = b as Partial<BackupFile> | null;
  if (!x || typeof x !== 'object' || x.app !== 'atendeai' || x.format !== 1
    || !Array.isArray(x.quickReplies) || !Array.isArray(x.notes) || !Array.isArray(x.tags) || !Array.isArray(x.flows)
    || !x.settings || typeof x.settings !== 'object') throw new Error(INVALID_BACKUP);
  for (const q of x.quickReplies) {
    if (!q || typeof q.id !== 'string' || !Array.isArray(q.attachments)) throw new Error(INVALID_BACKUP);
    for (const a of q.attachments) if (!a || typeof a.dataB64 !== 'string') throw new Error(INVALID_BACKUP);
  }
  if (x.group !== undefined && (typeof x.group !== 'object' || x.group === null || typeof x.group.leads !== 'object')) throw new Error(INVALID_BACKUP);
  return x as BackupFile;
}

export interface RestoreOpts {
  folder: FolderLike | null;
  /** Envio do estado do grupo (padrão: dispatchGroupOp, que passa pelo painel do gerente). */
  dispatch?: (op: GroupOp) => Promise<OpReply>;
  db?: AtendeAIDb;
}

/**
 * Substitui os dados locais pelo backup. Não mexe nas chaves de licença (chrome.storage.local) nem na identidade deste PC
 * (role, pcId, sellerId das configurações). No gerente, o estado do grupo segue como GroupOp (um só escritor do estado.json).
 */
export async function restoreBackup(raw: BackupFile, opts: RestoreOpts): Promise<void> {
  const b = validate(raw);
  const d = opts.db ?? appDb;
  const quickReplies: QuickReply[] = b.quickReplies.map((q) => ({
    ...q, attachments: q.attachments.map(({ dataB64, ...a }) => ({ ...a, blob: base64ToBlob(dataB64, a.mime) })),
  }));
  const local = (await kvValue<Partial<Settings>>(d, 'settings')) ?? {};
  const settings = { ...b.settings } as Record<string, unknown>;
  for (const k of ['role', 'pcId', 'sellerId'] as const) if (k in local) settings[k] = local[k];

  const [draft, active] = b.flows;
  const botOn = (b.settings as { botEnabled?: boolean }).botEnabled === true;

  await d.transaction('rw', [d.quickReplies, d.notes, d.tags, d.kv], async () => {
    await Promise.all([d.quickReplies.clear(), d.notes.clear(), d.tags.clear()]);
    await d.quickReplies.bulkPut(quickReplies);
    await d.notes.bulkPut(b.notes);
    await d.tags.bulkPut(b.tags.map((name) => ({ name })));
    await d.kv.put({ key: 'settings', value: settings });
    await d.kv.bulkDelete(['flow:draft', 'flow:active']);
    if (draft) await d.kv.put({ key: 'flow:draft', value: draft });
    // Dois fluxos diferentes = [rascunho, ativo]. Um só (rascunho = ativo, indistinguíveis): ativo só se o bot estava ligado e o fluxo é válido.
    const act = active ?? (botOn && draft && validateFlow(draft).ok ? draft : undefined);
    if (act) await d.kv.put({ key: 'flow:active', value: act });
  });

  if (b.group) {
    const op: GroupOp = { t: 'replaceGroup', state: b.group };
    const dispatch = opts.dispatch ?? ((o: GroupOp) => dispatchGroupOp(o, { folder: async () => opts.folder }));
    const r = await dispatch(op);
    if (!r.ok) {
      if (opts.folder) throw new Error(r.error ?? 'Não foi possível restaurar o grupo.');
      // Sem pasta e sem painel: grava o espelho local do estado (o painel o lê ao abrir).
      const { leads, ...meta } = b.group;
      await d.transaction('rw', [d.kv, d.leads], async () => {
        await d.kv.put({ key: 'group', value: meta });
        await d.leads.clear();
        await d.leads.bulkPut(Object.values(leads).map((l) => ({ ...l, botActive: false })));
      });
    }
  }
}

// ---------- Automático ----------

const FILE = /^\d{4}-\d{2}-\d{2}\.json$/;

/** Um backup por dia em backup/<pcId>/<dia>.json; guarda só os 7 mais recentes (pelo nome do arquivo). */
export async function autoBackup(folder: FolderLike, pcId: string, role: Role, today: string, d: AtendeAIDb = appDb): Promise<void> {
  const dir = `backup/${pcId}`;
  const name = `${today}.json`;
  if (!(await folder.list(dir)).includes(name)) {
    await folder.writeText(PATHS.backup(pcId, today), JSON.stringify(await createBackup(role, d, pcId)));
  }
  const files = (await folder.list(dir)).filter((n) => FILE.test(n)).sort();
  for (const old of files.slice(0, Math.max(0, files.length - KEEP_BACKUPS))) await folder.remove(`${dir}/${old}`);
}
