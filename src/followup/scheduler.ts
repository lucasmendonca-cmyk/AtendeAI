// Agendador do follow-up: roda no painel de cada PC (o envio sai do PC do dono do lead) a cada minuto.
import type { AtendeAIDb } from '../crm/db';
import { blobToDataUrlB64, botTyping, errCode, sendAsBot, type BotBridge, type BotPart } from '../flow/botSend';
import { isIndividualChat } from '../shared/ids';
import { logger } from '../shared/logger';
import type { InboundMsg } from '../shared/messages';
import type { Lead, LeadEvent, Role, Stage } from '../shared/types';
import type { NewRequest } from '../sync/client';
import {
  campaignProblem, CONCLUDE_REASON, dueFollowups, exhaustedLeads, inSchedule, isOptOut, limitPerHour, markLostLeads,
  perdidoSince, pickMessage, type FollowupConfig, type FollowupMsg,
} from './rules';

export interface Me { sellerId: string | null; role: Role }

export interface SchedulerDeps {
  bridge: BotBridge;
  db: AtendeAIDb;
  /** Campanhas deste PC (kv 'campaigns'). */
  getCampaigns(): Promise<FollowupConfig[]>;
  /** Teto do grupo por hora (gerente); undefined = sem grupo, vale o da campanha. */
  cap(): Promise<number | undefined>;
  me(): Me;
  now(): Date;
  random(): number;
  delay(ms: number): Promise<void>;
  /** Pedido ao gerente pela sincronização (só no vendedor). */
  request(r: NewRequest): Promise<string>;
  /** Gerente: algo mudou no banco local (a sincronização leva para a pasta). */
  changed?(): void;
}

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
/** Gerente: marca perdidos e conclui tentativas esgotadas no máximo a cada 10 minutos. */
export const MAINTAIN_EVERY_MS = 10 * 60_000;
const SENT_KEY = 'fu:sent';
const lastMsgKey = (leadId: string) => `fu:last:${leadId}`;

const sendable = (m: FollowupMsg) => !!m.text.trim() || m.attachments.length > 0;

/** Mudança de etapa feita pelo gerente (autoridade) direto no banco local, com motivo no histórico. */
async function moveStage(db: AtendeAIDb, leadId: string, to: Stage, reason: string, at: string, when: (l: Lead) => boolean): Promise<boolean> {
  return db.transaction('rw', db.leads, async () => {
    const l = await db.leads.get(leadId);
    if (!l || l.stage === to || !when(l)) return false;
    const patch = to === 'perdido' ? { followupAttempts: 0, followupLastAt: null } : {};
    await db.leads.put({ ...l, ...patch, stage: to, history: [...l.history, { at, type: 'etapa', from: l.stage, to, reason }] });
    return true;
  });
}

