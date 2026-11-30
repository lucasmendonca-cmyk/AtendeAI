// Follow-up de leads numa etapa escolhida e comunicados por etiqueta: regras puras (quem entra, quando, qual mensagem).
// As etapas vêm do funil do grupo (crm/funnel.ts): cada campanha escolhe uma; as automações do gerente, outras.
import { hasStage, stageMark, stageSince, type StageRules } from '../crm/funnel';
import type { Attachment, FunnelStage, Lead, LeadEvent, Role } from '../shared/types';

export interface FollowupMsg { id: string; text: string; attachments: Attachment[] }

export interface FollowupConfig {
  id: string;
  name: string;
  kind: 'followup' | 'comunicado';
  /** Entra quem tiver qualquer uma. Comunicado: obrigatório (≥ 1). Follow-up: opcional, só restringe. */
  tags: string[];
  /** Follow-up: etapa do funil cujos leads (do dono) entram (padrão "perdido"). Etapa excluída = campanha parada. */
  stageId: string;
  enabled: boolean;
  /** Dias sem resposta do cliente para a automação do gerente mover o lead (padrão 3). Vale a campanha do gerente. */
  lostAfterDays: number;
  /** Dias entre uma tentativa e a próxima (padrão 3). */
  attemptEveryDays: number;
  maxAttempts: 1 | 3;
  days: Array<0 | 1 | 2 | 3 | 4 | 5 | 6>;
  window: { start: string; end: string };
  /** Espera aleatória antes de cada envio, em segundos. */
  gapSec: { min: number; max: number };
  /** Limite de envios por hora neste PC (o teto do grupo, definido pelo gerente, prevalece). */
  perHour: number;
  messages: FollowupMsg[];
}

export const MAX_MESSAGES = 4;
export const PER_HOUR_DEFAULT = 10;
export const PER_HOUR_MAX = 30;
export const CONCLUDE_REASON = 'Sem retorno após follow-up';
export const REPLIED_REASON = 'Respondeu ao follow-up';
export const DEFAULT_FOLLOWUP_STAGE = 'perdido';
const DAY_MS = 86_400_000;

export function defaultCampaign(id: string, kind: FollowupConfig['kind'] = 'followup'): FollowupConfig {
  return {
    id, name: kind === 'comunicado' ? 'Comunicado' : 'Follow-up', kind, tags: [], stageId: DEFAULT_FOLLOWUP_STAGE, enabled: false,
    lostAfterDays: 3, attemptEveryDays: 3, maxAttempts: kind === 'comunicado' ? 1 : 3,
    days: [1, 2, 3, 4, 5], window: { start: '09:00', end: '17:00' }, gapSec: { min: 90, max: 300 },
    perHour: PER_HOUR_DEFAULT, messages: [],
  };
}

const clampInt = (v: unknown, min: number, max: number, def: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
};

/** Limite efetivo por hora: o teto do grupo (gerente) quando existe; senão o da campanha. Sempre entre 1 e 30. */
export const limitPerHour = (cfg: Pick<FollowupConfig, 'perHour'>, groupCap?: number | null): number =>
  clampInt(groupCap ?? cfg.perHour, 1, PER_HOUR_MAX, PER_HOUR_DEFAULT);

/** Corrige valores fora da faixa (comunicado: 1 tentativa; no máximo 4 mensagens). */
export function normalizeCampaign(c: FollowupConfig): FollowupConfig {
  const min = clampInt(c.gapSec?.min, 0, 3600, 90);
  return {
    ...c,
    tags: [...new Set((c.tags ?? []).map((t) => t.trim()).filter(Boolean))],
    stageId: typeof c.stageId === 'string' && c.stageId ? c.stageId : DEFAULT_FOLLOWUP_STAGE,
    lostAfterDays: clampInt(c.lostAfterDays, 1, 365, 3),
    attemptEveryDays: clampInt(c.attemptEveryDays, 1, 365, 3),
    maxAttempts: c.kind === 'comunicado' ? 1 : c.maxAttempts === 1 ? 1 : 3,
    gapSec: { min, max: Math.max(min, clampInt(c.gapSec?.max, 0, 3600, 300)) },
    perHour: clampInt(c.perHour, 1, PER_HOUR_MAX, PER_HOUR_DEFAULT),
    messages: (c.messages ?? []).slice(0, MAX_MESSAGES),
  };
}

/** Etapas-alvo das campanhas de follow-up ligadas. */
export const followupStagesOf = (list: FollowupConfig[]): string[] =>
  list.filter((c) => c.enabled && c.kind === 'followup').map((c) => c.stageId);

