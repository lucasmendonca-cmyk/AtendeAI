// Sugestões de resposta rápida: o gerente grava em gerente/sugestoes/, cada vendedor responde em pcs/<seuPcId>/respostas.json.
import { listQuickReplies, normShortcut, saveQuickReply } from '../crm/repo';
import { newId, nowIso } from '../shared/ids';
import type { QuickReply } from '../shared/types';
import type { FolderLike } from './folder';
import { PATHS } from './protocol';

export interface SuggestionAttachment { id: string; name: string; mime: string; size: number }

export interface SuggestionMeta {
  id: string;
  /** Só 'resposta' por enquanto (o follow-up entra depois). */
  kind: 'resposta';
  /** sellerIds que recebem a sugestão. */
  to: string[];
  shortcut: string;
  text: string;
  attachments: SuggestionAttachment[];
  /** Quando o gerente enviou (ISO); serve para apagar sugestões antigas já respondidas. */
  at?: string;
  /** Preenchido por `listSuggestionsFor`: para qual vendedor esta cópia foi listada (a resposta é registrada em nome dele). */
  forSeller?: string;
}

export type SuggestionAnswer = 'aceita' | 'recusada';
interface Answer { suggestionId: string; sellerId: string | null; result: SuggestionAnswer; at: string }
interface PcAnswers { pcId: string; items: Answer[] }

const DIR = 'gerente/sugestoes';
const SAFE_ID = /^[\w-]+$/;

async function readJson<T>(f: FolderLike, path: string): Promise<T | null> {
  const t = await f.readText(path);
  if (t === null) return null;
  try { return JSON.parse(t) as T; } catch { return null; }
}

/** Só o gerente chama. Anexos primeiro, o JSON por último: ninguém enxerga a sugestão antes de os arquivos existirem. */
export async function sendSuggestion(f: FolderLike, q: QuickReply, to: string[]): Promise<string> {
  const id = newId();
  const attachments: SuggestionAttachment[] = [];
  for (const a of q.attachments) {
    const attId = newId();
    await f.writeBlob(PATHS.sugestaoAnexo(id, attId), a.blob);
    attachments.push({ id: attId, name: a.name, mime: a.mime, size: a.size });
  }
  const meta: SuggestionMeta = { id, kind: 'resposta', to: [...to], shortcut: q.shortcut, text: q.text, attachments, at: nowIso() };
  await f.writeText(PATHS.sugestao(id), JSON.stringify(meta));
  return id;
}

function parseMeta(id: string, t: string): SuggestionMeta | null {
  try {
    const m = JSON.parse(t) as Partial<SuggestionMeta>;
    if (!m || typeof m.shortcut !== 'string' || typeof m.text !== 'string' || !Array.isArray(m.to) || !Array.isArray(m.attachments)) return null;
    const attachments = m.attachments.filter((a): a is SuggestionAttachment =>
      !!a && typeof a.id === 'string' && SAFE_ID.test(a.id) && typeof a.name === 'string' && typeof a.mime === 'string' && typeof a.size === 'number');
    // O id vem do nome do arquivo, nunca do conteúdo.
    return { id, kind: 'resposta', to: m.to.filter((x): x is string => typeof x === 'string'), shortcut: m.shortcut, text: m.text, attachments, ...(typeof m.at === 'string' ? { at: m.at } : {}) };
  } catch { return null; }
}

async function answeredBy(f: FolderLike, sellerId: string): Promise<Set<string>> {
  const done = new Set<string>();
  for (const pcId of await f.list('pcs')) {
    const r = await readJson<PcAnswers>(f, PATHS.respostas(pcId));
    for (const a of Array.isArray(r?.items) ? r!.items : []) if (a && a.sellerId === sellerId && typeof a.suggestionId === 'string') done.add(a.suggestionId);
  }
  return done;
}

/** Sugestões enviadas a este vendedor que ele ainda não aceitou nem recusou. */
export async function listSuggestionsFor(f: FolderLike, sellerId: string): Promise<SuggestionMeta[]> {
  const names = (await f.list(DIR)).filter((n) => n.endsWith('.json') && SAFE_ID.test(n.slice(0, -5)));
  if (!names.length) return [];
  const done = await answeredBy(f, sellerId);
  const out: SuggestionMeta[] = [];
  for (const n of names) {
    const id = n.slice(0, -5);
    if (done.has(id)) continue;
    const t = await f.readText(PATHS.sugestao(id));
    const m = t === null ? null : parseMeta(id, t);
    if (m && m.to.includes(sellerId)) out.push({ ...m, forSeller: sellerId });
  }
  return out;
}

