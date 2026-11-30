import { describe, expect, test } from 'vitest';
import {
  addStage, conversion, DEFAULT_AUTOMATIONS, DEFAULT_FUNNEL, entryStage, funnelOf, moveStage, stageRules, stageSince, updateStage,
} from '../../src/crm/funnel';
import { EXAMPLE_FLOW, validateFlow, type Flow } from '../../src/flow/schema';
import { applyReply, campaignProblem, defaultCampaign, dueFollowups, exhaustedLeads, markLostLeads } from '../../src/followup/rules';
import type { FunnelStage, Lead, Seller } from '../../src/shared/types';
import { applyRequests } from '../../src/sync/authority';
import { DEFAULT_PERMS } from '../../src/sync/membership';
import { applyGroupOp, openLeadCount } from '../../src/sync/manage';
import { emptyGroup, type GroupState, type SharedLead } from '../../src/sync/protocol';

const DAY = 86_400_000;
const now = new Date('2026-12-10T12:00:00Z');
const daysAgo = (n: number) => new Date(now.getTime() - n * DAY).toISOString();
const lead = (p: Partial<Lead> = {}): Lead => ({
  id: 'x@c.us', phone: 'x', name: 'X', ownerId: null, provisional: false, stage: 'novo', tags: [], botActive: false, noAutomation: false,
  followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [], ...p,
});
const shared = (id: string, p: Partial<SharedLead> = {}): SharedLead => {
  const { botActive: _b, ...l } = lead({ id, phone: id.split('@')[0], ...p });
  return l;
};
const seller = (id: string, pcId: string): Seller => ({ id, name: id, color: '#000000', pcId, absent: false, perms: { ...DEFAULT_PERMS, moverFunil: true } });
const group = (leads: SharedLead[], patch: Partial<GroupState> = {}): GroupState => ({
  ...emptyGroup(), sellers: [seller('s2', 'pc2')], leads: Object.fromEntries(leads.map((l) => [l.id, l])), ...patch,
});
const ids = (f: readonly FunnelStage[]) => f.map((s) => s.id);

