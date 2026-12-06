import 'fake-indexeddb/auto';
import { AtendeAIDb } from '../../src/crm/db';
import { createSyncClient, type SyncClient } from '../../src/sync/client';
import type { GroupOp } from '../../src/sync/manage';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../../src/license/hwid', () => ({ collectHwRaw: vi.fn(async () => ({})) }));

import { App } from '../../src/app/App';
import { Distribuicao } from '../../src/app/pages/Distribuicao';
import { Vendedores } from '../../src/app/pages/Vendedores';
import { DEFAULT_PERMS } from '../../src/sync/membership';
import { memoryFolder, type FolderLike } from '../../src/sync/folder';
import { initFolder, readGroup, writeGroup, type GroupState, type SharedLead } from '../../src/sync/protocol';
import type { Seller } from '../../src/shared/types';

const GPC = '00000000-0000-4000-8000-000000000001';
const PC2 = '00000000-0000-4000-8000-000000000002';
const PC3 = '00000000-0000-4000-8000-000000000003';
const PC4 = '00000000-0000-4000-8000-000000000004';
const PC5 = '00000000-0000-4000-8000-000000000005';

const seller = (id: string, name: string, pcId: string | null): Seller => ({ id, name, color: '#7FB5E6', pcId, absent: false, perms: { ...DEFAULT_PERMS } });
const lead = (id: string, ownerId: string | null, stage: SharedLead['stage'] = 'atendimento'): SharedLead => ({
  id, phone: id.split('@')[0], name: 'Cli', ownerId, provisional: false, stage, tags: [], noAutomation: false,
  followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [],
});

async function setup(patch: (g: GroupState) => void = () => {}): Promise<FolderLike & { files: Map<string, string | Blob> }> {
  const f = memoryFolder();
  await initFolder(f, 'Loja', GPC);
  const g = (await readGroup(f))!;
  g.sellers = [seller('s2', 'Ana', PC2), seller('s3', 'Beto', PC3)];
  g.pcs[PC2] = { sellerId: 's2', approved: true, role: 'vendedor', joinedAt: 'x' };
  g.pcs[PC3] = { sellerId: 's3', approved: true, role: 'vendedor', joinedAt: 'x' };
  g.leads = { '5531900000001@c.us': lead('5531900000001@c.us', 's2'), '5531900000002@c.us': lead('5531900000002@c.us', 's2', 'concluido') };
  patch(g);
  await writeGroup(f, g);
  await startPanel(f);
  return f;
}

/** Painel do gerente no WhatsApp Web (o único que grava o estado.json); a página envia as edições a ele. */
const pdb = new AtendeAIDb('AtendeAI-vendedores-painel');
const panels = new Map<FolderLike, SyncClient>();
async function startPanel(f: FolderLike) {
  const c = createSyncClient({ folder: async () => f, role: 'gerente', pcId: GPC, sellerId: null, intervalMs: 3000, now: () => new Date(), db: pdb, userName: async () => 'Lia', onState() {}, onStatus() {} });
  await c.tick();
  panels.set(f, c);
}
const sendToPanel = (f: FolderLike) => (op: GroupOp) => panels.get(f)!.applyOp(op);
const opts = (f: FolderLike) => ({ opts: { folder: async () => f, selfLicense: async () => null, pollMs: 60_000, send: sendToPanel(f) } });

let role = 'gerente';
beforeEach(async () => {
  await Promise.all([pdb.leads.clear(), pdb.kv.clear(), pdb.outbox.clear()]);
  role = 'gerente';
  (globalThis as any).chrome = { storage: { local: { get: vi.fn(async () => ({ pcId: GPC, userName: 'Lia', role })), set: vi.fn(async () => {}) } } };
});
afterEach(cleanup);

