import { describe, expect, test } from 'vitest';
import {
  applyReply, campaignProblem, defaultCampaign, dueFollowups, exhaustedLeads, inSchedule, isOptOut, limitPerHour, markLostLeads, normalizeCampaign,
  pickMessage, type FollowupConfig,
} from '../../src/followup/rules';
import { stageRules } from '../../src/crm/funnel';
import type { Lead } from '../../src/shared/types';

const R = stageRules(null);

const now = new Date(2026, 11, 1, 10, 0); // terça, 10:00
const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString();
const lead = (o: Partial<Lead> = {}): Lead => ({
  id: 'x@c.us', phone: 'x', name: 'X', ownerId: null, provisional: false, stage: 'novo', tags: [], botActive: false, noAutomation: false,
  followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [], ...o,
});
const msg = (id: string) => ({ id, text: `t-${id}`, attachments: [] });
const cfg = (o: Partial<FollowupConfig> = {}): FollowupConfig => ({ ...defaultCampaign('c1'), enabled: true, messages: [msg('m1')], ...o });

test('lead vira perdido após X dias sem resposta do cliente', () => {
  const l = lead({ stage: 'aguardando', lastInboundAt: daysAgo(5), lastOutboundAt: daysAgo(3) });
  expect(markLostLeads([l], cfg({ lostAfterDays: 3 }), now, R)).toEqual([{ leadId: l.id, to: 'perdido' }]);
  expect(markLostLeads([{ ...l, lastOutboundAt: daysAgo(2) }], cfg({ lostAfterDays: 3 }), now, R)).toEqual([]);
  expect(markLostLeads([{ ...l, lastInboundAt: null }], cfg(), now, R)).toEqual([]); // nunca conversou
  expect(markLostLeads([{ ...l, lastInboundAt: daysAgo(1) }], cfg(), now, R)).toEqual([]); // cliente falou por último
  expect(markLostLeads([{ ...l, stage: 'concluido' }], cfg(), now, R)).toEqual([]);
});

test('só o dono envia; sem dono só o gerente', () => {
  const ls = [lead({ id: 'a', stage: 'perdido', ownerId: 's2', lastInboundAt: daysAgo(9) }), lead({ id: 'b', stage: 'perdido', ownerId: null, lastInboundAt: daysAgo(9) })];
  expect(dueFollowups(ls, cfg(), { sellerId: 's2', role: 'vendedor' }, now).map(l => l.id)).toEqual(['a']);
  expect(dueFollowups(ls, cfg(), { sellerId: 's1', role: 'gerente' }, now).map(l => l.id)).toEqual(['b']);
});

describe('dueFollowups (follow-up)', () => {
  const me = { sellerId: null, role: 'gerente' as const };
  const base = lead({ stage: 'perdido', lastInboundAt: daysAgo(9) });
  test('respeita tentativas, intervalo, "não automatizar" e quem nunca escreveu', () => {
    expect(dueFollowups([base], cfg(), me, now)).toHaveLength(1);
    expect(dueFollowups([{ ...base, followupAttempts: 3 }], cfg(), me, now)).toEqual([]);
    expect(dueFollowups([{ ...base, followupAttempts: 1, followupLastAt: daysAgo(2) }], cfg({ attemptEveryDays: 3 }), me, now)).toEqual([]);
    expect(dueFollowups([{ ...base, followupAttempts: 1, followupLastAt: daysAgo(3) }], cfg({ attemptEveryDays: 3 }), me, now)).toHaveLength(1);
    expect(dueFollowups([{ ...base, noAutomation: true }], cfg(), me, now)).toEqual([]);
    expect(dueFollowups([{ ...base, lastInboundAt: null }], cfg(), me, now)).toEqual([]);
    expect(dueFollowups([{ ...base, stage: 'atendimento' }], cfg(), me, now)).toEqual([]);
  });
  test('cliente escreveu depois da nossa última mensagem, antes do 1º follow-up: não é devido', () => {
    const l = { ...base, followupAttempts: 0, followupLastAt: null, lastInboundAt: new Date(now.getTime() - 6 * 60_000).toISOString(), lastOutboundAt: daysAgo(4) };
    expect(dueFollowups([l], cfg(), me, now)).toEqual([]);
  });
  test('sem nenhuma mensagem nossa registrada, a referência é a entrada em "perdido"', () => {
    const h = [{ at: daysAgo(3), type: 'etapa' as const, from: 'atendimento', to: 'perdido' }];
    expect(dueFollowups([{ ...base, lastOutboundAt: null, lastInboundAt: daysAgo(2), history: h }], cfg(), me, now)).toEqual([]);
    expect(dueFollowups([{ ...base, lastOutboundAt: null, lastInboundAt: daysAgo(4), history: h }], cfg(), me, now)).toHaveLength(1);
  });
  test('cliente respondeu depois do último follow-up: para', () => {
    expect(dueFollowups([{ ...base, followupAttempts: 1, followupLastAt: daysAgo(5), lastInboundAt: daysAgo(4) }], cfg(), me, now)).toEqual([]);
  });
  test('etiquetas restringem o follow-up', () => {
    expect(dueFollowups([base], cfg({ tags: ['vip'] }), me, now)).toEqual([]);
    expect(dueFollowups([{ ...base, tags: ['vip'] }], cfg({ tags: ['vip', 'quente'] }), me, now)).toHaveLength(1);
  });
});

