// Autoridade do gerente: aplica os pedidos dos vendedores ao estado do grupo. Funções puras.
import { normalizePhone } from '../crm/csv';
import { enterStage, entryStage, funnelOf, hasStage, isClosedStage, stageRules } from '../crm/funnel';
import { applyReply, DEFAULT_FOLLOWUP_STAGE } from '../followup/rules';
import { isIndividualChat, nowIso } from '../shared/ids';
import type { Lead, LeadEvent, Perms, Seller } from '../shared/types';
import type { GroupState, PcRequests, RequestResult, SharedLead, SyncRequest } from './protocol';

const OK: RequestResult = { ok: true };
const bad = (reason: 'ja_atribuido' | 'sem_permissao' | 'invalido'): RequestResult => ({ ok: false, reason });

/** Lead criado pelo gerente: entra na primeira etapa do funil do grupo. */
const newLead = (s: GroupState, id: string, phone: string, name: string): SharedLead => ({
  id, phone, name, ownerId: null, provisional: false, stage: entryStage(funnelOf(s)), tags: [], noAutomation: false,
  followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [],
});
const isStr = (v: unknown): v is string => typeof v === 'string' && v.length > 0;
const hasSeller = (s: GroupState, id: unknown) => isStr(id) && s.sellers.some((x) => x.id === id);
const isIso = (v: unknown): v is string => isStr(v) && Number.isFinite(Date.parse(v));
const maxIso = (a: string | null, b: string) => (!a || b > a ? b : a);
const getLead = (s: GroupState, id: unknown): SharedLead | undefined =>
  isStr(id) && isIndividualChat(id) && Object.hasOwn(s.leads, id) ? s.leads[id] : undefined;

