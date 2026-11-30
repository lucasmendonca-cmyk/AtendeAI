// Métricas do dashboard: funções puras sobre os leads locais.
import { todayLocal } from '../shared/ids';
import type { Lead, Stage } from '../shared/types';

export interface Metrics {
  total: number;
  avgFirstResponseMs: number | null;
  /** 0..1 */
  transferRate: number;
  byStage: Record<Stage, number>;
  bySeller: Array<{ sellerId: string | null; total: number; concluded: number }>;
  /** Preenchidos pelo follow-up (Tarefa 19b); por ora sempre 0. */
  followupSent: number;
  followupReplied: number;
  recoveryRate: number;
}

export type Period = 'hoje' | '7d' | '30d';
export const STAGES: Stage[] = ['novo', 'atendimento', 'aguardando', 'perdido', 'concluido'];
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

export function computeMetrics(leads: Lead[], range: { from: string; to: string }, sellerId?: string): Metrics {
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

  const byStage = Object.fromEntries(STAGES.map((s) => [s, 0])) as Record<Stage, number>;
  const sellers = new Map<string | null, { sellerId: string | null; total: number; concluded: number }>();
  for (const l of inRange) {
    if (l.stage in byStage) byStage[l.stage]++;
    const k = l.ownerId ?? null;
    const row = sellers.get(k) ?? { sellerId: k, total: 0, concluded: 0 };
    row.total++;
    if (l.stage === 'concluido') row.concluded++;
    sellers.set(k, row);
  }

  return {
    total: inRange.length, avgFirstResponseMs, transferRate, byStage, bySeller: [...sellers.values()],
    followupSent: 0, followupReplied: 0, recoveryRate: 0,
  };
}
