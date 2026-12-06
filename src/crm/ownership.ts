import { isIndividualChat, todayLocal } from '../shared/ids';
import type { InboundMsg } from '../shared/messages';
import type { Lead, Role, Seller, Settings, WeekHours } from '../shared/types';

const DAY_MS = 86_400_000;

/**
 * O bot só entra num contato novo ou num lead que voltou depois de `retornoDias` sem conversa.
 * Nunca em grupo/status, em mensagem nossa, em contato "não automatizar" ou com sessão em andamento.
 */
export function shouldBotStart(i: { lead: Lead | null; msg: InboundMsg; settings: Settings; now: Date; hasActiveSession: boolean }): boolean {
  const { lead, msg, settings, now } = i;
  if (!settings.botEnabled || i.hasActiveSession) return false;
  if (msg.isGroup || msg.isStatus || msg.fromMe || !isIndividualChat(msg.chatId)) return false;
  if (lead?.noAutomation) return false;
  return isNewOrReturning(lead, now, settings.retornoDias);
}

/** Contato novo (sem lead ou sem conversa) ou que voltou depois de `retornoDias` sem conversa: o momento em que o bot entraria. */
export function isNewOrReturning(lead: Pick<Lead, 'lastInboundAt' | 'lastOutboundAt'> | null, now: Date, retornoDias: number): boolean {
  if (!lead) return true;
  const times = [lead.lastInboundAt, lead.lastOutboundAt].filter((t): t is string => !!t).map((t) => Date.parse(t));
  if (!times.length) return true;
  return now.getTime() - Math.max(...times) > retornoDias * DAY_MS;
}

/** 'HH:MM' → minutos desde a meia-noite ('24:00' = 1440). */
function minutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
}

const dayOf = (d: Date) => d.getDay() as keyof WeekHours;

/** Dentro do horário de atendimento (hora local; abertura inclusiva, fechamento exclusivo). */
export function isWithinHours(h: WeekHours, now: Date): boolean {
  const d = h[dayOf(now)];
  if (!d) return false;
  const t = now.getHours() * 60 + now.getMinutes();
  return t >= minutes(d.open) && t < minutes(d.close);
}

/** Data local (YYYY-MM-DD) da próxima abertura depois de `now`; 'nunca' se não abre em nenhum dia. */
export function nextOpeningDate(h: WeekHours, now: Date): string {
  const t = now.getHours() * 60 + now.getMinutes();
  for (let i = 0; i <= 7; i++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const d = h[dayOf(day)];
    if (d && minutes(d.open) < minutes(d.close) && (i > 0 || minutes(d.open) > t)) return todayLocal(day);
  }
  return 'nunca';
}

export type LeadAccess = 'editar' | 'pegar' | 'ler' | null;

/**
 * O que este PC pode fazer com o lead (ou a conversa sem lead). Gerente edita tudo. Vendedor: os próprios leads;
 * sem dono, pega se tiver `pegarFila`; dos outros, só lê se tiver `verOutros`. `null` = não aparece.
 */
export function leadAccess(lead: Pick<Lead, 'ownerId'> | null | undefined, role: Role | null, me: Seller | null): LeadAccess {
  if (role !== 'vendedor') return 'editar';
  if (!me) return null;
  const owner = lead?.ownerId ?? null;
  if (owner === me.id) return 'editar';
  if (owner === null) return me.perms.pegarFila ? 'pegar' : me.perms.verOutros ? 'ler' : null;
  return me.perms.verOutros ? 'ler' : null;
}