describe('funil', () => {
  test('funil padrão tem 6 etapas e entra na primeira', () => {
    expect(DEFAULT_FUNNEL.map((s) => [s.id, s.name, s.mark])).toEqual([
      ['novo', 'Novo', 'aberto'], ['atendimento', 'Em atendimento', 'aberto'], ['aguardando', 'Aguardando', 'aberto'],
      ['perdido', 'Perdido', 'perdido'], ['sem_retorno', 'Sem retorno', 'perdido'], ['concluido', 'Concluído', 'ganho'],
    ]);
    expect(DEFAULT_FUNNEL.every((s) => /^#[0-9a-f]{6}$/i.test(s.color))).toBe(true);
    expect(entryStage(DEFAULT_FUNNEL)).toBe('novo');
    expect(DEFAULT_AUTOMATIONS).toEqual({ lostStageId: 'perdido', exhaustedStageId: 'sem_retorno', replyStageId: 'atendimento' });
    // Pasta antiga, sem funil: vale o padrão. Funil próprio: entra na primeira etapa dele.
    expect(ids(funnelOf(emptyGroup()))).toEqual(ids(DEFAULT_FUNNEL));
    expect(ids(funnelOf({ funnel: undefined }))).toEqual(ids(DEFAULT_FUNNEL));
    const own = moveStage(DEFAULT_FUNNEL, 'aguardando', -1);
    expect(entryStage(moveStage(moveStage(own, 'aguardando', -1), 'aguardando', -1))).toBe('aguardando');
    // Lead criado pelo gerente (pedido de contato provisório) entra na primeira etapa do funil do grupo.
    const g = group([], { funnel: [{ id: 'k1', name: 'Entrada', color: '#123456', mark: 'aberto' }, ...DEFAULT_FUNNEL] });
    const s = applyRequests(g, [{ pcId: 'pc2', seq: 1, items: [{ reqId: 'r1', seq: 1, at: now.toISOString(), kind: 'provisorio', leadId: '5531900000009@c.us' }] }],
      { sellerByPc: { pc2: g.sellers[0] }, now: now.toISOString(), managerOnline: true });
    expect(s.leads['5531900000009@c.us'].stage).toBe('k1');
  });

  test('adicionar, editar e reordenar etapas', () => {
    const f = addStage(DEFAULT_FUNNEL, { id: 'ab12cd34', name: '  Proposta  ', color: '#AA00CC', mark: 'aberto' });
    expect(f.at(-1)).toEqual({ id: 'ab12cd34', name: 'Proposta', color: '#AA00CC', mark: 'aberto' });
    const e = updateStage(f, 'ab12cd34', { name: 'Proposta enviada', color: 'vermelho', mark: 'ganho' });
    expect(e.at(-1)).toMatchObject({ name: 'Proposta enviada', color: '#AA00CC', mark: 'ganho' });
    expect(ids(moveStage(DEFAULT_FUNNEL, 'novo', -1))).toEqual(ids(DEFAULT_FUNNEL));
    expect(ids(moveStage(DEFAULT_FUNNEL, 'novo', 1)).slice(0, 2)).toEqual(['atendimento', 'novo']);
    expect(DEFAULT_FUNNEL[0].id).toBe('novo'); // funções puras: o padrão não muda
  });

  test('excluir etapa move leads para o destino', () => {
    const g = group([shared('5531900000001@c.us', { stage: 'aguardando', followupAttempts: 2, ownerId: 's2' }), shared('5531900000002@c.us', { stage: 'novo' })]);
    const s = applyGroupOp(g, { t: 'deleteStage', id: 'aguardando', targetId: 'perdido' });
    expect(ids(funnelOf(s))).not.toContain('aguardando');
    expect(s.leads['5531900000001@c.us']).toMatchObject({ stage: 'perdido', ownerId: 's2', followupAttempts: 0 });
    expect(s.leads['5531900000001@c.us'].history.at(-1)).toMatchObject({ type: 'etapa', from: 'aguardando', to: 'perdido', reason: 'Etapa excluída' });
    expect(s.leads['5531900000002@c.us']).toEqual(g.leads['5531900000002@c.us']);
    // Com leads, o destino precisa existir e ser outra etapa.
    expect(() => applyGroupOp(g, { t: 'deleteStage', id: 'aguardando', targetId: null })).toThrow(/destino/);
    expect(() => applyGroupOp(g, { t: 'deleteStage', id: 'aguardando', targetId: 'aguardando' })).toThrow(/destino/);
    expect(() => applyGroupOp(g, { t: 'deleteStage', id: 'aguardando', targetId: 'nao_existe' })).toThrow(/destino/);
    // Etapa vazia: sem destino.
    expect(ids(funnelOf(applyGroupOp(g, { t: 'deleteStage', id: 'concluido', targetId: null })))).not.toContain('concluido');
  });

  test('automações: só etapas que existem ("sem resposta" pode desligar); leads encerrados mantêm o dono', () => {
    const g = group([shared('5531900000001@c.us', { ownerId: 's2', stage: 'sem_retorno' }), shared('5531900000002@c.us', { ownerId: 's2', stage: 'perdido' })]);
    const a = { lostStageId: null, exhaustedStageId: 'concluido', replyStageId: 'novo' };
    expect(applyGroupOp(g, { t: 'setAutomations', automations: a }).automations).toEqual(a);
    expect(() => applyGroupOp(g, { t: 'setAutomations', automations: { ...a, replyStageId: 'nao_existe' } })).toThrow(/existam no funil/);
    expect(openLeadCount(g, 's2')).toBe(1);
    const s = applyGroupOp(g, { t: 'deleteSeller', sellerId: 's2', destino: null });
    expect(s.leads['5531900000001@c.us'].ownerId).toBe('s2');
    expect(s.leads['5531900000002@c.us'].ownerId).toBeNull();
  });

  test('não exclui a última etapa', () => {
    const one: FunnelStage[] = [{ id: 'so', name: 'Única', color: '#000000', mark: 'aberto' }];
    expect(() => applyGroupOp(group([], { funnel: one }), { t: 'deleteStage', id: 'so', targetId: null })).toThrow(/pelo menos uma etapa/);
  });

  test('pedido de vendedor para etapa inexistente é ignorado sem derrubar o lote', () => {
    const g = group([shared('5531900000001@c.us', { ownerId: 's2' })]);
    const req = (seq: number, stage: string) => ({ reqId: `r${seq}`, seq, at: daysAgo(0), kind: 'etapa' as const, leadId: '5531900000001@c.us', stage });
    const s = applyRequests(g, [{ pcId: 'pc2', seq: 2, items: [req(1, 'apagada'), req(2, 'aguardando')] }],
      { sellerByPc: { pc2: g.sellers[0] }, now: now.toISOString(), managerOnline: true });
    expect(s.acks.pc2.results).toEqual({ r1: { ok: false, reason: 'invalido' }, r2: { ok: true } });
    expect(s.acks.pc2.lastReqSeq).toBe(2);
    expect(s.leads['5531900000001@c.us'].stage).toBe('aguardando');
  });

  test('campanha de follow-up usa a etapa escolhida', () => {
    const me = { sellerId: 's2', role: 'vendedor' as const };
    const base = { ownerId: 's2', lastInboundAt: daysAgo(9), lastOutboundAt: daysAgo(8) };
    const leads = [lead({ ...base, id: 'a', stage: 'perdido' }), lead({ ...base, id: 'b', stage: 'aguardando' })];
    const cfg = { ...defaultCampaign('c1'), enabled: true };
    expect(cfg.stageId).toBe('perdido');
    expect(dueFollowups(leads, cfg, me, now).map((l) => l.id)).toEqual(['a']);
    expect(dueFollowups(leads, { ...cfg, stageId: 'aguardando' }, me, now).map((l) => l.id)).toEqual(['b']);
    // O ciclo na etapa começa quando o lead entrou nela.
    const h = [{ at: daysAgo(4), type: 'etapa' as const, from: 'novo', to: 'aguardando' }, { at: daysAgo(2), type: 'etapa' as const, from: 'aguardando', to: 'perdido' }];
    expect(stageSince(lead({ history: h }), 'aguardando')).toBe(daysAgo(4));
    expect(stageSince(lead({ history: h }), 'perdido')).toBe(daysAgo(2));
  });

  test('automação com etapa excluída fica desligada', () => {
    const funnel = DEFAULT_FUNNEL.filter((s) => s.id !== 'perdido' && s.id !== 'sem_retorno');
    const r = stageRules({ funnel, automations: DEFAULT_AUTOMATIONS });
    expect(r).toMatchObject({ lost: null, exhausted: null, reply: 'atendimento' });
    const stale = lead({ stage: 'aguardando', lastInboundAt: daysAgo(9), lastOutboundAt: daysAgo(8) });
    expect(markLostLeads([stale], { lostAfterDays: 3 }, now, stageRules(null))).toEqual([{ leadId: stale.id, to: 'perdido' }]);
    expect(markLostLeads([stale], { lostAfterDays: 3 }, now, r)).toEqual([]);
    const fu = lead({ stage: 'aguardando', history: [{ at: daysAgo(5), type: 'followup_enviado', campaignId: 'c1', concludeAt: daysAgo(2) }] });
    expect(exhaustedLeads([fu], now, stageRules(null))).toEqual([fu.id]);
    expect(exhaustedLeads([fu], now, r)).toEqual([]);
    // Lost desligada pelo gerente (null) também não move ninguém.
    expect(markLostLeads([stale], { lostAfterDays: 3 }, now, stageRules({ automations: { ...DEFAULT_AUTOMATIONS, lostStageId: null } }))).toEqual([]);
    // Campanha que aponta para etapa excluída: a página mostra o aviso e o agendador não envia.
    expect(campaignProblem({ ...defaultCampaign('c1'), messages: [{ id: 'm', text: 'Oi', attachments: [] }] }, funnel)).toMatch(/etapa/);
    expect(campaignProblem({ ...defaultCampaign('c1'), messages: [{ id: 'm', text: 'Oi', attachments: [] }] }, DEFAULT_FUNNEL)).toBeNull();
  });

  test('resposta do cliente volta para a etapa configurada', () => {
    const at = daysAgo(0);
    const r = stageRules({ automations: { ...DEFAULT_AUTOMATIONS, replyStageId: 'aguardando' } });
    const l = lead({ stage: 'perdido', ownerId: 's2', followupAttempts: 2, lastInboundAt: daysAgo(9) });
    expect(applyReply(l, at, r)).toMatchObject({ stage: 'aguardando', ownerId: 's2', followupAttempts: 0, lastInboundAt: at });
    // Etapa-alvo de uma campanha deste PC também volta; etapa sem automação só ganha a data.
    const novo = lead({ stage: 'novo', lastInboundAt: daysAgo(9) });
    expect(applyReply(novo, at, stageRules(null, ['novo'])).stage).toBe('atendimento');
    expect(applyReply(novo, at, stageRules(null)).stage).toBe('novo');
    // Lead numa etapa que recebeu follow-up neste ciclo volta mesmo sem a campanha neste PC.
    const got = lead({ stage: 'aguardando', history: [{ at: daysAgo(1), type: 'followup_enviado', campaignId: 'c1' }] });
    expect(applyReply(got, at, stageRules(null)).stage).toBe('atendimento');
    // "Sem retorno" (concluído pelo esgotamento) que o cliente respondeu volta também.
    const done = lead({ stage: 'sem_retorno', followupAttempts: 3, history: [
      { at: daysAgo(4), type: 'followup_enviado', campaignId: 'c1', concludeAt: daysAgo(1) },
      { at: daysAgo(1), type: 'etapa', from: 'perdido', to: 'sem_retorno', reason: 'Sem retorno após follow-up' }] });
    expect(applyReply(done, at, r).stage).toBe('aguardando');
    // Volta desligada (etapa excluída): nada muda além da data.
    expect(applyReply(l, at, stageRules({ funnel: DEFAULT_FUNNEL.filter((s) => s.id !== 'atendimento') })).stage).toBe('perdido');
  });

  test('conversão usa as marcas', () => {
    const funnel: FunnelStage[] = [
      { id: 'a', name: 'A', color: '#000000', mark: 'aberto' }, { id: 'g', name: 'Fechou', color: '#000000', mark: 'ganho' },
      { id: 'p', name: 'Desistiu', color: '#000000', mark: 'perdido' }, { id: 'p2', name: 'Sumiu', color: '#000000', mark: 'perdido' },
    ];
    const ls = ['a', 'a', 'g', 'g', 'g', 'p', 'p2', 'apagada'].map((stage) => ({ stage }));
    expect(conversion(ls, funnel)).toBe(3 / 5);
    expect(conversion([{ stage: 'a' }], funnel)).toBeNull();
  });

  test('fluxo que move para etapa inexistente é inválido', () => {
    const f: Flow = {
      ...EXAMPLE_FLOW,
      blocks: [{ id: 'a', position: { x: 0, y: 0 }, type: 'acao', action: 'etapa', value: 'proposta', next: 'b1' }, ...EXAMPLE_FLOW.blocks],
      startId: 'a',
    };
    const r = validateFlow(f);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toEqual([expect.objectContaining({ code: 'etapa_inexistente', blockId: 'a' })]);
    expect(validateFlow(f, [...ids(DEFAULT_FUNNEL), 'proposta']).ok).toBe(true);
    expect(validateFlow({ ...f, blocks: f.blocks.map((b) => (b.id === 'a' ? { ...b, value: 'novo' } : b)) }, ['proposta']).ok).toBe(false);
  });
});