/** Problema que impede a campanha de enviar (texto para o usuário), ou null. Com o funil, confere a etapa do follow-up. */
export function campaignProblem(c: FollowupConfig, funnel?: readonly FunnelStage[]): string | null {
  if (c.kind === 'comunicado' && !c.tags.length) return 'Escolha pelo menos uma etiqueta para o comunicado.';
  if (c.kind === 'followup' && funnel && !hasStage(funnel, c.stageId)) return 'A etapa deste follow-up foi excluída do funil. Escolha outra etapa.';
  if (!c.messages.some((m) => m.text.trim() || m.attachments.length)) return 'Escreva pelo menos uma mensagem.';
  if (!c.days.length) return 'Escolha pelo menos um dia da semana.';
  if (!(c.window.start < c.window.end)) return 'O horário de início precisa ser antes do fim.';
  return null;
}

const minutes = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + (m || 0); };

/** Dia da semana permitido e hora dentro da janela (início inclusivo, fim exclusivo). */
export function inSchedule(c: Pick<FollowupConfig, 'days' | 'window'>, now: Date): boolean {
  if (!c.days.includes(now.getDay() as 0)) return false;
  const t = now.getHours() * 60 + now.getMinutes();
  return t >= minutes(c.window.start) && t < minutes(c.window.end);
}

const ms = (iso: string | null) => (iso ? Date.parse(iso) : NaN);

/**
 * Automação "sem resposta há X dias": leads em etapas "em aberto" (fora a própria etapa de destino) em que a última
 * mensagem foi nossa há `lostAfterDays` dias ou mais. Quem nunca escreveu fica de fora. Desligada (ou etapa excluída): nada.
 * Lead numa etapa-alvo de campanha deste PC, ou que já recebeu follow-up na etapa atual (campanha de qualquer PC), também
 * fica: a campanha segue até "esgotou".
 */
export function markLostLeads(leads: Lead[], cfg: Pick<FollowupConfig, 'lostAfterDays'>, now: Date, r: StageRules): Array<{ leadId: string; to: string }> {
  const to = r.lost;
  if (to === null) return [];
  return leads.filter((l) => {
    if (l.stage === to || stageMark(r.funnel, l.stage) !== 'aberto' || !l.lastInboundAt || !l.lastOutboundAt) return false;
    if (r.followupStages.includes(l.stage) || lastFollowup(l) !== undefined) return false;
    const out = ms(l.lastOutboundAt);
    return out > ms(l.lastInboundAt) && now.getTime() - out >= cfg.lostAfterDays * DAY_MS;
  }).map((l) => ({ leadId: l.id, to }));
}

/** Quem cuida do lead neste PC: o dono; sem dono, o gerente. */
const mine = (l: Lead, me: { sellerId: string | null; role: Role }) =>
  (l.ownerId !== null && l.ownerId === me.sellerId) || (l.ownerId === null && me.role === 'gerente');

/**
 * Nossa última mensagem ao lead: o último follow-up ou, antes dele, a última mensagem enviada.
 * Sem nenhuma das duas, vale a entrada na etapa atual.
 */
export const lastOurs = (l: Pick<Lead, 'stage' | 'followupLastAt' | 'lastOutboundAt' | 'history'>): string | null => {
  const a = l.followupLastAt;
  const b = l.lastOutboundAt;
  if (!a && !b) return stageSince(l, l.stage);
  return !a ? b : !b ? a : a > b ? a : b;
};

const hasTag = (l: Lead, tags: string[]) => !tags.length || l.tags.some((t) => tags.includes(t));

export const receivedCampaign = (l: Pick<Lead, 'history'>, campaignId: string) =>
  l.history.some((e) => e.type === 'comunicado_enviado' && e.campaignId === campaignId);

/** Leads que este PC deve contatar agora pela campanha. */
export function dueFollowups(leads: Lead[], cfg: FollowupConfig, me: { sellerId: string | null; role: Role }, now: Date): Lead[] {
  return leads.filter((l) => {
    if (l.noAutomation || l.lastInboundAt === null || !mine(l, me)) return false;
    if (cfg.kind === 'comunicado') return cfg.tags.length > 0 && hasTag(l, cfg.tags) && !receivedCampaign(l, cfg.id);
    if (l.stage !== cfg.stageId || !hasTag(l, cfg.tags) || l.followupAttempts >= cfg.maxAttempts) return false;
    // O cliente escreveu depois da nossa última mensagem (follow-up ou não): para (a resposta devolve o lead à etapa configurada).
    if (ms(l.lastInboundAt) > ms(lastOurs(l))) return false;
    if (!l.followupLastAt) return true;
    return now.getTime() - ms(l.followupLastAt) >= cfg.attemptEveryDays * DAY_MS;
  });
}

