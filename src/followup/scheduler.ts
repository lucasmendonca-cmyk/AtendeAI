// Agendador do follow-up: roda no painel de cada PC (o envio sai do PC do dono do lead) a cada minuto.
import type { AtendeAIDb } from '../crm/db';
import { enterStage, stageMark, stageRules, stageSince, type GroupFunnel, type StageRules } from '../crm/funnel';
import { blobToDataUrlB64, botTyping, errCode, sendAsBot, type BotBridge, type BotPart } from '../flow/botSend';
import { isIndividualChat } from '../shared/ids';
import { logger } from '../shared/logger';
import type { InboundMsg } from '../shared/messages';
import type { Lead, LeadEvent, Role } from '../shared/types';
import type { NewRequest } from '../sync/client';
import {
  applyReply, campaignProblem, CONCLUDE_REASON, dueFollowups, exhaustedLeads, inSchedule, isOptOut, limitPerHour, markLostLeads,
  followupStagesOf, lastOurs, pickMessage, replyMovesStage, type FollowupConfig, type FollowupMsg,
} from './rules';

export interface Me { sellerId: string | null; role: Role }

export interface SchedulerDeps {
  bridge: BotBridge;
  db: AtendeAIDb;
  /** Campanhas deste PC (kv 'campaigns'). */
  getCampaigns(): Promise<FollowupConfig[]>;
  /** Teto do grupo por hora (gerente); undefined = sem grupo, vale o da campanha. */
  cap(): Promise<number | undefined>;
  /** Funil e automações do grupo (estado do gerente); ausente ou null = funil padrão. */
  funnel?(): Promise<GroupFunnel | null>;
  me(): Me;
  now(): Date;
  random(): number;
  delay(ms: number): Promise<void>;
  /** Pedido ao gerente pela sincronização (só no vendedor). */
  request(r: NewRequest): Promise<string>;
  /** Gerente: algo mudou no banco local (a sincronização leva para a pasta). */
  changed?(): void;
  /** Última atividade da conversa vista pelo WhatsApp Web deste PC (wa:listChats), se houver. */
  chat?(chatId: string): { lastAt: string; unread: number } | undefined;
}

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
/** Gerente: marca perdidos e conclui tentativas esgotadas no máximo a cada 10 minutos. */
export const MAINTAIN_EVERY_MS = 10 * 60_000;
const SENT_KEY = 'fu:sent';
const lastMsgKey = (leadId: string) => `fu:last:${leadId}`;
/** Folga entre o relógio deste PC e o horário da última mensagem no WhatsApp. */
const CHAT_SLACK_MS = 60_000;

const sendable = (m: FollowupMsg) => !!m.text.trim() || m.attachments.length > 0;

/** Mudança de etapa feita pelo gerente (autoridade) direto no banco local, com motivo no histórico. */
async function moveStage(db: AtendeAIDb, leadId: string, to: string, reason: string, at: string, when: (l: Lead) => boolean): Promise<boolean> {
  return db.transaction('rw', db.leads, async () => {
    const l = await db.leads.get(leadId);
    if (!l || l.stage === to || !when(l)) return false;
    await db.leads.put(enterStage(l, to, at, reason));
    return true;
  });
}

