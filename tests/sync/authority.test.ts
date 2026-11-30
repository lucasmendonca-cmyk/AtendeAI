import { describe, expect, test } from 'vitest';
import { applyRequests, deleteSeller } from '../../src/sync/authority';
import { emptyGroup, type GroupState, type PcRequests, type SharedLead, type SyncRequest } from '../../src/sync/protocol';
import type { Perms, Seller } from '../../src/shared/types';

const all: Perms = { transferir: true, moverFunil: true, pegarFila: true, verOutros: false, etiquetas: true, importarCsv: true, dashProprio: true, dashGeral: false, distribuir: false };
const seller = (id: string, pcId: string, perms: Partial<Perms> = {}): Seller => ({ id, name: id, color: '#000', pcId, absent: false, perms: { ...all, ...perms } });
const lead = (id: string, o: Partial<SharedLead> = {}): SharedLead => ({
  id, phone: id.split('@')[0], name: 'x', ownerId: null, provisional: false, stage: 'novo', tags: [], noAutomation: false,
  followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [], ...o,
});
const base = (leads: SharedLead[] = [], sellers = [seller('s2', 'pc2'), seller('s3', 'pc3')]): GroupState => ({
  ...emptyGroup(), sellers, leads: Object.fromEntries(leads.map((l) => [l.id, l])), tags: ['vip'],
});
const NOW = '2026-12-01T12:00:00Z';
const ctxFor = (s: GroupState) => ({ sellerByPc: Object.fromEntries(s.sellers.map((x) => [x.pcId!, x])), now: NOW, managerOnline: true });
const req = (kind: SyncRequest['kind'], seq: number, o: Partial<SyncRequest> = {}): SyncRequest =>
  ({ reqId: `r${seq}`, seq, at: `2026-12-01T10:00:0${seq}Z`, kind, ...o });
const batch = (pcId: string, ...items: SyncRequest[]): PcRequests => ({ pcId, seq: Math.max(...items.map((i) => i.seq)), items });

