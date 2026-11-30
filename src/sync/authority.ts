// Autoridade do gerente: aplica os pedidos dos vendedores ao estado do grupo. Funções puras.
import { normalizePhone } from '../crm/csv';
import { nowIso } from '../shared/ids';
import type { Lead, LeadEvent, Perms, Seller } from '../shared/types';
import type { GroupState, PcRequests, RequestResult, SharedLead, SyncRequest } from './protocol';

const OK: RequestResult = { ok: true };
const bad = (reason: 'ja_atribuido' | 'sem_permissao' | 'invalido'): RequestResult => ({ ok: false, reason });

const newLead = (id: string, phone: string, name: string): SharedLead => ({
  id, phone, name, ownerId: null, provisional: false, stage: 'novo', tags: [], noAutomation: false,
  followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [],
});

const hasSeller = (s: GroupState, id: string | undefined) => !!id && s.sellers.some((x) => x.id === id);

function apply(s: GroupState, r: SyncRequest, me: Seller, now: string): RequestResult {
  const perms: Perms = me.perms;
  const lead: SharedLead | undefined = r.leadId ? s.leads[r.leadId] : undefined;
  const event = (l: Lead | SharedLead, e: Omit<LeadEvent, 'at'>) => { l.history.push({ at: now, ...e }); };
  const owns = (l: SharedLead) => l.ownerId === me.id || perms.distribuir;
  const addTag = (tag: string) => { if (!s.tags.includes(tag)) s.tags.push(tag); };

  switch (r.kind) {
    case 'pegar': {
      if (!perms.pegarFila) return bad('sem_permissao');
      if (!lead) return bad('invalido');
      if (lead.ownerId) return bad('ja_atribuido');
      lead.ownerId = me.id;
      event(lead, { type: 'atribuido', from: null, to: me.id });
      return OK;
    }
    case 'provisorio': {
      if (!r.leadId) return bad('invalido');
      let l = lead;
      if (!l) {
        const phone = r.leadId.split('@')[0];
        l = s.leads[r.leadId] = newLead(r.leadId, phone, phone);
      }
      if (l.ownerId && l.ownerId !== me.id) return bad('ja_atribuido');
      if (!l.ownerId) { l.ownerId = me.id; event(l, { type: 'atribuido', from: null, to: me.id }); }
      l.provisional = false;
      return OK;
    }
    case 'transferir': {
      if (!perms.transferir) return bad('sem_permissao');
      if (!lead || !hasSeller(s, r.to)) return bad('invalido');
      if (!owns(lead)) return bad('sem_permissao');
      const from = lead.ownerId;
      lead.ownerId = r.to!;
      event(lead, { type: 'transferido', from, to: r.to });
      return OK;
    }
    case 'etapa': {
      if (!perms.moverFunil) return bad('sem_permissao');
      if (!lead || !r.stage) return bad('invalido');
      if (!owns(lead)) return bad('sem_permissao');
      const from = lead.stage;
      lead.stage = r.stage;
      event(lead, { type: 'etapa', from, to: r.stage });
      return OK;
    }
    case 'etiqueta': {
      if (!lead || !r.tag || typeof r.add !== 'boolean') return bad('invalido');
      if (!owns(lead)) return bad('sem_permissao');
      if (r.add) {
        if (!s.tags.includes(r.tag)) { if (!perms.etiquetas) return bad('sem_permissao'); addTag(r.tag); }
        if (!lead.tags.includes(r.tag)) lead.tags.push(r.tag);
      } else {
        lead.tags = lead.tags.filter((t) => t !== r.tag);
      }
      return OK;
    }
    case 'nova_etiqueta': {
      if (!perms.etiquetas) return bad('sem_permissao');
      if (!r.tag) return bad('invalido');
      addTag(r.tag);
      return OK;
    }
    case 'ausente': {
      if (typeof r.value !== 'boolean') return bad('invalido');
      const mine = s.sellers.find((x) => x.id === me.id);
      if (!mine) return bad('invalido');
      mine.absent = r.value;
      return OK;
    }
    case 'csv': {
      if (!perms.importarCsv) return bad('sem_permissao');
      if (!Array.isArray(r.rows)) return bad('invalido');
      for (const row of r.rows) {
        const phone = normalizePhone(row.phone);
        if (!phone) continue;
        const id = `${phone}@c.us`;
        const l = s.leads[id] ?? (s.leads[id] = newLead(id, phone, row.name || phone));
        for (const t of row.tags) { addTag(t); if (!l.tags.includes(t)) l.tags.push(t); }
      }
      return OK;
    }
    case 'distribuir': {
      if (!perms.distribuir) return bad('sem_permissao');
      if (!lead || !hasSeller(s, r.to)) return bad('invalido');
      const from = lead.ownerId;
      lead.ownerId = r.to!;
      event(lead, { type: from ? 'transferido' : 'atribuido', from, to: r.to });
      return OK;
    }
    default:
      return bad('invalido');
  }
}

export function applyRequests(
  state: GroupState, batches: PcRequests[],
  ctx: { sellerByPc: Record<string, Seller>; now: string; managerOnline: boolean },
): GroupState {
  const pending: Array<{ pcId: string; r: SyncRequest }> = [];
  for (const b of batches) {
    const last = state.acks[b.pcId]?.lastReqSeq ?? 0;
    for (const r of b.items) if (r.seq > last) pending.push({ pcId: b.pcId, r });
  }
  if (!pending.length) return state;
  pending.sort((a, b) => (a.r.at < b.r.at ? -1 : a.r.at > b.r.at ? 1 : a.r.reqId < b.r.reqId ? -1 : a.r.reqId > b.r.reqId ? 1 : 0));

  const s = structuredClone(state);
  for (const { pcId, r } of pending) {
    const ack = s.acks[pcId] ?? (s.acks[pcId] = { lastReqSeq: 0, results: {} });
    const me = ctx.sellerByPc[pcId];
    ack.results[r.reqId] = me ? apply(s, r, me, ctx.now) : bad('invalido');
    ack.lastReqSeq = Math.max(ack.lastReqSeq, r.seq);
  }
  s.rev += 1;
  s.updatedAt = ctx.now;
  return s;
}

/** Leads abertos do vendedor vão para `destino` (ou ficam sem dono); concluídos mantêm o dono para o histórico. */
export function deleteSeller(state: GroupState, sellerId: string, destino: string | null, now: string = nowIso()): GroupState {
  const s = structuredClone(state);
  for (const l of Object.values(s.leads)) {
    if (l.ownerId !== sellerId || l.stage === 'concluido') continue;
    l.ownerId = destino;
    l.history.push({ at: now, type: 'transferido', from: sellerId, to: destino, reason: 'Vendedor excluído' });
  }
  s.sellers = s.sellers.filter((x) => x.id !== sellerId);
  const d = s.distribution;
  d.members = d.members.filter((m) => m !== sellerId);
  delete d.weights[sellerId];
  delete d.assigned[sellerId];
  d.cursor = d.members.length ? d.cursor % d.members.length : 0;
  s.rev += 1;
  s.updatedAt = now;
  return s;
}