export function createFollowupScheduler(deps: SchedulerDeps): { tick(): Promise<void> } {
  const { db } = deps;
  let running = false;
  let lastMaintain = -Infinity;

  /** Funil, automações e etapas-alvo das campanhas de follow-up ligadas neste PC. */
  async function rulesNow(campaigns: FollowupConfig[]): Promise<StageRules> {
    return stageRules((await deps.funnel?.()) ?? null, followupStagesOf(campaigns));
  }

  async function maintain(campaigns: FollowupConfig[], r: StageRules): Promise<boolean> {
    const now = deps.now();
    if (now.getTime() - lastMaintain < MAINTAIN_EVERY_MS) return false;
    lastMaintain = now.getTime();
    const at = now.toISOString();
    const leads = await db.leads.toArray();
    let changed = false;
    // Só com follow-up ligado no gerente a automação "sem resposta" move leads (e só se a etapa dela existe).
    const fu = campaigns.filter((c) => c.enabled && c.kind === 'followup');
    if (fu.length && r.lost !== null) {
      const days = Math.min(...fu.map((c) => c.lostAfterDays));
      for (const { leadId, to } of markLostLeads(leads, { lostAfterDays: days }, now, r)) {
        const still = (l: Lead) => markLostLeads([l], { lostAfterDays: days }, now, r).length > 0;
        changed = (await moveStage(db, leadId, to, `Sem resposta do cliente há ${days} dia${days > 1 ? 's' : ''}`, at, still)) || changed;
      }
    }
    const done = r.exhausted;
    if (done !== null) {
      for (const id of exhaustedLeads(leads, now, r)) {
        changed = (await moveStage(db, id, done, CONCLUDE_REASON, at, (l) => exhaustedLeads([l], now, r).length > 0)) || changed;
      }
    }
    return changed;
  }

  const sentInHour = async (now: Date): Promise<string[]> => {
    const since = now.getTime() - HOUR_MS;
    return (((await db.kv.get(SENT_KEY))?.value as string[] | undefined) ?? []).filter((t) => Date.parse(t) > since);
  };
  const roomInHour = async (limit: number) => (await sentInHour(deps.now())).length < limit;

  /**
   * Defesa extra: o WhatsApp deste PC mostra mensagem não lida (qualquer campanha) ou, no follow-up, atividade depois da
   * nossa última mensagem. O comunicado não exige que a última mensagem seja nossa (o cliente pode ter dito "obrigado").
   */
  function chatMovedOn(l: Lead, kind: FollowupConfig['kind']): boolean {
    const c = deps.chat?.(l.id);
    if (!c) return false;
    if (c.unread > 0) return true;
    if (kind !== 'followup') return false;
    const ours = Date.parse(lastOurs(l) ?? '');
    const last = Date.parse(c.lastAt);
    return Number.isFinite(last) && (!Number.isFinite(ours) || last > ours + CHAT_SLACK_MS);
  }

  type Claim = { mode: 'send' | 'record'; key: string; attempt: number; event: LeadEvent; prev: Pick<Lead, 'followupAttempts' | 'followupLastAt' | 'lastOutboundAt'> };

  /**
   * Numa transação: confere de novo se o lead ainda é devido, reserva a chave e já registra a tentativa no lead.
   * Chave já reservada neste ciclo (outra execução enviou, ou caiu antes de registrar) = 'record': registra sem enviar.
   * Chave de um ciclo anterior na etapa da campanha (o lead saiu e voltou para ela) é reaproveitada.
   */
  function claim(cfg: FollowupConfig, leadId: string, me: Me, now: Date, limit: number): Promise<Claim | null | 'cheio'> {
    return db.transaction('rw', [db.sentKeys, db.leads, db.kv], async () => {
      const l = await db.leads.get(leadId);
      if (!l || !dueFollowups([l], cfg, me, now).length || chatMovedOn(l, cfg.kind)) return null;
      const attempt = cfg.kind === 'comunicado' ? 1 : l.followupAttempts + 1;
      const key = `fu:${cfg.id}:${leadId}:${attempt}`;
      const cur = await db.sentKeys.get(key);
      const since = cfg.kind === 'followup' ? stageSince(l, cfg.stageId) : null;
      const stale = !!cur && !!since && (cur.at ?? '') < since;
      const mode = cur && !stale ? 'record' : 'send';
      // 'record': mesmo instante do envio original (a autoridade reconhece o evento repetido).
      const at = mode === 'record' && cur?.at ? cur.at : now.toISOString();
      const base = Date.parse(at);
      if (mode === 'send') {
        // O limite por hora é conferido de novo aqui (outra execução pode ter enviado durante a espera).
        const list = await sentInHour(now);
        if (list.length >= limit) return 'cheio';
        await db.sentKeys.put({ key, at });
        await db.kv.put({ key: SENT_KEY, value: [...list, at] });
      }
      const event: LeadEvent = cfg.kind === 'comunicado'
        ? { at, type: 'comunicado_enviado', campaignId: cfg.id }
        : { at, type: 'followup_enviado', campaignId: cfg.id, ...(attempt >= cfg.maxAttempts ? { concludeAt: new Date(base + cfg.attemptEveryDays * DAY_MS).toISOString() } : {}) };
      const prev = { followupAttempts: l.followupAttempts, followupLastAt: l.followupLastAt, lastOutboundAt: l.lastOutboundAt };
      await db.leads.put({
        ...l, history: [...l.history, event], lastOutboundAt: !l.lastOutboundAt || at > l.lastOutboundAt ? at : l.lastOutboundAt,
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
      ...(cfg.kind === 'comunicado' ? { comunicado: true } : { stage: cfg.stageId }), ...(c.event.concludeAt ? { concludeAt: c.event.concludeAt } : {}),
    });
  }

  /** false = limite da hora atingido (para a rodada). */
  async function contact(cfg: FollowupConfig, leadId: string, me: Me, limit: number): Promise<boolean> {
    const msgs = cfg.messages.filter(sendable);
    // Primeiro o intervalo entre envios; o "digitando" só aparece quando o envio está garantido.
    const { min, max } = cfg.gapSec;
    await deps.delay(Math.round((min + deps.random() * Math.max(0, max - min)) * 1000));
    const now = deps.now();
    if (!inSchedule(cfg, now)) return true;
    const c = await claim(cfg, leadId, me, now, limit);
    if (c === 'cheio') return false;
    if (!c) return true;
    if (c.mode === 'record') { await report(cfg, leadId, c, me); return true; }
    botTyping(deps.bridge, leadId, true);
    try {
      await deps.delay(1500 + deps.random() * 2500);
      const last = ((await db.kv.get(lastMsgKey(leadId)))?.value as string | undefined) ?? null;
      const m = pickMessage(msgs, deps.random, last);
      if (!(await deliver(leadId, m))) { await release(c, leadId); return true; }
      await db.kv.put({ key: lastMsgKey(leadId), value: m.id });
      await report(cfg, leadId, c, me);
    } finally {
      botTyping(deps.bridge, leadId, false);
    }
    return true;
  }

  async function run(): Promise<void> {
    const me = deps.me();
    const campaigns = await deps.getCampaigns();
    const r = await rulesNow(campaigns);
    if (me.role === 'gerente' && (await maintain(campaigns, r))) deps.changed?.();
    const cap = await deps.cap();
    for (const cfg of campaigns) {
      // Etapa da campanha excluída do funil: a campanha fica parada (a página mostra o aviso).
      if (!cfg.enabled || campaignProblem(cfg, r.funnel) || !inSchedule(cfg, deps.now())) continue;
      const limit = limitPerHour(cfg, cap);
      for (const l of dueFollowups(await db.leads.toArray(), cfg, me, deps.now())) {
        if (!inSchedule(cfg, deps.now())) break;
        // O limite por hora vale para todas as campanhas do PC juntas.
        if (!(await roomInHour(limit))) return;
        if (!(await contact(cfg, l.id, me, limit))) return;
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
 * Vendedor (qualquer PC do grupo): mensagem recebida. Palavra de saída marca "não automatizar" aqui e pede ao gerente
 * (nada é enviado de volta). Qualquer outra resposta, em lead de etapa "em aberto" (ou que a resposta tira de uma etapa de
 * follow-up), é aplicada aqui (data e, se for o caso, a volta para a etapa configurada) e vira o pedido 'respondeu' ao
 * gerente: o WhatsApp do gerente pode estar fora do ar e a etapa deste PC pode estar atrasada. No gerente quem faz isso é o runner.
 * `rules`: funil e automações do grupo com as etapas-alvo das campanhas deste PC (padrão: o funil padrão).
 */
export async function followupInbound(
  msg: InboundMsg, o: { db: AtendeAIDb; now(): Date; request(r: NewRequest): Promise<string>; rules?(): Promise<StageRules> },
): Promise<void> {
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
  const r = (await o.rules?.()) ?? stageRules(null);
  const tell = await o.db.transaction('rw', o.db.leads, async () => {
    const cur = await o.db.leads.get(l.id);
    if (!cur) return null;
    await o.db.leads.put(applyReply(cur, at, r));
    const moves = replyMovesStage(cur, at, r);
    if (!moves && stageMark(r.funnel, cur.stage) !== 'aberto') return null;
    // Etapa-alvo de uma campanha deste PC: o gerente não conhece as campanhas daqui.
    return { followupStage: moves && r.followupStages.includes(cur.stage) ? cur.stage : undefined };
  });
  if (tell) await o.request({ kind: 'respondeu', leadId: l.id, inboundAt: at, ...(tell.followupStage ? { followupStage: tell.followupStage } : {}) });
}
