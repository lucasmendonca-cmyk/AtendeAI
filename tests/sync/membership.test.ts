import { describe, expect, test } from 'vitest';
import { memoryFolder } from '../../src/sync/folder';
import {
  MAX_PCS, SELLER_COLORS, admitJoins, checkAccess, decideJoin, last4, readJoins, removePc, requestJoin, type JoinRequest,
} from '../../src/sync/membership';
import { emptyGroup, initFolder, readCompanyNumber, writeCompanyNumber, type GroupState } from '../../src/sync/protocol';

const NUM = '5531900001234';
const groupWith = (ids: string[]): GroupState => {
  const s = emptyGroup();
  ids.forEach((id, i) => { s.pcs[id] = { sellerId: i ? `s${i}` : null, approved: true, role: i ? 'vendedor' : 'gerente', joinedAt: '2026-01-01T00:00:00Z' }; });
  return s;
};
const join = (pcId: string, at: string, name = pcId): JoinRequest => ({ pcId, name, machineKey: 'K', waNumber: NUM, at: `2026-11-29T${at}:00Z` });
const access = (s: GroupState | null, pcId: string, waNumber: string | null = NUM, companyNumber: string | null = NUM) => checkAccess({ state: s, pcId, waNumber, companyNumber });
const approved = (s: GroupState) => Object.entries(s.pcs).filter(([, p]) => p.approved).map(([id]) => id).sort();

describe('vagas do grupo', () => {
  test('5º PC: grupo cheio', () => {
    const s = groupWith(['pc1', 'pc2', 'pc3', 'pc4']);
    expect(MAX_PCS).toBe(4);
    expect(() => decideJoin(s, 'pc5', true, 's5')).toThrow('Grupo completo (4 de 4)');
    expect(access(s, 'pc5')).toEqual({ ok: false, reason: 'grupo_cheio', message: 'Grupo completo (4 de 4). Peça ao gerente para liberar uma vaga.' });
  });
  test('vaga liberada permite entrar', () => {
    let s = removePc(groupWith(['pc1', 'pc2', 'pc3', 'pc4']), 'pc4', null);
    s = decideJoin(s, 'pc5', true, 's5');
    expect(access(s, 'pc5').ok).toBe(true);
  });
  test('número diferente bloqueia mesmo aprovado', () => {
    expect(access(groupWith(['pc1', 'pc2']), 'pc2', '5531997980757'))
      .toEqual({ ok: false, reason: 'numero_diferente', message: 'Este WhatsApp (…0757) não é o número da empresa (…1234). Entre com o número da empresa para usar o AtendeAI.' });
  });
  test('número vem antes de aprovação e de vaga', () => {
    expect(access(groupWith(['pc1', 'pc2', 'pc3', 'pc4']), 'pc5', '5531997980757')).toMatchObject({ reason: 'numero_diferente' });
  });
  test('sem número do WhatsApp e com número da empresa definido: aguarda o WhatsApp', () => {
    expect(access(groupWith(['pc1']), 'pc1', null)).toMatchObject({ ok: false, reason: 'sem_whatsapp' });
  });
  test('sem número da empresa o número não é conferido; sem pasta tudo liberado', () => {
    expect(access(groupWith(['pc1']), 'pc1', null, null).ok).toBe(true);
    expect(access(null, 'pc1', '1', '2')).toMatchObject({ reason: 'numero_diferente' });
    expect(access(null, 'pc1').ok).toBe(true);
  });
  test('PC novo entra sozinho se há vaga; o 5º fica pendente', () => {
    const s = admitJoins(groupWith(['pc1', 'pc2']), [join('pc5', '10:02'), join('pc3', '10:00'), join('pc4', '10:01')]);
    expect(approved(s)).toEqual(['pc1', 'pc2', 'pc3', 'pc4']);
    expect(access(s, 'pc5')).toMatchObject({ reason: 'grupo_cheio' });
    expect(s.rev).toBeGreaterThan(0);
  });
  test('admitir cria o vendedor com cor livre, permissões padrão e liga ao PC', () => {
    const base = groupWith(['pc1']);
    base.sellers = [{ id: 'g', name: 'G', color: SELLER_COLORS[0], pcId: 'pc1', absent: false, perms: {} as any }];
    const s = admitJoins(base, [join('pc2', '10:00', '  Maria  ')]);
    const seller = s.sellers.find((x) => x.pcId === 'pc2')!;
    expect(seller).toMatchObject({ name: 'Maria', color: SELLER_COLORS[1], absent: false });
    expect(seller.perms).toEqual({ transferir: false, moverFunil: false, pegarFila: true, verOutros: false, etiquetas: false, importarCsv: false, dashProprio: true, dashGeral: false, distribuir: false });
    expect(s.pcs.pc2).toMatchObject({ sellerId: seller.id, approved: true, role: 'vendedor' });
  });
  test('sem pedidos novos devolve o mesmo estado; PC já no grupo não é duplicado', () => {
    const s = groupWith(['pc1', 'pc2']);
    expect(admitJoins(s, [])).toBe(s);
    expect(admitJoins(s, [join('pc2', '10:00')])).toBe(s);
  });
  test('PC removido não volta sozinho com o pedido antigo, mas volta com um pedido novo', () => {
    let s = admitJoins(groupWith(['pc1']), [join('pc2', '10:00')]);
    s = removePc(s, 'pc2', null, '2026-11-29T11:00:00Z');
    expect(approved(s)).toEqual(['pc1']);
    expect(s.sellers).toEqual([]);
    expect(admitJoins(s, [join('pc2', '10:00')])).toBe(s);
    expect(admitJoins(s, [join('pc2', '12:00')])).toBe(s); // pedido novo, mas sem rejoin (reload)
    expect(admitJoins(s, [{ ...join('pc2', '10:30'), rejoin: true }])).toBe(s); // rejoin anterior à remoção
    const back = admitJoins(s, [{ ...join('pc2', '12:00'), rejoin: true }]);
    expect(approved(back)).toEqual(['pc1', 'pc2']);
    expect(back.removed?.pc2).toBeUndefined();
    expect(access(s, 'pc2')).toEqual({ ok: false, reason: 'removido', message: 'Este computador foi removido do grupo pelo gerente.' });
  });
  test('removePc reaproveita deleteSeller (leads abertos vão para o destino) e protege o gerente', () => {
    let s = admitJoins(groupWith(['pc1']), [join('pc2', '10:00'), join('pc3', '10:01')]);
    const [a, b] = s.sellers;
    s.leads['L@c.us'] = { id: 'L@c.us', ownerId: a.id, stage: 'novo', history: [] } as any;
    s = removePc(s, 'pc2', b.id);
    expect(s.leads['L@c.us'].ownerId).toBe(b.id);
    expect(() => removePc(s, 'pc1', null)).toThrow();
  });
  test('last4', () => expect(last4('+55 (31) 99798-0757')).toBe('0757'));
});