export function createFollowupScheduler(deps: SchedulerDeps): { tick(): Promise<void> } {
  const { db } = deps;
  let running = false;
  let lastMaintain = -Infinity;

  async function maintain(): Promise<boolean> {
    const now = deps.now();
    if (now.getTime() - lastMaintain < MAINTAIN_EVERY_MS) return false;
    lastMaintain = now.getTime();
    const at = now.toISOString();
    const leads = await db.leads.toArray();
    let changed = false;
    // Só com follow-up ligado no gerente o funil ganha "perdido" automático.
    const fu = (await deps.getCampaigns()).filter((c) => c.enabled && c.kind === 'followup');
    if (fu.length) {
      const days = Math.min(...fu.map((c) => c.lostAfterDays));
      for (const { leadId } of markLostLeads(leads, { lostAfterDays: days }, now)) {
        const still = (l: Lead) => markLostLeads([l], { lostAfterDays: days }, now).length > 0;
        changed = (await moveStage(db, leadId, 'perdido', `Sem resposta do cliente há ${days} dia${days > 1 ? 's' : ''}`, at, still)) || changed;
      }
    }
    for (const id of exhaustedLeads(leads, now)) {
      changed = (await moveStage(db, id, 'concluido', CONCLUDE_REASON, at, (l) => exhaustedLeads([l], now).length > 0)) || changed;
    }
    return changed;
  }

  async function roomInHour(limit: number): Promise<boolean> {
    const since = deps.now().getTime() - HOUR_MS;
    const list = ((await db.kv.get(SENT_KEY))?.value as string[] | undefined) ?? [];
    return list.filter((t) => Date.parse(t) > since).length < limit;
  }

  type Claim = { mode: 'send' | 'record'; key: string; attempt: number; event: LeadEvent; prev: Pick<Lead, 'followupAttempts' | 'followupLastAt' | 'lastOutboundAt'> };

  /**
   * Numa transação: confere de novo se o lead ainda é devido, reserva a chave e já registra a tentativa no lead.
   * Chave já reservada neste ciclo (outra execução enviou, ou caiu antes de registrar) = 'record': registra sem enviar.
   * Chave de um ciclo anterior em "perdido" (o cliente voltou e sumiu de novo) é reaproveitada.
   */
  function claim(cfg: FollowupConfig, leadId: string, me: Me, now: Date): Promise<Claim | null> {
    return db.transaction('rw', [db.sentKeys, db.leads, db.kv], async () => {
      const l = await db.leads.get(leadId);
      if (!l || !dueFollowups([l], cfg, me, now).length) return null;
      const at = now.toISOString();
      const attempt = cfg.kind === 'comunicado' ? 1 : l.followupAttempts + 1;
      const key = `fu:${cfg.id}:${leadId}:${attempt}`;
      const cur = await db.sentKeys.get(key);
      const since = cfg.kind === 'followup' ? perdidoSince(l) : null;
      const stale = !!cur && !!since && (cur.at ?? '') < since;
      const mode = cur && !stale ? 'record' : 'send';
      if (mode === 'send') {
        await db.sentKeys.put({ key, at });
        const list = ((await db.kv.get(SENT_KEY))?.value as string[] | undefined) ?? [];
        const since1h = now.getTime() - HOUR_MS;
        await db.kv.put({ key: SENT_KEY, value: [...list.filter((t) => Date.parse(t) > since1h), at] });
      }
      const event: LeadEvent = cfg.kind === 'comunicado'
        ? { at, type: 'comunicado_enviado', campaignId: cfg.id }
        : { at, type: 'followup_enviado', campaignId: cfg.id, ...(attempt >= cfg.maxAttempts ? { concludeAt: new Date(now.getTime() + cfg.attemptEveryDays * DAY_MS).toISOString() } : {}) };
      const prev = { followupAttempts: l.followupAttempts, followupLastAt: l.followupLastAt, lastOutboundAt: l.lastOutboundAt };
      await db.leads.put({
        ...l, history: [...l.history, event], lastOutboundAt: at,
        ...(cfg.kind === 'followup' ? { followupAttempts: attempt, followupLastAt: at } : {}),
      });
      return { mode, key, attempt, event, prev };
    });
  }

  /** Nada saiu com certeza: libera a chave e desfaz o registro da tentativa. */
  async function release(c: Claim, leadId: string): Promise<void> {
    await db.transaction('rw', [db.sentKeys, db.leads, db.kv], async () => {
      await db.sentKeys.delete(c.key);
      const list = ((await db.kv.get(SENT_KEY))?.value as string[] | undefined) ?? [];
      const i = list.lastIndexOf(c.event.at);
      if (i >= 0) await db.kv.put({ key: SENT_KEY, value: [...list.slice(0, i), ...list.slice(i + 1)] });
      const l = await db.leads.get(leadId);
      if (!l) return;
      const history = l.history.filter((e) => !(e.at === c.event.at && e.type === c.event.type && e.campaignId === c.event.campaignId));
      await db.leads.put({ ...l, ...c.prev, history });
    });
  }

  async function partsOf(m: FollowupMsg): Promise<BotPart[]> {
    const parts: BotPart[] = m.text.trim() ? [{ text: m.text }] : [];
    for (const a of m.attachments) parts.push({ attachment: { name: a.name, mime: a.mime || 'application/octet-stream', dataUrl: await blobToDataUrlB64(a.blob, a.mime) } });
    return parts;
  }

  /** Envia texto e anexos; devolve false só se nada saiu com certeza (primeira parte recusada). */
  async function deliver(chatId: string, m: FollowupMsg): Promise<boolean> {
    const parts = await partsOf(m);
    for (let i = 0; i < parts.length; i++) {
      const r = await sendAsBot(deps.bridge, chatId, parts[i]);
      if (r.status === 'ok') continue;
      if (r.status === 'not_sent' && i === 0) { logger.error('Falha ao enviar follow-up', { error: r.error }); return false; }
      logger.warn('Follow-up sem confirmação de envio; não será repetido', { error: r.error });
      if (r.status === 'not_sent') return true;
    }
    return true;
  }

  async function report(cfg: FollowupConfig, leadId: string, c: Claim, me: Me): Promise<void> {
    if (me.role === 'gerente') { deps.changed?.(); return; }
    await deps.request({
      kind: 'followup', leadId, campaignId: cfg.id, attempt: c.attempt, sentAt: c.event.at,
      ...(cfg.kind === 'comunicado' ? { comunicado: true } : {}), ...(c.event.concludeAt ? { concludeAt: c.event.concludeAt } : {}),
    });
  }

  async function contact(cfg: FollowupConfig, leadId: string, me: Me): Promise<void> {
    const msgs = cfg.messages.filter(sendable);
    botTyping(deps.bridge, leadId, true);
    try {
      const { min, max } = cfg.gapSec;
      await deps.delay(Math.round((min + deps.random() * Math.max(0, max - min)) * 1000));
      const now = deps.now();
      if (!inSchedule(cfg, now)) return;
      const c = await claim(cfg, leadId, me, now);
      if (!c) return;
      if (c.mode === 'record') { await report(cfg, leadId, c, me); return; }
      const last = ((await db.kv.get(lastMsgKey(leadId)))?.value as string | undefined) ?? null;
      const m = pickMessage(msgs, deps.random, last);
      if (!(await deliver(leadId, m))) { await release(c, leadId); return; }
      await db.kv.put({ key: lastMsgKey(leadId), value: m.id });
      await report(cfg, leadId, c, me);
    } finally {
      botTyping(deps.bridge, leadId, false);
    }
  }

  async function run(): Promise<void> {
    const me = deps.me();
    if (me.role === 'gerente' && (await maintain())) deps.changed?.();
    const cap = await deps.cap();
    for (const cfg of await deps.getCampaigns()) {
      if (!cfg.enabled || campaignProblem(cfg) || !inSchedule(cfg, deps.now())) continue;
      const limit = limitPerHour(cfg, cap);
      for (const l of dueFollowups(await db.leads.toArray(), cfg, me, deps.now())) {
        if (!inSchedule(cfg, deps.now())) break;
        // O limite por hora vale para todas as campanhas do PC juntas.
        if (!(await roomInHour(limit))) return;
        await contact(cfg, l.id, me);
      }
    }
  }

  return {
    async tick() {
      if (running) return; // um envio pode esperar minutos (intervalo entre envios): nunca dois tiques juntos
      running = true;
      try { await run(); } catch (e) { logger.error('Falha no follow-up', { error: errCode(e) }); } finally { running = false; }
    },
  };
}

/**
 * Vendedor: mensagem recebida. Palavra de saída marca "não automatizar" aqui e pede ao gerente (nada é enviado de volta);
 * qualquer outra resposta atualiza a última mensagem do cliente, o que já interrompe o follow-up deste PC.
 * (No gerente quem faz isso é o runner do bot.)
 */
export async function followupInbound(msg: InboundMsg, o: { db: AtendeAIDb; now(): Date; request(r: NewRequest): Promise<string> }): Promise<void> {
  if (msg.fromMe || msg.isGroup || msg.isStatus || !isIndividualChat(msg.chatId)) return;
  const l = await o.db.leads.get(msg.chatId);
  if (!l) return;
  if (isOptOut(msg.body)) {
    if (l.noAutomation) return;
    await o.db.leads.update(l.id, { noAutomation: true });
    await o.request({ kind: 'optout', leadId: l.id });
    return;
  }
  const at = o.now().toISOString();
  if (!l.lastInboundAt || at > l.lastInboundAt) await o.db.leads.update(l.id, { lastInboundAt: at });
}
