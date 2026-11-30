// Métricas do dashboard: funções puras sobre os leads locais.
import { conversion, DEFAULT_FUNNEL, stageMark } from '../crm/funnel';
import { todayLocal } from '../shared/ids';
import type { FunnelStage, Lead, Stage } from '../shared/types';

export interface Metrics {
  total: number;
  avgFirstResponseMs: number | null;
  /** 0..1 */
  transferRate: number;
  /** Conversas por etapa do funil (todas as etapas, mesmo com zero). */
  byStage: Record<Stage, number>;
  /** `concluded`: leads em etapa marcada como ganho. */
  bySeller: Array<{ sellerId: string | null; total: number; concluded: number }>;
  /** 0..1: ganho ÷ (ganho + perdido) pela marca da etapa atual; null sem nenhum dos dois. */
  conversion: number | null;
  /** Follow-ups enviados no período (mensagens; comunicados não contam). */
  followupSent: number;
  /** Clientes que responderam a um follow-up no período. */
  followupReplied: number;
  /** 0..1: leads que responderam / leads que receberam follow-up no período. */
  recoveryRate: number;
}

export type Period = 'hoje' | '7d' | '30d';
const BOT_EVENTS = new Set(['bot_transferiu', 'bot_saiu']);

/** Intervalo inclusivo de datas locais terminando hoje. */
export function periodRange(p: Period, now: Date = new Date()): { from: string; to: string } {
  const days = p === 'hoje' ? 0 : p === '7d' ? 6 : 29;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);
  return { from: todayLocal(start), to: todayLocal(now) };
}

/** Tempo médio de 1ª resposta como "m:ss"; "—" quando não há. */
export function formatFirstResponse(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return '—';
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function computeMetrics(
  leads: Lead[], range: { from: string; to: string }, sellerId?: string, funnel: readonly FunnelStage[] = DEFAULT_FUNNEL,
): Metrics {
  const inRange = leads.filter((l) => {
    if (!l.lastInboundAt) return false;
    const t = Date.parse(l.lastInboundAt);
    if (!Number.isFinite(t)) return false;
    const day = todayLocal(new Date(t));
    return day >= range.from && day <= range.to && (sellerId === undefined || l.ownerId === sellerId);
  });

  const times = inRange.map((l) => l.firstResponseMs).filter((v): v is number => typeof v === 'number');
  const avgFirstResponseMs = times.length ? times.reduce((a, b) => a + b, 0) / times.length : null;

  const botActed = inRange.filter((l) => l.history.some((e) => BOT_EVENTS.has(e.type)));
  const transferred = botActed.filter((l) => l.history.some((e) => e.type === 'bot_transferiu'));
  const transferRate = botActed.length ? transferred.length / botActed.length : 0;

  const byStage: Record<Stage, number> = Object.fromEntries(funnel.map((s) => [s.id, 0]));
  const sellers = new Map<string | null, { sellerId: string | null; total: number; concluded: number }>();
  for (const l of inRange) {
    if (Object.hasOwn(byStage, l.stage)) byStage[l.stage]++;
    const k = l.ownerId ?? null;
    const row = sellers.get(k) ?? { sellerId: k, total: 0, concluded: 0 };
    row.total++;
    if (stageMark(funnel, l.stage) === 'ganho') row.concluded++;
    sellers.set(k, row);
  }

  return {
    total: inRange.length, avgFirstResponseMs, transferRate, byStage, bySeller: [...sellers.values()], conversion: conversion(inRange, funnel),
    ...followupMetrics(leads, range, sellerId),
  };
}

/** Contados pelos eventos do histórico dentro do período (o lead não precisa ter conversado no período). */
function followupMetrics(leads: Lead[], range: { from: string; to: string }, sellerId?: string) {
  const inDay = (at: string) => {
    const t = Date.parse(at);
    if (!Number.isFinite(t)) return false;
    const day = todayLocal(new Date(t));
    return day >= range.from && day <= range.to;
  };
  let followupSent = 0;
  let followupReplied = 0;
  let sentLeads = 0;
  let repliedLeads = 0;
  for (const l of leads) {
    if (sellerId !== undefined && l.ownerId !== sellerId) continue;
    const sent = l.history.filter((e) => e.type === 'followup_enviado' && inDay(e.at)).length;
    const replied = l.history.filter((e) => e.type === 'followup_respondido' && inDay(e.at)).length;
    followupSent += sent;
    followupReplied += replied;
    if (sent) sentLeads++;
    if (replied) repliedLeads++;
  }
  const recoveryRate = sentLeads ? Math.min(1, repliedLeads / sentLeads) : 0;
  return { followupSent, followupReplied, recoveryRate };
}
