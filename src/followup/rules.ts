// Follow-up de leads perdidos e comunicados por etiqueta: regras puras (quem entra, quando, qual mensagem).
import type { Attachment, Lead, LeadEvent, Role } from '../shared/types';

export interface FollowupMsg { id: string; text: string; attachments: Attachment[] }

export interface FollowupConfig {
  id: string;
  name: string;
  kind: 'followup' | 'comunicado';
  /** Entra quem tiver qualquer uma. Comunicado: obrigatório (≥ 1). Follow-up: opcional, só restringe. */
  tags: string[];
  enabled: boolean;
  /** Dias sem resposta do cliente para o lead virar "perdido" (padrão 3). Vale a campanha do gerente. */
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
const DAY_MS = 86_400_000;

export function defaultCampaign(id: string, kind: FollowupConfig['kind'] = 'followup'): FollowupConfig {
  return {
    id, name: kind === 'comunicado' ? 'Comunicado' : 'Follow-up', kind, tags: [], enabled: false,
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
    lostAfterDays: clampInt(c.lostAfterDays, 1, 365, 3),
    attemptEveryDays: clampInt(c.attemptEveryDays, 1, 365, 3),
    maxAttempts: c.kind === 'comunicado' ? 1 : c.maxAttempts === 1 ? 1 : 3,
    gapSec: { min, max: Math.max(min, clampInt(c.gapSec?.max, 0, 3600, 300)) },
    perHour: clampInt(c.perHour, 1, PER_HOUR_MAX, PER_HOUR_DEFAULT),
    messages: (c.messages ?? []).slice(0, MAX_MESSAGES),
  };
}

/** Problema que impede a campanha de enviar (texto para o usuário), ou null. */
export function campaignProblem(c: FollowupConfig): string | null {
  if (c.kind === 'comunicado' && !c.tags.length) return 'Escolha pelo menos uma etiqueta para o comunicado.';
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
const OPEN: ReadonlySet<string> = new Set(['novo', 'atendimento', 'aguardando']);

/** Leads abertos em que a última mensagem foi nossa há `lostAfterDays` dias ou mais. Quem nunca escreveu fica de fora. */
export function markLostLeads(leads: Lead[], cfg: Pick<FollowupConfig, 'lostAfterDays'>, now: Date): Array<{ leadId: string; to: 'perdido' }> {
  return leads.filter((l) => {
    if (!OPEN.has(l.stage) || !l.lastInboundAt || !l.lastOutboundAt) return false;
    const out = ms(l.lastOutboundAt);
    return out > ms(l.lastInboundAt) && now.getTime() - out >= cfg.lostAfterDays * DAY_MS;
  }).map((l) => ({ leadId: l.id, to: 'perdido' as const }));
}

/** Quem cuida do lead neste PC: o dono; sem dono, o gerente. */
const mine = (l: Lead, me: { sellerId: string | null; role: Role }) =>
  (l.ownerId !== null && l.ownerId === me.sellerId) || (l.ownerId === null && me.role === 'gerente');

/**
 * Nossa última mensagem ao lead: o último follow-up ou, antes dele, a última mensagem enviada.
 * Sem nenhuma das duas, vale a entrada em "perdido".
 */
export const lastOurs = (l: Pick<Lead, 'followupLastAt' | 'lastOutboundAt' | 'history'>): string | null => {
  const a = l.followupLastAt;
  const b = l.lastOutboundAt;
  if (!a && !b) return perdidoSince(l);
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
    if (l.stage !== 'perdido' || !hasTag(l, cfg.tags) || l.followupAttempts >= cfg.maxAttempts) return false;
    // O cliente escreveu depois da nossa última mensagem (follow-up ou não): para (o gerente devolve o lead ao atendimento).
    if (ms(l.lastInboundAt) > ms(lastOurs(l))) return false;
    if (!l.followupLastAt) return true;
    return now.getTime() - ms(l.followupLastAt) >= cfg.attemptEveryDays * DAY_MS;
  });
}

/** Último follow-up enviado ao lead no ciclo atual em "perdido" (o mais recente por data). */
const lastFollowup = (l: Lead): LeadEvent | undefined => {
  const since = perdidoSince(l) ?? '';
  return l.history.filter((e) => e.type === 'followup_enviado' && e.at >= since).sort((a, b) => a.at.localeCompare(b.at)).at(-1);
};

/** Gerente: leads em "perdido" cuja última tentativa venceu sem resposta do cliente. */
export function exhaustedLeads(leads: Lead[], now: Date): string[] {
  return leads.filter((l) => {
    if (l.stage !== 'perdido') return false;
    const e = lastFollowup(l);
    if (!e?.concludeAt || ms(e.concludeAt) > now.getTime()) return false;
    return !(ms(l.lastInboundAt) > ms(e.at));
  }).map((l) => l.id);
}

/** Início do ciclo atual em "perdido" (última vez que o lead entrou na etapa), para chaves de envio de ciclos antigos. */
export function perdidoSince(l: Pick<Lead, 'history'>): string | null {
  let at: string | null = null;
  for (const e of l.history) if (e.type === 'etapa' && e.to === 'perdido' && (!at || e.at > at)) at = e.at;
  return at;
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
 * Lead concluído pelo gerente por "Sem retorno após follow-up" cuja última tentativa o cliente respondeu (a resposta chegou
 * ao gerente depois da conclusão): a conclusão é o evento mais recente, veio depois do último follow-up, e a resposta também.
 */
export function concludedButAnswered(l: Pick<Lead, 'stage' | 'history'>, at: string): boolean {
  if (l.stage !== 'concluido') return false;
  const h = byAt(l.history);
  const last = h.at(-1);
  if (!last || last.type !== 'etapa' || last.to !== 'concluido' || last.reason !== CONCLUDE_REASON) return false;
  const fu = h.filter((e) => e.type === 'followup_enviado').at(-1);
  return !!fu && last.at >= fu.at && at > fu.at;
}

/** A resposta do cliente muda a etapa (perdido, ou concluído sem retorno que ele respondeu). */
export const replyMovesStage = (l: Pick<Lead, 'stage' | 'history'>, at: string) => l.stage === 'perdido' || concludedButAnswered(l, at);

/**
 * Cliente escreveu: atualiza a última mensagem dele e, se o lead estava em "perdido" (ou concluído sem retorno, mas a
 * resposta é à última tentativa), devolve ao atendimento: mesmo dono, contagem zerada, `followup_respondido` se recebeu
 * follow-up. Usado pelo runner, pelo vendedor e pela autoridade.
 */
export function applyReply<T extends ReplyFields>(l: T, at: string): T {
  const lastInboundAt = !l.lastInboundAt || at > l.lastInboundAt ? at : l.lastInboundAt;
  if (!replyMovesStage(l, at)) return { ...l, lastInboundAt };
  const reopened = l.stage === 'concluido';
  const replied = reopened || l.followupAttempts > 0;
  const history: LeadEvent[] = [...l.history, { at, type: 'etapa', from: l.stage, to: 'atendimento', reason: replied ? REPLIED_REASON : 'Cliente voltou a falar' }];
  if (replied) history.push({ at, type: 'followup_respondido' });
  return { ...l, lastInboundAt, stage: 'atendimento', followupAttempts: 0, history };
}