function apply(s: GroupState, r: SyncRequest, me: Seller, now: string): RequestResult {
  const perms: Perms = me.perms;
  const lead = getLead(s, r.leadId);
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
      if (!isStr(r.leadId) || !isIndividualChat(r.leadId)) return bad('invalido');
      let l = lead;
      if (!l) {
        const phone = r.leadId.split('@')[0];
        l = s.leads[r.leadId] = newLead(s, r.leadId, phone, phone);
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
      if (from === r.to) return OK;
      lead.ownerId = r.to as string;
      event(lead, { type: 'transferido', from, to: r.to as string });
      return OK;
    }
    case 'etapa': {
      if (!perms.moverFunil) return bad('sem_permissao');
      // Etapa que não existe no funil atual (excluída ou de um funil antigo): só este pedido é recusado.
      if (!lead || !isStr(r.stage) || !hasStage(funnelOf(s), r.stage)) return bad('invalido');
      if (!owns(lead)) return bad('sem_permissao');
      Object.assign(lead, enterStage(lead, r.stage, now));
      return OK;
    }
    case 'etiqueta': {
      if (!lead || !isStr(r.tag) || typeof r.add !== 'boolean') return bad('invalido');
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
      if (!isStr(r.tag)) return bad('invalido');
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
      const rows = r.rows;
      const okRow = (x: unknown): x is { name: unknown; phone: string; tags: string[] } =>
        !!x && typeof x === 'object' && typeof (x as { phone?: unknown }).phone === 'string'
        && Array.isArray((x as { tags?: unknown }).tags) && (x as { tags: unknown[] }).tags.every(isStr);
      if (!rows.every(okRow)) return bad('invalido');
      for (const row of rows) {
        const phone = normalizePhone(row.phone);
        if (!phone) continue;
        const id = `${phone}@c.us`;
        const name = isStr(row.name) ? row.name : phone;
        const l = getLead(s, id) ?? (s.leads[id] = newLead(s, id, phone, name));
        for (const t of row.tags) { addTag(t); if (!l.tags.includes(t)) l.tags.push(t); }
      }
      return OK;
    }
    case 'distribuir': {
      if (!perms.distribuir) return bad('sem_permissao');
      if (!lead || !hasSeller(s, r.to)) return bad('invalido');
      const from = lead.ownerId;
      if (from === r.to) return OK;
      lead.ownerId = r.to as string;
      event(lead, { type: from ? 'transferido' : 'atribuido', from, to: r.to as string });
      return OK;
    }
    case 'followup': {
      // Registro de um envio automático que já saiu do PC do dono: não depende de permissão.
      const at = r.sentAt;
      if (!lead || !isStr(r.campaignId) || !isIso(at) || !Number.isInteger(r.attempt) || r.attempt! < 1 || r.attempt! > 3) return bad('invalido');
      const type = r.comunicado === true ? 'comunicado_enviado' : 'followup_enviado';
      if (!lead.history.some((e) => e.type === type && e.at === at && e.campaignId === r.campaignId)) {
        lead.history.push({ at, type, campaignId: r.campaignId, ...(type === 'followup_enviado' && isIso(r.concludeAt) ? { concludeAt: r.concludeAt } : {}) });
      }
      lead.lastOutboundAt = maxIso(lead.lastOutboundAt, at);
      // Só conta se o lead ainda está na etapa da campanha (`r.stage`; pedido antigo sem ela = "perdido"). Se a resposta do
      // cliente (ou o gerente) já tirou o lead dela, a contagem ficou zerada e o envio de uma etapa antiga não entra no ciclo novo.
      // Nunca compara horários: a entrada na etapa leva a hora em que o gerente processou o pedido, que pode ser bem depois do envio.
      const stage = isStr(r.stage) ? r.stage : DEFAULT_FOLLOWUP_STAGE;
      if (type === 'followup_enviado' && lead.stage === stage) {
        lead.followupAttempts = Math.max(lead.followupAttempts, r.attempt!);
        lead.followupLastAt = maxIso(lead.followupLastAt, at);
      }
      return OK;
    }
    case 'respondeu': {
      // Resposta do cliente vista num PC de vendedor (o WhatsApp do gerente pode não ter visto): sempre aceita.
      // Lead numa etapa de follow-up volta para a etapa configurada; "Sem retorno" que o cliente respondeu também; os demais só ganham a data.
      // A etapa-alvo de uma campanha do vendedor só vale para o lead dele (as campanhas ficam no PC de cada um).
      if (!lead || !isIso(r.inboundAt)) return bad('invalido');
      const theirs = isStr(r.followupStage) && lead.ownerId === me.id && lead.stage === r.followupStage ? [r.followupStage] : [];
      Object.assign(lead, applyReply(lead, r.inboundAt, stageRules(s, theirs)));
      return OK;
    }
    case 'optout': {
      if (!lead) return bad('invalido');
      lead.noAutomation = true;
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
    for (const r of Array.isArray(b.items) ? b.items : []) if (r && typeof r === 'object' && r.seq > last) pending.push({ pcId: b.pcId, r });
  }
  if (!pending.length) return state;
  const ts = (r: SyncRequest) => { const n = Date.parse(r.at); return Number.isNaN(n) ? 0 : n; };
  const cmp = (x: string, y: string) => (x < y ? -1 : x > y ? 1 : 0);
  pending.sort((a, b) => ts(a.r) - ts(b.r) || cmp(String(a.r.reqId), String(b.r.reqId)));

  const s = structuredClone(state);
  for (const { pcId, r } of pending) {
    const ack = s.acks[pcId] ?? (s.acks[pcId] = { lastReqSeq: 0, results: {} });
    const me = ctx.sellerByPc[pcId];
    let res: RequestResult;
    try {
      // Aplica numa cópia do estado: um pedido malformado não deixa mudança parcial.
      const draft = structuredClone(s);
      res = me ? apply(draft, r, me, ctx.now) : bad('invalido');
      if (res.ok) Object.assign(s, { ...draft, acks: s.acks });
    } catch {
      res = bad('invalido');
    }
    ack.results[String(r.reqId)] = res;
    if (Number.isFinite(r.seq)) ack.lastReqSeq = Math.max(ack.lastReqSeq, r.seq);
  }
  s.rev += 1;
  s.updatedAt = ctx.now;
  return s;
}

/** Leads abertos do vendedor vão para `destino` (ou ficam sem dono); encerrados (ganho ou sem retorno) mantêm o dono para o histórico. */
export function deleteSeller(state: GroupState, sellerId: string, destino: string | null, now: string = nowIso()): GroupState {
  const s = structuredClone(state);
  if (destino !== null && (destino === sellerId || !s.sellers.some((x) => x.id === destino))) destino = null;
  const rules = stageRules(s);
  for (const l of Object.values(s.leads)) {
    if (l.ownerId !== sellerId || isClosedStage(rules, l.stage)) continue;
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

/**
 * Exclui uma etapa do funil (gerente). Os leads dela vão para `targetId` (registrado no histórico como "Etapa excluída");
 * etapa sem leads não precisa de destino. O funil nunca fica vazio. Lança com mensagem em português.
 */
export function deleteStage(state: GroupState, id: string, targetId: string | null, now: string = nowIso()): GroupState {
  const funnel = funnelOf(state);
  if (!hasStage(funnel, id)) return state;
  if (funnel.length <= 1) throw new Error('O funil precisa ter pelo menos uma etapa.');
  const moving = Object.values(state.leads).filter((l) => l.stage === id);
  if (moving.length && (targetId === null || targetId === id || !hasStage(funnel, targetId))) {
    throw new Error('Escolha a etapa de destino dos contatos desta etapa.');
  }
  const s = structuredClone(state);
  for (const l of moving) s.leads[l.id] = enterStage(s.leads[l.id], targetId!, now, 'Etapa excluída');
  s.funnel = funnel.filter((x) => x.id !== id);
  return s;
}