test('comunicado por etiqueta: só quem tem vip ou quente, 1 vez cada, qualquer etapa', () => {
  const me = { sellerId: 's1', role: 'vendedor' as const };
  const c = cfg({ kind: 'comunicado', tags: ['vip', 'quente'], maxAttempts: 1 });
  const ls = [
    lead({ id: 'a', ownerId: 's1', stage: 'concluido', tags: ['vip'], lastInboundAt: daysAgo(1) }),
    lead({ id: 'b', ownerId: 's1', stage: 'novo', tags: ['quente', 'x'], lastInboundAt: daysAgo(1) }),
    lead({ id: 'c', ownerId: 's1', stage: 'perdido', tags: ['frio'], lastInboundAt: daysAgo(1) }),
    lead({ id: 'd', ownerId: 's1', stage: 'atendimento', tags: ['vip'], lastInboundAt: daysAgo(1), history: [{ at: daysAgo(1), type: 'comunicado_enviado', campaignId: 'c1' }] }),
    lead({ id: 'e', ownerId: 's1', tags: ['vip'], lastInboundAt: null }),
    lead({ id: 'f', ownerId: 's2', tags: ['vip'], lastInboundAt: daysAgo(1) }),
  ];
  expect(dueFollowups(ls, c, me, now).map((l) => l.id)).toEqual(['a', 'b']);
  expect(dueFollowups(ls, { ...c, tags: [] }, me, now)).toEqual([]);
  expect(normalizeCampaign({ ...c, maxAttempts: 3 }).maxAttempts).toBe(1);
  expect(campaignProblem({ ...c, tags: [] })).toMatch(/etiqueta/);
});

test('palavra de saída bloqueia para sempre', () => {
  expect(isOptOut('Pode PARAR de mandar')).toBe(false);
  expect(isOptOut('parar')).toBe(true); expect(isOptOut('Não quero')).toBe(true); expect(isOptOut('sair por favor')).toBe(true);
  expect(isOptOut('PARE')).toBe(true); expect(isOptOut('cancelar')).toBe(true); expect(isOptOut('sairam todos')).toBe(false);
});

test('sorteio entre 4 sem repetir a última', () => {
  const ms = [1,2,3,4].map(i => ({ id: `m${i}`, text: `t${i}`, attachments: [] }));
  expect(pickMessage(ms, () => 0, 'm1').id).not.toBe('m1');
  expect(pickMessage(ms, () => 0.999, 'm4').id).toBe('m3');
  expect(pickMessage([ms[0]], () => 0.5, 'm1').id).toBe('m1');
});

test('janela e dias', () => {
  const c = cfg();
  expect(inSchedule(c, now)).toBe(true);
  expect(inSchedule(c, new Date(2026, 11, 1, 17, 0))).toBe(false);
  expect(inSchedule(c, new Date(2026, 11, 1, 8, 59))).toBe(false);
  expect(inSchedule(c, new Date(2026, 11, 6, 10, 0))).toBe(false); // domingo
});

test('applyReply: só o lead perdido muda de etapa', () => {
  const at = now.toISOString();
  const l = lead({ stage: 'perdido', followupAttempts: 2, lastInboundAt: daysAgo(9), ownerId: 's2' });
  expect(applyReply(l, at, R)).toMatchObject({ stage: 'atendimento', ownerId: 's2', followupAttempts: 0, lastInboundAt: at });
  expect(applyReply({ ...l, followupAttempts: 0 }, at, R).history).toEqual([{ at, type: 'etapa', from: 'perdido', to: 'atendimento', reason: 'Cliente voltou a falar' }]);
  expect(applyReply({ ...l, stage: 'novo' }, at, R)).toMatchObject({ stage: 'novo', followupAttempts: 2, history: [], lastInboundAt: at });
});