describe('applyRequests', () => {
  test('dois vendedores pegam o mesmo lead: o mais antigo ganha', () => {
    const st = base([lead('1001@c.us')]);
    const s = applyRequests(st, [
      batch('pc2', req('pegar', 1, { reqId: 'r2', at: '2026-12-01T10:00:02Z', leadId: '1001@c.us' })),
      batch('pc3', req('pegar', 1, { reqId: 'r3', at: '2026-12-01T10:00:01Z', leadId: '1001@c.us' })),
    ], ctxFor(st));
    expect(s.leads['1001@c.us'].ownerId).toBe('s3');
    expect(s.acks.pc2.results.r2).toEqual({ ok: false, reason: 'ja_atribuido' });
    expect(s.acks.pc3.results.r3).toEqual({ ok: true });
    expect(s.leads['1001@c.us'].history).toEqual([{ at: NOW, type: 'atribuido', from: null, to: 's3' }]);
    expect(s.rev).toBe(1);
  });
  test('empate de at desempata por reqId', () => {
    const st = base([lead('1001@c.us')]);
    const at = '2026-12-01T10:00:00Z';
    const s = applyRequests(st, [
      batch('pc2', req('pegar', 1, { reqId: 'b', at, leadId: '1001@c.us' })),
      batch('pc3', req('pegar', 1, { reqId: 'a', at, leadId: '1001@c.us' })),
    ], ctxFor(st));
    expect(s.leads['1001@c.us'].ownerId).toBe('s3');
  });
  test('sem permissão é recusado e dono não muda', () => {
    const st = base([lead('1001@c.us', { ownerId: 's2' })], [seller('s2', 'pc2', { transferir: false }), seller('s3', 'pc3')]);
    const s = applyRequests(st, [batch('pc2', req('transferir', 1, { leadId: '1001@c.us', to: 's3' }))], ctxFor(st));
    expect(s.leads['1001@c.us'].ownerId).toBe('s2');
    expect(s.acks.pc2.results.r1).toEqual({ ok: false, reason: 'sem_permissao' });
  });
  test('pedido já aplicado não é reaplicado', () => {
    const st = base([lead('1001@c.us')]);
    const b = [batch('pc2', req('pegar', 1, { leadId: '1001@c.us' }))];
    const once = applyRequests(st, b, ctxFor(st));
    const twice = applyRequests(once, b, ctxFor(once));
    expect(once.rev).toBe(1);
    expect(twice.rev).toBe(1);
    expect(twice).toEqual(once);
    expect(once.acks.pc2.lastReqSeq).toBe(1);
  });
  test('não muta o estado de entrada', () => {
    const st = base([lead('1001@c.us')]);
    const snap = JSON.stringify(st);
    applyRequests(st, [batch('pc2', req('pegar', 1, { leadId: '1001@c.us' }))], ctxFor(st));
    expect(JSON.stringify(st)).toBe(snap);
  });
  test('transferir: dono pode; não-dono não; distribuir ignora posse; destino inexistente é inválido', () => {
    const st = base([lead('1001@c.us', { ownerId: 's2' })], [seller('s2', 'pc2'), seller('s3', 'pc3'), seller('s4', 'pc4', { distribuir: true })]);
    let s = applyRequests(st, [batch('pc3', req('transferir', 1, { leadId: '1001@c.us', to: 's3' }))], ctxFor(st));
    expect(s.acks.pc3.results.r1).toEqual({ ok: false, reason: 'sem_permissao' });
    s = applyRequests(s, [batch('pc2', req('transferir', 1, { leadId: '1001@c.us', to: 'zz' }))], ctxFor(s));
    expect(s.acks.pc2.results.r1).toEqual({ ok: false, reason: 'invalido' });
    s = applyRequests(s, [batch('pc2', req('transferir', 2, { leadId: '1001@c.us', to: 's3' }))], ctxFor(s));
    expect(s.leads['1001@c.us'].ownerId).toBe('s3');
    expect(s.leads['1001@c.us'].history.at(-1)).toEqual({ at: NOW, type: 'transferido', from: 's2', to: 's3' });
    s = applyRequests(s, [batch('pc4', req('transferir', 1, { leadId: '1001@c.us', to: 's2' }))], ctxFor(s));
    expect(s.leads['1001@c.us'].ownerId).toBe('s2');
  });
  test('etapa registra evento; lead desconhecido é inválido', () => {
    const st = base([lead('1001@c.us', { ownerId: 's2' })]);
    const s = applyRequests(st, [batch('pc2', req('etapa', 1, { leadId: '1001@c.us', stage: 'perdido' }), req('etapa', 2, { leadId: '9999@c.us', stage: 'perdido' }))], ctxFor(st));
    expect(s.leads['1001@c.us'].stage).toBe('perdido');
    expect(s.leads['1001@c.us'].history.at(-1)).toMatchObject({ type: 'etapa', from: 'novo', to: 'perdido' });
    expect(s.acks.pc2.results.r2).toEqual({ ok: false, reason: 'invalido' });
  });
  test('etiquetas: existente em lead próprio ok; nova exige permissão', () => {
    const st = base([lead('1001@c.us', { ownerId: 's2', tags: ['vip'] })], [seller('s2', 'pc2', { etiquetas: false })]);
    let s = applyRequests(st, [batch('pc2',
      req('etiqueta', 1, { leadId: '1001@c.us', tag: 'vip', add: false }),
      req('etiqueta', 2, { leadId: '1001@c.us', tag: 'vip', add: true }),
      req('etiqueta', 3, { leadId: '1001@c.us', tag: 'outra', add: true }),
      req('nova_etiqueta', 4, { tag: 'outra' }))], ctxFor(st));
    expect(s.leads['1001@c.us'].tags).toEqual(['vip']);
    expect(s.acks.pc2.results.r2).toEqual({ ok: true });
    expect(s.acks.pc2.results.r3).toEqual({ ok: false, reason: 'sem_permissao' });
    expect(s.acks.pc2.results.r4).toEqual({ ok: false, reason: 'sem_permissao' });
    const st2 = base([lead('1001@c.us', { ownerId: 's2' })]);
    s = applyRequests(st2, [batch('pc2', req('nova_etiqueta', 1, { tag: 'nova' }))], ctxFor(st2));
    expect(s.tags).toEqual(['vip', 'nova']);
  });
  test('ausente altera o próprio vendedor', () => {
    const st = base();
    const s = applyRequests(st, [batch('pc2', req('ausente', 1, { value: true }))], ctxFor(st));
    expect(s.sellers.find((x) => x.id === 's2')!.absent).toBe(true);
  });
  test('provisório cria lead faltante e confirma; dono diferente é ja_atribuido', () => {
    const st = base([lead('1002@c.us', { ownerId: 's3', provisional: true })]);
    const s = applyRequests(st, [batch('pc2',
      req('provisorio', 1, { leadId: '5531999990000@c.us' }), req('provisorio', 2, { leadId: '1002@c.us' }))], ctxFor(st));
    expect(s.leads['5531999990000@c.us']).toMatchObject({ ownerId: 's2', provisional: false, phone: '5531999990000' });
    expect(s.acks.pc2.results.r2).toEqual({ ok: false, reason: 'ja_atribuido' });
  });
  test('csv faz upsert por telefone, sem dono, mescla etiquetas', () => {
    const st = base([lead('5531999990000@c.us', { ownerId: 's3', tags: ['vip'] })]);
    const s = applyRequests(st, [batch('pc2', req('csv', 1, { rows: [
      { name: 'Ana', phone: '(31) 99999-0000', tags: ['lista'] }, { name: 'Bia', phone: '(31) 98888-1111', tags: [] }, { name: 'X', phone: '12', tags: [] }] }))], ctxFor(st));
    expect(s.leads['5531999990000@c.us']).toMatchObject({ ownerId: 's3', tags: ['vip', 'lista'] });
    expect(s.leads['5531988881111@c.us']).toMatchObject({ ownerId: null, stage: 'novo', name: 'Bia' });
    expect(Object.keys(s.leads)).toHaveLength(2);
    expect(s.tags).toContain('lista');
  });
  test('distribuir exige permissão', () => {
    const st = base([lead('1001@c.us')], [seller('s2', 'pc2'), seller('s3', 'pc3', { distribuir: true })]);
    const s = applyRequests(st, [batch('pc2', req('distribuir', 1, { leadId: '1001@c.us', to: 's3' })), batch('pc3', req('distribuir', 1, { reqId: 'z', leadId: '1001@c.us', to: 's2' }))], ctxFor(st));
    expect(s.acks.pc2.results.r1).toEqual({ ok: false, reason: 'sem_permissao' });
    expect(s.leads['1001@c.us'].ownerId).toBe('s2');
    expect(s.leads['1001@c.us'].history.at(-1)).toMatchObject({ type: 'atribuido', from: null, to: 's2' });
  });
  test('PC sem vendedor é inválido', () => {
    const st = base([lead('1001@c.us')]);
    const s = applyRequests(st, [batch('pcX', req('pegar', 1, { leadId: '1001@c.us' }))], ctxFor(st));
    expect(s.acks.pcX.results.r1).toEqual({ ok: false, reason: 'invalido' });
  });
});