describe('pedidos de entrada na pasta', () => {
  test('requestJoin grava só em pcs/<pcId>/entrada.json e readJoins lê pelo nome da pasta', async () => {
    const f = memoryFolder();
    await requestJoin(f, { pcId: 'pc2', name: 'Ana', machineKey: 'K', waNumber: NUM });
    await f.writeText('pcs/pc3/entrada.json', '{corrompido');
    await f.writeText('pcs/pc4/entrada.json', JSON.stringify({ pcId: 'outro', name: 'X', waNumber: NUM, at: '2026-01-01T00:00:00Z' }));
    expect([...f.files.keys()].filter((k) => k.endsWith('pc2/entrada.json'))).toHaveLength(1);
    const joins = await readJoins(f, () => true);
    expect(joins.map((j) => j.pcId).sort()).toEqual(['pc2', 'pc4']);
    expect(joins.find((j) => j.pcId === 'pc2')).toMatchObject({ name: 'Ana', machineKey: 'K', waNumber: NUM });
    expect(await readJoins(f, (id) => id === 'pc2')).toHaveLength(1);
  });
});

describe('número da empresa na pasta', () => {
  test('initFolder guarda o número e o PC do gerente já ocupa uma vaga', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', 'pc1', NUM);
    expect(await readCompanyNumber(f)).toBe(NUM);
    expect(JSON.parse(f.files.get('gerente/estado.json') as string).pcs.pc1).toMatchObject({ approved: true, role: 'gerente' });
  });
  test('sem número conhecido fica null; pasta existente recebe o número se não tinha', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', 'pc1');
    expect(await readCompanyNumber(f)).toBeNull();
    await initFolder(f, 'Loja', 'pc1', NUM);
    expect(await readCompanyNumber(f)).toBe(NUM);
    await initFolder(f, 'Loja', 'pc1', '5531999999999');
    expect(await readCompanyNumber(f)).toBe(NUM);
    await writeCompanyNumber(f, '5531999999999');
    expect(await readCompanyNumber(f)).toBe('5531999999999');
  });
});
