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
    const st = base([lead('L1')]);
    const s = applyRequests(st, [
      batch('pc2', req('pegar', 1, { reqId: 'r2', at: '2026-12-01T10:00:02Z', leadId: 'L1' })),
      batch('pc3', req('pegar', 1, { reqId: 'r3', at: '2026-12-01T10:00:01Z', leadId: 'L1' })),
    ], ctxFor(st));
    expect(s.leads.L1.ownerId).toBe('s3');
    expect(s.acks.pc2.results.r2).toEqual({ ok: false, reason: 'ja_atribuido' });
    expect(s.acks.pc3.results.r3).toEqual({ ok: true });
    expect(s.leads.L1.history).toEqual([{ at: NOW, type: 'atribuido', from: null, to: 's3' }]);
    expect(s.rev).toBe(1);
  });
  test('empate de at desempata por reqId', () => {
    const st = base([lead('L1')]);
    const at = '2026-12-01T10:00:00Z';
    const s = applyRequests(st, [
      batch('pc2', req('pegar', 1, { reqId: 'b', at, leadId: 'L1' })),
      batch('pc3', req('pegar', 1, { reqId: 'a', at, leadId: 'L1' })),
    ], ctxFor(st));
    expect(s.leads.L1.ownerId).toBe('s3');
  });
  test('sem permissão é recusado e dono não muda', () => {
    const st = base([lead('L1', { ownerId: 's2' })], [seller('s2', 'pc2', { transferir: false }), seller('s3', 'pc3')]);
    const s = applyRequests(st, [batch('pc2', req('transferir', 1, { leadId: 'L1', to: 's3' }))], ctxFor(st));
    expect(s.leads.L1.ownerId).toBe('s2');
    expect(s.acks.pc2.results.r1).toEqual({ ok: false, reason: 'sem_permissao' });
  });
  test('pedido já aplicado não é reaplicado', () => {
    const st = base([lead('L1')]);
    const b = [batch('pc2', req('pegar', 1, { leadId: 'L1' }))];
    const once = applyRequests(st, b, ctxFor(st));
    const twice = applyRequests(once, b, ctxFor(once));
    expect(once.rev).toBe(1);
    expect(twice.rev).toBe(1);
    expect(twice).toEqual(once);
    expect(once.acks.pc2.lastReqSeq).toBe(1);
  });
  test('não muta o estado de entrada', () => {
    const st = base([lead('L1')]);
    const snap = JSON.stringify(st);
    applyRequests(st, [batch('pc2', req('pegar', 1, { leadId: 'L1' }))], ctxFor(st));
    expect(JSON.stringify(st)).toBe(snap);
  });
  test('transferir: dono pode; não-dono não; distribuir ignora posse; destino inexistente é inválido', () => {
    const st = base([lead('L1', { ownerId: 's2' })], [seller('s2', 'pc2'), seller('s3', 'pc3'), seller('s4', 'pc4', { distribuir: true })]);
    let s = applyRequests(st, [batch('pc3', req('transferir', 1, { leadId: 'L1', to: 's3' }))], ctxFor(st));
    expect(s.acks.pc3.results.r1).toEqual({ ok: false, reason: 'sem_permissao' });
    s = applyRequests(s, [batch('pc2', req('transferir', 1, { leadId: 'L1', to: 'zz' }))], ctxFor(s));
    expect(s.acks.pc2.results.r1).toEqual({ ok: false, reason: 'invalido' });
    s = applyRequests(s, [batch('pc2', req('transferir', 2, { leadId: 'L1', to: 's3' }))], ctxFor(s));
    expect(s.leads.L1.ownerId).toBe('s3');
    expect(s.leads.L1.history.at(-1)).toEqual({ at: NOW, type: 'transferido', from: 's2', to: 's3' });
    s = applyRequests(s, [batch('pc4', req('transferir', 1, { leadId: 'L1', to: 's2' }))], ctxFor(s));
    expect(s.leads.L1.ownerId).toBe('s2');
  });
  test('etapa registra evento; lead desconhecido é inválido', () => {
    const st = base([lead('L1', { ownerId: 's2' })]);
    const s = applyRequests(st, [batch('pc2', req('etapa', 1, { leadId: 'L1', stage: 'perdido' }), req('etapa', 2, { leadId: 'nope', stage: 'perdido' }))], ctxFor(st));
    expect(s.leads.L1.stage).toBe('perdido');
    expect(s.leads.L1.history.at(-1)).toMatchObject({ type: 'etapa', from: 'novo', to: 'perdido' });
    expect(s.acks.pc2.results.r2).toEqual({ ok: false, reason: 'invalido' });
  });
  test('etiquetas: existente em lead próprio ok; nova exige permissão', () => {
    const st = base([lead('L1', { ownerId: 's2', tags: ['vip'] })], [seller('s2', 'pc2', { etiquetas: false })]);
    let s = applyRequests(st, [batch('pc2',
      req('etiqueta', 1, { leadId: 'L1', tag: 'vip', add: false }),
      req('etiqueta', 2, { leadId: 'L1', tag: 'vip', add: true }),
      req('etiqueta', 3, { leadId: 'L1', tag: 'outra', add: true }),
      req('nova_etiqueta', 4, { tag: 'outra' }))], ctxFor(st));
    expect(s.leads.L1.tags).toEqual(['vip']);
    expect(s.acks.pc2.results.r2).toEqual({ ok: true });
    expect(s.acks.pc2.results.r3).toEqual({ ok: false, reason: 'sem_permissao' });
    expect(s.acks.pc2.results.r4).toEqual({ ok: false, reason: 'sem_permissao' });
    const st2 = base([lead('L1', { ownerId: 's2' })]);
    s = applyRequests(st2, [batch('pc2', req('nova_etiqueta', 1, { tag: 'nova' }))], ctxFor(st2));
    expect(s.tags).toEqual(['vip', 'nova']);
  });
  test('ausente altera o próprio vendedor', () => {
    const st = base();
    const s = applyRequests(st, [batch('pc2', req('ausente', 1, { value: true }))], ctxFor(st));
    expect(s.sellers.find((x) => x.id === 's2')!.absent).toBe(true);
  });
  test('provisório cria lead faltante e confirma; dono diferente é ja_atribuido', () => {
    const st = base([lead('L2', { ownerId: 's3', provisional: true })]);
    const s = applyRequests(st, [batch('pc2',
      req('provisorio', 1, { leadId: '5531999990000@c.us' }), req('provisorio', 2, { leadId: 'L2' }))], ctxFor(st));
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
    const st = base([lead('L1')], [seller('s2', 'pc2'), seller('s3', 'pc3', { distribuir: true })]);
    const s = applyRequests(st, [batch('pc2', req('distribuir', 1, { leadId: 'L1', to: 's3' })), batch('pc3', req('distribuir', 1, { reqId: 'z', leadId: 'L1', to: 's2' }))], ctxFor(st));
    expect(s.acks.pc2.results.r1).toEqual({ ok: false, reason: 'sem_permissao' });
    expect(s.leads.L1.ownerId).toBe('s2');
    expect(s.leads.L1.history.at(-1)).toMatchObject({ type: 'atribuido', from: null, to: 's2' });
  });
  test('PC sem vendedor é inválido', () => {
    const st = base([lead('L1')]);
    const s = applyRequests(st, [batch('pcX', req('pegar', 1, { leadId: 'L1' }))], ctxFor(st));
    expect(s.acks.pcX.results.r1).toEqual({ ok: false, reason: 'invalido' });
  });
});

describe('deleteSeller', () => {
  test('move leads abertos e preserva histórico', () => {
    const st = base([lead('L1', { ownerId: 's2' }), lead('L2', { ownerId: 's2', stage: 'concluido' })]);
    st.distribution.members = ['s2', 's3'];
    const s = deleteSeller(st, 's2', 's3', NOW);
    expect(s.leads.L1.ownerId).toBe('s3');
    expect(s.leads.L2.ownerId).toBe('s2');
    expect(s.leads.L1.history.at(-1)).toMatchObject({ type: 'transferido', from: 's2', to: 's3', reason: 'Vendedor excluído' });
    expect(s.sellers.map((x) => x.id)).toEqual(['s3']);
    expect(s.distribution.members).toEqual(['s3']);
    expect(deleteSeller(st, 's2', null, NOW).leads.L1.ownerId).toBeNull();
  });
});