test('concluído "Sem retorno" que o cliente respondeu reabre; conclusão comum ou resposta antiga não', () => {
  const fu = { at: daysAgo(4), type: 'followup_enviado' as const, campaignId: 'c1' };
  const done = { at: daysAgo(1), type: 'etapa' as const, from: 'perdido', to: 'sem_retorno', reason: 'Sem retorno após follow-up' };
  const l = lead({ stage: 'sem_retorno', ownerId: 's2', followupAttempts: 3, history: [fu, done] });
  const r = applyReply(l, daysAgo(2), R);
  expect(r).toMatchObject({ stage: 'atendimento', ownerId: 's2', followupAttempts: 0 });
  expect(r.history.slice(-2)).toMatchObject([{ type: 'etapa', from: 'sem_retorno', to: 'atendimento', reason: 'Respondeu ao follow-up' }, { type: 'followup_respondido' }]);
  expect(applyReply(l, daysAgo(5), R).stage).toBe('sem_retorno'); // resposta anterior à última tentativa
  expect(applyReply({ ...l, history: [fu, { ...done, reason: undefined }] }, daysAgo(2), R).stage).toBe('sem_retorno');
  expect(applyReply({ ...l, history: [fu, done, { at: daysAgo(0.5), type: 'transferido' as const }] }, daysAgo(2), R).stage).toBe('sem_retorno');
  // Concluído por outro motivo (etapa de ganho) não reabre.
  expect(applyReply({ ...l, stage: 'concluido', history: [fu, { ...done, to: 'concluido' }] }, daysAgo(2), R).stage).toBe('concluido');
});

test('limite por hora: teto do grupo prevalece, entre 1 e 30', () => {
  expect(limitPerHour({ perHour: 10 }, undefined)).toBe(10);
  expect(limitPerHour({ perHour: 10 }, 20)).toBe(20);
  expect(limitPerHour({ perHour: 10 }, 99)).toBe(30);
});

test('tentativas esgotadas: conclui só depois do prazo e sem resposta', () => {
  const ev = { at: daysAgo(4), type: 'followup_enviado' as const, campaignId: 'c1', concludeAt: daysAgo(1) };
  const l = lead({ stage: 'perdido', followupAttempts: 3, lastInboundAt: daysAgo(20), history: [ev] });
  expect(exhaustedLeads([l], now, R)).toEqual([l.id]);
  expect(exhaustedLeads([{ ...l, history: [{ ...ev, concludeAt: daysAgo(-1) }] }], now, R)).toEqual([]);
  expect(exhaustedLeads([{ ...l, lastInboundAt: daysAgo(2) }], now, R)).toEqual([]);
  expect(exhaustedLeads([{ ...l, history: [{ ...ev, concludeAt: undefined }] }], now, R)).toEqual([]);
  // Evento de um ciclo anterior em "perdido" não conta.
  const again = { ...l, history: [ev, { at: daysAgo(2), type: 'etapa' as const, from: 'atendimento', to: 'perdido' }] };
  expect(exhaustedLeads([again], now, R)).toEqual([]);
});

test('"sem resposta" não tira o lead de uma campanha: etapa-alvo deste PC ou follow-up já recebido na etapa', () => {
  const l = lead({ stage: 'aguardando', lastInboundAt: daysAgo(9), lastOutboundAt: daysAgo(4) });
  expect(markLostLeads([l], cfg(), now, R)).toEqual([{ leadId: l.id, to: 'perdido' }]);
  expect(markLostLeads([l], cfg(), now, stageRules(null, ['aguardando']))).toEqual([]);
  const fu = { ...l, history: [{ at: daysAgo(4), type: 'followup_enviado' as const, campaignId: 'cx' }] };
  expect(markLostLeads([fu], cfg(), now, R)).toEqual([]);
  // Follow-up de um ciclo anterior (o lead saiu e voltou para a etapa) não protege.
  const old = { ...fu, history: [...fu.history, { at: daysAgo(3.5), type: 'etapa' as const, from: 'atendimento', to: 'aguardando' }] };
  expect(markLostLeads([old], cfg(), now, R)).toEqual([{ leadId: l.id, to: 'perdido' }]);
});