describe('Vendedores', () => {
  test('o gerente também vira vendedor (pelo painel), com as cores e o contador de PCs', async () => {
    const f = await setup();
    render(<Vendedores {...opts(f)} />);
    expect(await screen.findByText('Lia (gerente)')).toBeTruthy();
    expect(screen.getByText('PCs: 3 de 4')).toBeTruthy();
    const g = (await readGroup(f))!;
    const me = g.sellers.find((x) => x.pcId === GPC)!;
    expect(me).toMatchObject({ name: 'Lia', absent: false });
    expect(g.pcs[GPC]).toMatchObject({ role: 'gerente', sellerId: me.id });
    expect(g.rev).toBeGreaterThan(0);
    // O gerente não tem botão Excluir.
    expect(screen.queryByRole('button', { name: 'Excluir Lia' })).toBeNull();
  });

  test('excluir vendedor pergunta destino dos leads e leva os abertos para quem foi escolhido', async () => {
    const f = await setup();
    const user = userEvent.setup();
    render(<Vendedores {...opts(f)} />);
    await user.click(await screen.findByRole('button', { name: 'Excluir Ana' }));
    const dlg = await screen.findByRole('dialog');
    expect(within(dlg).getByText('Para onde vai o 1 lead aberto?')).toBeTruthy();
    expect(within(dlg).getByLabelText('Fila sem dono')).toBeTruthy();
    await user.click(within(dlg).getByLabelText('Beto'));
    await user.click(within(dlg).getByRole('button', { name: 'Confirmar' }));
    await waitFor(async () => expect((await readGroup(f))!.sellers.map((x) => x.name)).not.toContain('Ana'));
    const g = (await readGroup(f))!;
    expect(g.leads['5531900000001@c.us'].ownerId).toBe('s3');
    expect(g.leads['5531900000002@c.us'].ownerId).toBe('s2'); // concluído mantém o dono
    // O PC dela deixou o grupo e não volta sozinho.
    expect(g.pcs[PC2]).toBeUndefined();
    expect(g.removed?.[PC2]).toBeTruthy();
  });

  test('Fila sem dono é o destino padrão', async () => {
    const f = await setup();
    const user = userEvent.setup();
    render(<Vendedores {...opts(f)} />);
    await user.click(await screen.findByRole('button', { name: 'Excluir Ana' }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Confirmar' }));
    await waitFor(async () => expect((await readGroup(f))!.leads['5531900000001@c.us'].ownerId).toBeNull());
  });

  test('vendedor sem PC é excluído sem mexer nas vagas; Remover PC libera a vaga', async () => {
    const f = await setup((g) => { g.sellers.push(seller('s9', 'Sem PC', null)); });
    const user = userEvent.setup();
    render(<Vendedores {...opts(f)} />);
    await user.click(await screen.findByRole('button', { name: 'Excluir Sem PC' }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Confirmar' }));
    await waitFor(async () => expect((await readGroup(f))!.sellers.map((x) => x.id)).not.toContain('s9'));
    expect(Object.keys((await readGroup(f))!.pcs)).toHaveLength(3);

    await user.click(await screen.findByRole('button', { name: /Remover PC .*0003/ }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Confirmar' }));
    await waitFor(async () => expect((await readGroup(f))!.pcs[PC3]).toBeUndefined());
    expect(await screen.findByText('PCs: 2 de 4')).toBeTruthy();
  });

  test('9 permissões: ligar uma e salvar grava no estado', async () => {
    const f = await setup();
    const user = userEvent.setup();
    render(<Vendedores {...opts(f)} />);
    await user.click(await screen.findByRole('button', { name: 'Editar Ana' }));
    const dlg = await screen.findByRole('dialog');
    expect(within(dlg).getAllByRole('switch')).toHaveLength(9);
    await user.click(within(dlg).getByLabelText('Transferir contatos para outros vendedores'));
    await user.click(within(dlg).getByRole('button', { name: 'Salvar' }));
    await waitFor(async () => expect((await readGroup(f))!.sellers.find((x) => x.id === 's2')!.perms.transferir).toBe(true));
  });

  test('gerente alterna ausente e troca a cor', async () => {
    const f = await setup();
    const user = userEvent.setup();
    render(<Vendedores {...opts(f)} />);
    await user.click(await screen.findByRole('button', { name: 'Marcar ausente Ana' }));
    await waitFor(async () => expect((await readGroup(f))!.sellers.find((x) => x.id === 's2')!.absent).toBe(true));
    expect(await screen.findByRole('button', { name: 'Voltou Ana' })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Cor de Beto'), { target: { value: '#112233' } });
    fireEvent.blur(screen.getByLabelText('Cor de Beto'));
    await waitFor(async () => expect((await readGroup(f))!.sellers.find((x) => x.id === 's3')!.color).toBe('#112233'));
  });

  test('mostra online/ausente e a licença de cada PC; pendentes aparecem com o grupo cheio', async () => {
    const f = await setup((g) => { g.pcs[PC4] = { sellerId: null, approved: true, role: 'vendedor', joinedAt: 'x' }; });
    await f.writeText(`pcs/${PC2}/presenca.json`, JSON.stringify({ sellerId: 's2', role: 'vendedor', online: true, absent: false, at: new Date().toISOString(), version: '1' }));
    await f.writeText(`pcs/${PC2}/licenca.json`, JSON.stringify({ expires: '2026-12-30', state: 'paga' }));
    await f.writeText(`pcs/${PC5}/entrada.json`, JSON.stringify({ pcId: PC5, name: 'Caio', machineKey: 'k', waNumber: '5531900001234', at: '2026-11-29T10:00:00Z' }));
    render(<Vendedores {...opts(f)} />);
    expect(await screen.findByText('PCs: 4 de 4')).toBeTruthy();
    expect(screen.getAllByText('Licença até 2026-12-30').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Online').length).toBeGreaterThan(0);
    expect(screen.getByText(/Caio \(WhatsApp …1234\)/)).toBeTruthy();
  });
});

describe('página sem o painel do gerente (WhatsApp Web fechado)', () => {
  test('ao abrir, a página não pede nada ao painel e nunca grava na pasta', async () => {
    const f = memoryFolder();
    await initFolder(f, 'Loja', GPC);
    const before = JSON.stringify([...(f as ReturnType<typeof memoryFolder>).files]);
    const send = vi.fn(async () => undefined);
    render(<Vendedores opts={{ folder: async () => f, selfLicense: async () => null, pollMs: 20, send }} />);
    await screen.findByText('PCs: 1 de 4');
    await new Promise((r) => setTimeout(r, 100));
    expect(send).not.toHaveBeenCalled();
    expect(JSON.stringify([...(f as ReturnType<typeof memoryFolder>).files])).toBe(before);
  });

  test('Adicionar sem painel: pede para abrir o WhatsApp Web, mantém o nome e salva ao tentar de novo com o painel aberto', async () => {
    const f = await setup();
    const user = userEvent.setup();
    let panelOpen = false;
    const send = vi.fn(async (op: GroupOp) => (panelOpen ? panels.get(f)!.applyOp(op) : undefined));
    render(<Vendedores opts={{ folder: async () => f, selfLicense: async () => null, pollMs: 60_000, send }} />);
    await user.click(await screen.findByRole('button', { name: /Adicionar vendedor/ }));
    await user.type(screen.getByLabelText('Nome'), 'Caio');
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));
    expect((await screen.findByRole('alert')).textContent).toContain('Abra o WhatsApp Web neste computador para salvar esta alteração.');
    expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Caio');
    expect((await readGroup(f))!.sellers.map((x) => x.name)).not.toContain('Caio');
    panelOpen = true;
    await user.click(screen.getByRole('button', { name: 'Adicionar' }));
    await waitFor(async () => expect((await readGroup(f))!.sellers.filter((x) => x.name === 'Caio')).toHaveLength(1));
    // A mesma edição foi reenviada (mesmo id e opId): se a primeira tivesse chegado atrasada, não haveria dois.
    expect(send.mock.calls[1][0]).toEqual(send.mock.calls[0][0]);
  });
});

describe('Distribuicao', () => {
  test('pesos precisam somar 100', async () => {
    const f = await setup((g) => { g.distribution = { mode: 'porcentagem', members: ['s2', 's3'], weights: { s2: 50, s3: 30 }, cursor: 0, assigned: {} }; });
    render(<Distribuicao {...opts(f)} />);
    expect(await screen.findByText('Os pesos somam 80%. Ajuste para 100%.')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Salvar' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText('Peso de Beto'), { target: { value: '50' } });
    expect((screen.getByRole('button', { name: 'Salvar' }) as HTMLButtonElement).disabled).toBe(false);
  });

  test('salva modo, membros (incluindo o gerente) e "Gerente também atende"', async () => {
    const f = await setup();
    const user = userEvent.setup();
    render(<Distribuicao {...opts(f)} />);
    await user.click(await screen.findByLabelText(/Roleta/));
    await user.click(screen.getByLabelText('Ana'));
    await user.click(screen.getByLabelText('Lia (gerente)'));
    await user.click(screen.getByRole('switch', { name: 'Gerente também atende' }));
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    await waitFor(async () => expect((await readGroup(f))!.distribution.mode).toBe('roleta'));
    const g = (await readGroup(f))!;
    const lia = g.sellers.find((x) => x.name === 'Lia')!.id;
    expect(g.distribution.members.sort()).toEqual(['s2', lia].sort());
    expect(g.managerServes).toBe(true);
  });

  test('porcentagem salva só os pesos dos membros', async () => {
    const f = await setup();
    const user = userEvent.setup();
    render(<Distribuicao {...opts(f)} />);
    await user.click(await screen.findByLabelText(/Porcentagem/));
    await user.click(screen.getByLabelText('Ana'));
    fireEvent.change(await screen.findByLabelText('Peso de Ana'), { target: { value: '100' } });
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    await waitFor(async () => expect((await readGroup(f))!.distribution.weights).toEqual({ s2: 100 }));
  });
});

describe('rota', () => {
  test.each(['vendedores', 'distribuicao'])('%s: vendedor não vê a página', async (page) => {
    role = 'vendedor';
    location.hash = '#' + page;
    render(<App />);
    expect(await screen.findByText('Esta página é só para o gerente.')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: /Vendedores|Distribuição/ })).toBeNull();
  });
});
