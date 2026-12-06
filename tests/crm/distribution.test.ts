import { describe, expect, test } from 'vitest';
import { chooseOwner, eligibleMembers } from '../../src/crm/distribution';
import { emptyGroup } from '../../src/sync/protocol';
import type { DistributionConfig, Perms, Seller } from '../../src/shared/types';

const cfg = (o: Partial<DistributionConfig>): DistributionConfig => ({ mode: 'roleta', members: [], weights: {}, cursor: 0, assigned: {}, ...o });
const perms: Perms = { transferir: true, moverFunil: true, pegarFila: true, verOutros: false, etiquetas: true, importarCsv: true, dashProprio: true, dashGeral: false, distribuir: false };
const seller = (id: string, absent = false): Seller => ({ id, name: id, color: '#000', pcId: null, absent, perms });

describe('chooseOwner', () => {
  test('roleta pula ausente e volta ao início', () => {
    let c = cfg({ members: ['a', 'b', 'c'] });
    const picks: (string | null)[] = [];
    for (let i = 0; i < 4; i++) { const r = chooseOwner(c, ['a', 'c'], null); picks.push(r.ownerId); c = r.cfg; }
    expect(picks).toEqual(['a', 'c', 'a', 'c']);
  });
  test('porcentagem 50/30/20 em 10 leads', () => {
    let c = cfg({ mode: 'porcentagem', members: ['a', 'b', 'c'], weights: { a: 50, b: 30, c: 20 } });
    const n: Record<string, number> = { a: 0, b: 0, c: 0 };
    for (let i = 0; i < 10; i++) { const r = chooseOwner(c, ['a', 'b', 'c'], null); n[r.ownerId!]++; c = r.cfg; }
    expect(n).toEqual({ a: 5, b: 3, c: 2 });
  });
  test('porcentagem sem atribuições começa pelo maior peso; ignora peso de não elegível', () => {
    const c = cfg({ mode: 'porcentagem', members: ['a', 'b', 'c'], weights: { a: 10, b: 60, c: 30 } });
    expect(chooseOwner(c, ['a', 'c'], null).ownerId).toBe('c');
    expect(chooseOwner(cfg({ mode: 'porcentagem', members: ['a', 'b'], weights: { a: 5, b: 5 } }), ['a', 'b'], null).ownerId).toBe('a');
  });
  test('porcentagem com atribuições iniciais corrige o déficit', () => {
    const c = cfg({ mode: 'porcentagem', members: ['a', 'b'], weights: { a: 50, b: 50 }, assigned: { a: 4, b: 1 } });
    const r = chooseOwner(c, ['a', 'b'], null);
    expect(r.ownerId).toBe('b');
    expect(r.cfg.assigned).toEqual({ a: 4, b: 2 });
  });
  test('cliente antigo volta ao mesmo vendedor', () =>
    expect(chooseOwner(cfg({ members: ['a', 'b'] }), ['a', 'b'], 'b').ownerId).toBe('b'));
  test('dono anterior ausente é ignorado', () =>
    expect(chooseOwner(cfg({ members: ['a', 'b'] }), ['a'], 'b').ownerId).toBe('a'));
  test('manual e fila deixam sem dono', () => {
    expect(chooseOwner(cfg({ mode: 'fila', members: ['a'] }), ['a'], null).ownerId).toBeNull();
    expect(chooseOwner(cfg({ mode: 'manual', members: ['a'] }), ['a'], null).ownerId).toBeNull();
  });
  test('sem elegíveis retorna null', () => {
    expect(chooseOwner(cfg({ members: ['a'] }), [], null).ownerId).toBeNull();
    expect(chooseOwner(cfg({ mode: 'porcentagem', members: ['a'], weights: { a: 1 } }), [], null).ownerId).toBeNull();
  });
});

describe('eligibleMembers', () => {
  test('exclui ausentes (vendedor ou presença); o gerente membro entra como qualquer vendedor (managerServes não conta)', () => {
    const s = { ...emptyGroup(), sellers: [seller('m'), seller('a'), seller('b', true), seller('c')], managerServes: false };
    s.distribution.members = ['m', 'a', 'b', 'c'];
    const on = { online: true, absent: false };
    const pres = { m: on, a: on, b: on, c: { online: true, absent: true } };
    expect(eligibleMembers(s, pres)).toEqual(['m', 'a']);
    expect(eligibleMembers({ ...s, managerServes: true }, { ...pres, c: on })).toEqual(['m', 'a', 'c']);
  });
  test('exclui PC offline ou sem presença', () => {
    const s = { ...emptyGroup(), sellers: [seller('a'), seller('b'), seller('c')] };
    s.distribution.members = ['a', 'b', 'c'];
    expect(eligibleMembers(s, { a: { online: true, absent: false }, b: { online: false, absent: false } })).toEqual(['a']);
    expect(eligibleMembers(s, {})).toEqual([]);
    expect(eligibleMembers(s, { constructor: { online: true, absent: false } } as never)).toEqual([]);
  });
  test('gerente fora de members não entra (mesmo com o antigo managerServes)', () => {
    const s = { ...emptyGroup(), sellers: [seller('a')], managerServes: true };
    s.distribution.members = ['a'];
    expect(eligibleMembers(s, { a: { online: true, absent: false } })).toEqual(['a']);
  });
});