async function answer(f: FolderLike, s: SuggestionMeta, pcId: string, result: SuggestionAnswer): Promise<void> {
  const cur = await readJson<PcAnswers>(f, PATHS.respostas(pcId));
  const items = (Array.isArray(cur?.items) ? cur!.items : []).filter((a) => !(a.suggestionId === s.id && a.sellerId === (s.forSeller ?? null)));
  items.push({ suggestionId: s.id, sellerId: s.forSeller ?? null, result, at: nowIso() });
  await f.writeText(PATHS.respostas(pcId), JSON.stringify({ pcId, items } satisfies PcAnswers));
}

/** Atalho livre: se já existe outra resposta com ele, ganha -2, -3… (a própria cópia desta sugestão não conta). */
function freeShortcut(wanted: string, taken: QuickReply[], selfId: string): string {
  const used = new Set(taken.filter((q) => q.id !== selfId).map((q) => normShortcut(q.shortcut)));
  if (!used.has(normShortcut(wanted))) return wanted;
  for (let n = 2; ; n++) {
    const cand = `${wanted}-${n}`;
    if (!used.has(normShortcut(cand))) return cand;
  }
}

/** Copia texto e anexos para este PC (IndexedDB), grava a resposta `aceita` e devolve a resposta rápida criada. */
export async function acceptSuggestion(f: FolderLike, s: SuggestionMeta, pcId: string): Promise<QuickReply> {
  const attachments: QuickReply['attachments'] = [];
  for (const a of s.attachments) {
    const b = await f.readBlob(PATHS.sugestaoAnexo(s.id, a.id));
    if (!b) throw new Error(`O anexo "${a.name}" não está disponível na pasta.`);
    attachments.push({ id: newId(), name: a.name, mime: a.mime, size: a.size, blob: new Blob([b], { type: a.mime }) });
  }
  const all = await listQuickReplies();
  // Id fixo por sugestão: aceitar de novo (a resposta na pasta falhou antes) regrava a mesma cópia em vez de duplicar.
  const id = `sug-${s.id}`;
  const q: QuickReply = {
    id, shortcut: freeShortcut(s.shortcut, all, id), text: s.text, attachments,
    order: all.reduce((m, x) => Math.max(m, x.order), -1) + 1,
  };
  await saveQuickReply(q);
  await answer(f, s, pcId, 'aceita');
  return q;
}

export const rejectSuggestion = (f: FolderLike, s: SuggestionMeta, pcId: string): Promise<void> => answer(f, s, pcId, 'recusada');

const PURGE_AFTER_MS = 30 * 86_400_000;

/**
 * Gerente: apaga (JSON e anexos) as sugestões com mais de 30 dias que todos os destinatários já aceitaram ou recusaram.
 * Destinatários que não existem mais no grupo não seguram a limpeza. Sem `at` (formato antigo) nunca apaga.
 */
export async function purgeSuggestions(f: FolderLike, now: Date, sellerIds: string[]): Promise<number> {
  const names = (await f.list(DIR)).filter((n) => n.endsWith('.json') && SAFE_ID.test(n.slice(0, -5)));
  if (!names.length) return 0;
  const answered = new Set<string>();
  for (const pcId of await f.list('pcs')) {
    const r = await readJson<PcAnswers>(f, PATHS.respostas(pcId));
    for (const a of Array.isArray(r?.items) ? r!.items : []) if (a && typeof a.suggestionId === 'string') answered.add(`${a.suggestionId}|${a.sellerId}`);
  }
  const alive = new Set(sellerIds);
  let removed = 0;
  for (const n of names) {
    const id = n.slice(0, -5);
    const t = await f.readText(PATHS.sugestao(id));
    const m = t === null ? null : parseMeta(id, t);
    const at = m?.at ? Date.parse(m.at) : NaN;
    if (!m || !Number.isFinite(at) || now.getTime() - at < PURGE_AFTER_MS) continue;
    if (!m.to.filter((x) => alive.has(x)).every((x) => answered.has(`${id}|${x}`))) continue;
    for (const a of m.attachments) await f.remove(PATHS.sugestaoAnexo(id, a.id));
    await f.remove(`${DIR}/${id}`);
    await f.remove(PATHS.sugestao(id));
    removed++;
  }
  return removed;
}
