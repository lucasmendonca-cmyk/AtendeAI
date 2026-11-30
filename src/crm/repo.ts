import { db } from './db';
import { enterStage, entryStage, funnelOf } from './funnel';
import { newId, nowIso } from '../shared/ids';
import type { Lead, Note, QuickReply, Stage } from '../shared/types';

/** Primeira etapa do funil do grupo (espelhado em kv('group')); sem grupo, a do funil padrão. */
async function entry(): Promise<Stage> {
  return entryStage(funnelOf((await db.kv.get('group'))?.value as { funnel?: unknown } | undefined));
}

function leadDefaults(id: string, stage: Stage): Lead {
  return {
    id, phone: '', name: '', ownerId: null, provisional: false, stage, tags: [],
    botActive: false, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null,
    history: [], noAutomation: false, followupAttempts: 0, followupLastAt: null,
  };
}

export async function upsertLead(p: Partial<Lead> & { id: string }): Promise<Lead> {
  const stage = p.stage ?? await entry();
  return db.transaction('rw', db.leads, async () => {
    const cur = await db.leads.get(p.id);
    const defined = Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined));
    const next = { ...(cur ?? leadDefaults(p.id, stage)), ...defined } as Lead;
    await db.leads.put(next);
    return next;
  });
}

export async function setStage(leadId: string, stage: Stage): Promise<void> {
  await db.transaction('rw', db.leads, async () => {
    const l = await db.leads.get(leadId);
    if (!l || l.stage === stage) return;
    // Entrar numa etapa começa um ciclo novo de follow-up.
    await db.leads.put(enterStage(l, stage, nowIso()));
  });
}

export async function addTag(leadId: string, tag: string): Promise<void> {
  const name = tag.trim();
  if (!name) return;
  await db.transaction('rw', db.leads, db.tags, async () => {
    await db.tags.put({ name });
    const l = await db.leads.get(leadId);
    if (l && !l.tags.includes(name)) await db.leads.put({ ...l, tags: [...l.tags, name] });
  });
}

export async function removeTag(leadId: string, tag: string): Promise<void> {
  await db.transaction('rw', db.leads, async () => {
    const l = await db.leads.get(leadId);
    if (l && l.tags.includes(tag)) await db.leads.put({ ...l, tags: l.tags.filter(t => t !== tag) });
  });
}

export async function listLeads(
  f: { ownerId?: string | null; stage?: Stage; tag?: string; search?: string } = {},
): Promise<Lead[]> {
  let rows = f.tag !== undefined ? await db.leads.where('tags').equals(f.tag).toArray() : await db.leads.toArray();
  if (f.ownerId !== undefined) rows = rows.filter(l => l.ownerId === f.ownerId);
  if (f.stage) rows = rows.filter(l => l.stage === f.stage);
  const q = f.search?.trim().toLowerCase();
  if (q) rows = rows.filter(l => l.name.toLowerCase().includes(q) || l.phone.includes(q));
  return rows;
}

export async function addNote(leadId: string, text: string): Promise<Note> {
  const n: Note = { id: newId(), leadId, text, at: nowIso() };
  await db.notes.add(n);
  return n;
}

export async function listNotes(leadId: string): Promise<Note[]> {
  const rows = await db.notes.where('leadId').equals(leadId).toArray();
  return rows.sort((a, b) => a.at.localeCompare(b.at));
}

export async function deleteNote(id: string): Promise<void> {
  await db.notes.delete(id);
}

export async function saveQuickReply(q: QuickReply): Promise<void> {
  await db.quickReplies.put(q);
}

export async function deleteQuickReply(id: string): Promise<void> {
  await db.quickReplies.delete(id);
}

export async function listQuickReplies(): Promise<QuickReply[]> {
  return db.quickReplies.orderBy('order').toArray();
}

export const normShortcut = (s: string) => s.trim().replace(/^\//, '').toLowerCase();

export async function findByShortcut(s: string): Promise<QuickReply | undefined> {
  const k = normShortcut(s);
  return (await db.quickReplies.toArray()).find(q => normShortcut(q.shortcut) === k);
}

export async function getLead(id: string): Promise<Lead | undefined> {
  return db.leads.get(id);
}

/** Cria o contato na primeira ação (etiqueta, etapa, nota) e completa o nome se estava vazio. */
export async function ensureLead(chatId: string, name: string): Promise<Lead> {
  const cur = await db.leads.get(chatId);
  if (!cur) return upsertLead({ id: chatId, phone: chatId.split('@')[0], name });
  if (!cur.name && name) return upsertLead({ id: chatId, name });
  return cur;
}