/** Último follow-up enviado ao lead no ciclo atual na etapa em que ele está (o mais recente por data). */
const lastFollowup = (l: Pick<Lead, 'stage' | 'history'>): LeadEvent | undefined => {
  const since = stageSince(l, l.stage) ?? '';
  return l.history.filter((e) => e.type === 'followup_enviado' && e.at >= since).sort((a, b) => a.at.localeCompare(b.at)).at(-1);
};

/**
 * Gerente, automação "esgotou as tentativas": leads cuja última tentativa do ciclo atual na etapa venceu sem resposta do
 * cliente (a campanha pode ser de qualquer PC: vale o registro no histórico). Desligada (ou etapa excluída): nada.
 */
export function exhaustedLeads(leads: Lead[], now: Date, r: Pick<StageRules, 'exhausted'>): string[] {
  if (r.exhausted === null) return [];
  return leads.filter((l) => {
    if (l.stage === r.exhausted) return false;
    const e = lastFollowup(l);
    if (!e?.concludeAt || ms(e.concludeAt) > now.getTime()) return false;
    return !(ms(l.lastInboundAt) > ms(e.at));
  }).map((l) => l.id);
}

const normalize = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** "sair", "parar", "pare", "não quero", "cancelar" no começo da mensagem. */
export function isOptOut(text: string): boolean {
  return /^(sair|parar|pare|nao quero|cancelar)\b/.test(normalize(text));
}

/** Sorteia uma mensagem; com mais de uma, nunca repete a última enviada ao lead. */
export function pickMessage(msgs: FollowupMsg[], random: () => number, lastId: string | null): FollowupMsg {
  const pool = msgs.length > 1 ? msgs.filter((m) => m.id !== lastId) : msgs;
  const list = pool.length ? pool : msgs;
  return list[Math.min(list.length - 1, Math.floor(random() * list.length))];
}

type ReplyFields = Pick<Lead, 'stage' | 'followupAttempts' | 'history' | 'lastInboundAt'>;

const byAt = (h: LeadEvent[]) => [...h].sort((a, b) => a.at.localeCompare(b.at));

/**
 * Lead movido pelo gerente por "Sem retorno após follow-up" cuja última tentativa o cliente respondeu (a resposta chegou
 * ao gerente depois da mudança): a mudança é o evento mais recente, veio depois do último follow-up, e a resposta também.
 */
export function concludedButAnswered(l: Pick<Lead, 'stage' | 'history'>, at: string, r: Pick<StageRules, 'exhausted'>): boolean {
  if (r.exhausted === null || l.stage !== r.exhausted) return false;
  const h = byAt(l.history);
  const last = h.at(-1);
  if (!last || last.type !== 'etapa' || last.to !== r.exhausted || last.reason !== CONCLUDE_REASON) return false;
  const fu = h.filter((e) => e.type === 'followup_enviado').at(-1);
  return !!fu && last.at >= fu.at && at > fu.at;
}

/** O lead recebeu follow-up desde que entrou na etapa atual (a etapa é alvo de alguma campanha, de qualquer PC). */
const followedUpHere = (l: Pick<Lead, 'stage' | 'history'>) => lastFollowup(l) !== undefined;

/**
 * A resposta do cliente muda a etapa: lead na etapa da automação "sem resposta", numa etapa-alvo de follow-up (campanha
 * deste PC ou follow-up já recebido nesta etapa), ou "sem retorno" que ele respondeu. Volta desligada: nunca.
 */
export function replyMovesStage(l: Pick<Lead, 'stage' | 'history'>, at: string, r: StageRules): boolean {
  if (r.reply === null || l.stage === r.reply) return false;
  if (l.stage === r.lost || r.followupStages.includes(l.stage) || followedUpHere(l)) return true;
  return concludedButAnswered(l, at, r);
}

/**
 * Cliente escreveu: atualiza a última mensagem dele e, se a resposta muda a etapa (veja replyMovesStage), devolve o lead
 * à etapa configurada: mesmo dono, contagem zerada, `followup_respondido` se recebeu follow-up. Usado pelo runner, pelo
 * vendedor e pela autoridade.
 */
export function applyReply<T extends ReplyFields>(l: T, at: string, r: StageRules): T {
  const lastInboundAt = !l.lastInboundAt || at > l.lastInboundAt ? at : l.lastInboundAt;
  if (!replyMovesStage(l, at, r)) return { ...l, lastInboundAt };
  const reopened = concludedButAnswered(l, at, r);
  const replied = reopened || l.followupAttempts > 0;
  const history: LeadEvent[] = [...l.history, { at, type: 'etapa', from: l.stage, to: r.reply!, reason: replied ? REPLIED_REASON : 'Cliente voltou a falar' }];
  if (replied) history.push({ at, type: 'followup_respondido' });
  return { ...l, lastInboundAt, stage: r.reply!, followupAttempts: 0, history };
}