describe('pedidos malformados', () => {
  test('csv malformado e etapa inválida não travam os pedidos seguintes', () => {
    const st = base([lead('1001@c.us', { ownerId: 's2' })]);
    const bad = [
      req('csv', 1, { rows: [null, { name: 'a', phone: 5, tags: [] }, { name: 'b', phone: '31999990000' }] as never }),
      req('etapa', 2, { leadId: '1001@c.us', stage: 'xx' as never }),
      req('csv', 3, { rows: [{ name: 'b', phone: '31999990000', tags: 7 }] as never }),
      req('etapa', 4, { leadId: '1001@c.us', stage: 'perdido' }),
    ];
    const s = applyRequests(st, [batch('pc2', ...bad)], ctxFor(st));
    expect(s.acks.pc2.lastReqSeq).toBe(4);
    expect(s.acks.pc2.results.r1).toEqual({ ok: false, reason: 'invalido' });
    expect(s.acks.pc2.results.r2).toEqual({ ok: false, reason: 'invalido' });
    expect(s.acks.pc2.results.r3).toEqual({ ok: false, reason: 'invalido' });
    expect(s.acks.pc2.results.r4).toEqual({ ok: true });
    expect(s.leads['1001@c.us'].stage).toBe('perdido');
    expect(Object.keys(s.leads)).toHaveLength(1);
  });
  test('ids de protótipo e ids que não são de contato são inválidos', () => {
    const st = base([lead('1001@c.us', { ownerId: 's2' })]);
    const s = applyRequests(st, [batch('pc2',
      req('pegar', 1, { leadId: 'constructor' }), req('etapa', 2, { leadId: '__proto__', stage: 'perdido' }),
      req('provisorio', 3, { leadId: 'toString' }), req('provisorio', 4, { leadId: '123@g.us' }),
      req('transferir', 5, { leadId: '1001@c.us', to: 'constructor' }))], ctxFor(st));
    for (const k of ['r1', 'r2', 'r3', 'r4', 'r5']) expect(s.acks.pc2.results[k]).toEqual({ ok: false, reason: 'invalido' });
    expect(Object.keys(s.leads)).toEqual(['1001@c.us']);
  });
  test('transferir para o dono atual é ok sem novo evento', () => {
    const st = base([lead('1001@c.us', { ownerId: 's2' })]);
    const s = applyRequests(st, [batch('pc2', req('transferir', 1, { leadId: '1001@c.us', to: 's2' }))], ctxFor(st));
    expect(s.acks.pc2.results.r1).toEqual({ ok: true });
    expect(s.leads['1001@c.us'].history).toEqual([]);
  });
  test('ordena por instante, não por texto', () => {
    const st = base([lead('1001@c.us')]);
    const s = applyRequests(st, [
      batch('pc2', req('pegar', 1, { reqId: 'a', at: '2026-12-01T10:00:00.500Z', leadId: '1001@c.us' })),
      batch('pc3', req('pegar', 1, { reqId: 'b', at: '2026-12-01T10:00:00Z', leadId: '1001@c.us' }))], ctxFor(st));
    expect(s.leads['1001@c.us'].ownerId).toBe('s3');
  });
});

