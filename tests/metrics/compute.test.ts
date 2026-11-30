import { describe, expect, test } from 'vitest';
import { computeMetrics, formatFirstResponse, periodRange } from '../../src/metrics/compute';
import type { Lead, LeadEvent } from '../../src/shared/types';

const ev = (type: LeadEvent['type']): LeadEvent => ({ at: '2026-12-02T10:00:00Z', type });
const lead = (p: Partial<Lead>): Lead => ({
  id: 'x', phone: '5531900000000', name: 'Cli', ownerId: null, provisional: false, stage: 'novo', tags: [], botActive: false,
  noAutomation: false, followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [], ...p,
});
const R = { from: '2026-12-01', to: '2026-12-31' };

describe('computeMetrics', () => {
  test('métricas a partir dos dados locais', () => {
    const r = computeMetrics([
      lead({ id: '1', lastInboundAt: '2026-12-02T10:00:00Z', firstResponseMs: 60_000, history: [ev('bot_transferiu')], ownerId: 's2', stage: 'concluido' }),
      lead({ id: '2', lastInboundAt: '2026-12-02T11:00:00Z', firstResponseMs: 120_000, history: [ev('bot_saiu')], ownerId: 's3' }),
      lead({ id: '3', lastInboundAt: '2026-11-01T11:00:00Z' })], R);
    expect(r).toMatchObject({ total: 2, avgFirstResponseMs: 90_000, transferRate: 0.5, followupSent: 0, followupReplied: 0, recoveryRate: 0 });
    expect(r.bySeller).toEqual(expect.arrayContaining([{ sellerId: 's2', total: 1, concluded: 1 }, { sellerId: 's3', total: 1, concluded: 0 }]));
    expect(r.byStage).toEqual({ novo: 1, atendimento: 0, aguardando: 0, perdido: 0, sem_retorno: 0, concluido: 1 });
    expect(r.conversion).toBe(1);
  });

  test('sem dados: zeros sem NaN', () => {
    const r = computeMetrics([], R);
    expect(r).toMatchObject({ total: 0, avgFirstResponseMs: null, transferRate: 0 });
    expect(r.bySeller).toEqual([]);
  });

  test('intervalo inclusivo pela data local; sem lastInboundAt fica de fora', () => {
    const at = (d: Date) => d.toISOString();
    const r = computeMetrics([
      lead({ id: 'a', lastInboundAt: at(new Date(2026, 11, 1, 0, 0, 1)) }),
      lead({ id: 'b', lastInboundAt: at(new Date(2026, 11, 31, 23, 59, 59)) }),
      lead({ id: 'c', lastInboundAt: at(new Date(2026, 10, 30, 23, 59, 59)) }),
      lead({ id: 'd', lastInboundAt: at(new Date(2027, 0, 1, 0, 0, 1)) }),
      lead({ id: 'e' })], R);
    expect(r.total).toBe(2);
  });

  test('taxa de transferência 0 quando o bot não atuou; média ignora quem não tem 1ª resposta', () => {
    const r = computeMetrics([lead({ lastInboundAt: '2026-12-02T10:00:00Z', firstResponseMs: 30_000 }), lead({ lastInboundAt: '2026-12-02T10:00:00Z' })], R);
    expect(r.transferRate).toBe(0);
    expect(r.avgFirstResponseMs).toBe(30_000);
  });

  test('filtro por vendedor e balde sem dono', () => {
    const ls = [
      lead({ id: '1', lastInboundAt: '2026-12-02T10:00:00Z', ownerId: 's2' }),
      lead({ id: '2', lastInboundAt: '2026-12-02T10:00:00Z', ownerId: null }),
      lead({ id: '3', lastInboundAt: '2026-12-02T10:00:00Z', ownerId: 's3' })];
    expect(computeMetrics(ls, R, 's2')).toMatchObject({ total: 1, bySeller: [{ sellerId: 's2', total: 1, concluded: 0 }] });
    expect(computeMetrics(ls, R).bySeller).toEqual(expect.arrayContaining([{ sellerId: null, total: 1, concluded: 0 }]));
  });
});

test('follow-up: enviados, responderam e recuperados no período (comunicado não conta)', () => {
  const e = (type: LeadEvent['type'], at = '2026-12-02T10:00:00Z'): LeadEvent => ({ at, type });
  const leads = [
    lead({ id: '1', ownerId: 's2', history: [e('followup_enviado'), e('followup_enviado'), e('followup_respondido')] }),
    lead({ id: '2', ownerId: 's3', history: [e('followup_enviado'), e('comunicado_enviado')] }),
    lead({ id: '3', ownerId: 's3', history: [e('followup_enviado', '2026-11-01T10:00:00Z')] }),
  ];
  expect(computeMetrics(leads, R)).toMatchObject({ followupSent: 3, followupReplied: 1, recoveryRate: 0.5 });
  expect(computeMetrics(leads, R, 's3')).toMatchObject({ followupSent: 1, followupReplied: 0, recoveryRate: 0 });
});

test('formatFirstResponse em m:ss', () => {
  expect(formatFirstResponse(null)).toBe('—');
  expect(formatFirstResponse(90_000)).toBe('1:30');
  expect(formatFirstResponse(5_000)).toBe('0:05');
  expect(formatFirstResponse(3_725_000)).toBe('62:05');
});

test('periodRange: hoje, 7 e 30 dias (inclusivo)', () => {
  const now = new Date(2026, 11, 10, 15, 0);
  expect(periodRange('hoje', now)).toEqual({ from: '2026-12-10', to: '2026-12-10' });
  expect(periodRange('7d', now)).toEqual({ from: '2026-12-04', to: '2026-12-10' });
  expect(periodRange('30d', now)).toEqual({ from: '2026-11-11', to: '2026-12-10' });
});