describe('deleteSeller', () => {
  test('move leads abertos e preserva histórico', () => {
    const st = base([lead('1001@c.us', { ownerId: 's2' }), lead('1002@c.us', { ownerId: 's2', stage: 'concluido' })]);
    st.distribution.members = ['s2', 's3'];
    const s = deleteSeller(st, 's2', 's3', NOW);
    expect(s.leads['1001@c.us'].ownerId).toBe('s3');
    expect(s.leads['1002@c.us'].ownerId).toBe('s2');
    expect(s.leads['1001@c.us'].history.at(-1)).toMatchObject({ type: 'transferido', from: 's2', to: 's3', reason: 'Vendedor excluído' });
    expect(s.sellers.map((x) => x.id)).toEqual(['s3']);
    expect(s.distribution.members).toEqual(['s3']);
    expect(deleteSeller(st, 's2', 'fantasma', NOW).leads['1001@c.us'].ownerId).toBeNull();
    expect(deleteSeller(st, 's2', null, NOW).leads['1001@c.us'].ownerId).toBeNull();
  });
});

describe('follow-up', () => {
  const SENT = '2026-12-01T09:00:00.000Z';
  test('optout: sempre aceito, marca "não automatizar"', () => {
    const st = base([lead('1001@c.us', { ownerId: 's3' })], [seller('s2', 'pc2', { moverFunil: false, etiquetas: false })]);
    const s = applyRequests(st, [batch('pc2', req('optout', 1, { leadId: '1001@c.us' }))], ctxFor(st));
    expect(s.acks.pc2.results.r1).toEqual({ ok: true });
    expect(s.leads['1001@c.us'].noAutomation).toBe(true);
    const bad = applyRequests(st, [batch('pc2', req('optout', 1, { leadId: '9@c.us' }))], ctxFor(st));
    expect(bad.acks.pc2.results.r1).toEqual({ ok: false, reason: 'invalido' });
  });
  test('followup registra tentativa, data e evento (sem permissão de funil)', () => {
    const st = base([lead('1001@c.us', { ownerId: 's2', stage: 'perdido' })], [seller('s2', 'pc2', { moverFunil: false })]);
    const s = applyRequests(st, [batch('pc2', req('followup', 1, { leadId: '1001@c.us', campaignId: 'c1', attempt: 3, sentAt: SENT, concludeAt: '2026-12-04T09:00:00.000Z' }))], ctxFor(st));
    const l = s.leads['1001@c.us'];
    expect(s.acks.pc2.results.r1).toEqual({ ok: true });
    expect(l).toMatchObject({ followupAttempts: 3, followupLastAt: SENT, lastOutboundAt: SENT, stage: 'perdido' });
    expect(l.history).toEqual([{ at: SENT, type: 'followup_enviado', campaignId: 'c1', concludeAt: '2026-12-04T09:00:00.000Z' }]);
  });
  test('followup de lead que já voltou ao atendimento só registra o evento; comunicado não conta tentativa', () => {
    // A resposta do cliente (depois do envio) já tirou o lead da etapa do follow-up: o envio é de um ciclo que acabou.
    const back = { at: '2026-12-01T10:00:00.000Z', type: 'etapa' as const, from: 'perdido', to: 'atendimento' };
    const st = base([lead('1001@c.us', { ownerId: 's2', stage: 'atendimento', history: [back] })]);
    const s = applyRequests(st, [batch('pc2',
      req('followup', 1, { leadId: '1001@c.us', campaignId: 'c1', attempt: 1, sentAt: SENT }),
      req('followup', 2, { leadId: '1001@c.us', campaignId: 'com', attempt: 1, sentAt: SENT, comunicado: true }))], ctxFor(st));
    const l = s.leads['1001@c.us'];
    expect(l.followupAttempts).toBe(0);
    expect(l.history.map((e) => e.type)).toEqual(['etapa', 'followup_enviado', 'comunicado_enviado']);
  });
  test('etapa e followup no mesmo lote, processados tarde: o envio conta (gerente atrasado não zera a tentativa)', () => {
    const st = base([lead('1001@c.us', { ownerId: 's2', stage: 'aguardando' })]);
    const late = { ...ctxFor(st), now: '2026-12-01T12:00:00.000Z' };
    const s = applyRequests(st, [batch('pc2',
      { ...req('etapa', 1, { leadId: '1001@c.us', stage: 'perdido' }), at: '2026-12-01T08:00:00.000Z' },
      req('followup', 2, { leadId: '1001@c.us', campaignId: 'c1', attempt: 1, sentAt: SENT, stage: 'perdido' }))], late);
    const l = s.leads['1001@c.us'];
    expect(l.stage).toBe('perdido');
    expect(l).toMatchObject({ followupAttempts: 1, followupLastAt: SENT });
  });
  test('followup enviado com etapa antiga (o gerente já mudou o lead) não conta no ciclo da etapa nova', () => {
    const moved = { at: '2026-12-01T09:30:00.000Z', type: 'etapa' as const, from: 'perdido', to: 'aguardando', reason: 'Etapa excluída' };
    const st = base([lead('1001@c.us', { ownerId: 's2', stage: 'aguardando', history: [moved] })]);
    const s = applyRequests(st, [batch('pc2',
      req('followup', 1, { leadId: '1001@c.us', campaignId: 'c1', attempt: 1, sentAt: '2026-12-01T09:45:00.000Z', stage: 'perdido', concludeAt: '2026-12-04T09:45:00.000Z' }))], ctxFor(st));
    const l = s.leads['1001@c.us'];
    expect(l).toMatchObject({ followupAttempts: 0, followupLastAt: null });
    expect(l.history.map((e) => e.type)).toEqual(['etapa', 'followup_enviado']); // o envio fica registrado
  });
  test('respondeu com a etapa-alvo da campanha do vendedor: só vale para o lead dele', () => {
    const st = base([lead('1001@c.us', { ownerId: 's2', stage: 'aguardando' }), lead('1002@c.us', { ownerId: 's3', stage: 'aguardando' })],
      [seller('s2', 'pc2', { moverFunil: false }), seller('s3', 'pc3')]);
    const s = applyRequests(st, [batch('pc2',
      req('respondeu', 1, { leadId: '1001@c.us', inboundAt: SENT, followupStage: 'aguardando' }),
      req('respondeu', 2, { leadId: '1002@c.us', inboundAt: SENT, followupStage: 'aguardando' }))], ctxFor(st));
    expect(s.leads['1001@c.us']).toMatchObject({ stage: 'atendimento', lastInboundAt: SENT });
    expect(s.leads['1002@c.us']).toMatchObject({ stage: 'aguardando', lastInboundAt: SENT });
  });
  test('respondeu: sempre aceito; lead perdido volta ao atendimento com o mesmo dono', () => {
    const st = base([lead('1001@c.us', { ownerId: 's3', stage: 'perdido', followupAttempts: 2, lastInboundAt: '2026-11-20T10:00:00.000Z' })],
      [seller('s2', 'pc2', { moverFunil: false }), seller('s3', 'pc3')]);
    const s = applyRequests(st, [batch('pc2', req('respondeu', 1, { leadId: '1001@c.us', inboundAt: SENT }))], ctxFor(st));
    expect(s.acks.pc2.results.r1).toEqual({ ok: true });
    const l = s.leads['1001@c.us'];
    expect(l).toMatchObject({ stage: 'atendimento', ownerId: 's3', followupAttempts: 0, lastInboundAt: SENT });
    expect(l.history).toEqual([
      { at: SENT, type: 'etapa', from: 'perdido', to: 'atendimento', reason: 'Respondeu ao follow-up' }, { at: SENT, type: 'followup_respondido' },
    ]);
    // Repetido (outro PC viu a mesma resposta): só a última mensagem, sem novo evento.
    const again = applyRequests(s, [batch('pc3', req('respondeu', 1, { leadId: '1001@c.us', inboundAt: SENT }))], ctxFor(s));
    expect(again.leads['1001@c.us'].history).toHaveLength(2);
    expect(applyRequests(st, [batch('pc2', req('respondeu', 1, { leadId: '1001@c.us' }))], ctxFor(st)).acks.pc2.results.r1).toEqual({ ok: false, reason: 'invalido' });
  });
  test('followup malformado é recusado', () => {
    const st = base([lead('1001@c.us', { ownerId: 's2', stage: 'perdido' })]);
    const s = applyRequests(st, [batch('pc2', req('followup', 1, { leadId: '1001@c.us', campaignId: 'c1', attempt: 9, sentAt: SENT }))], ctxFor(st));
    expect(s.acks.pc2.results.r1).toEqual({ ok: false, reason: 'invalido' });
  });
  test('etapa para perdido começa um ciclo novo de follow-up', () => {
    const st = base([lead('1001@c.us', { ownerId: 's2', stage: 'atendimento', followupAttempts: 2, followupLastAt: SENT })]);
    const s = applyRequests(st, [batch('pc2', req('etapa', 1, { leadId: '1001@c.us', stage: 'perdido' }))], ctxFor(st));
    expect(s.leads['1001@c.us']).toMatchObject({ stage: 'perdido', followupAttempts: 0, followupLastAt: null });
  });
});
