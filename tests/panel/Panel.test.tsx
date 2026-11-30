import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const CHAT = '5531900000001@c.us';
const listeners = vi.hoisted(() => [] as Array<(e: unknown) => void>);
vi.mock('../../src/panel/useWa', () => {
  const wa = {
    send: vi.fn(async (cmd: { t: string }) => (cmd.t === 'wa:activeChat'
      ? { t: 'wa:result', reqId: '', ok: true, chatId: CHAT }
      : { t: 'wa:result', reqId: '', ok: true, chats: [] })),
    onEvent: (fn: (e: unknown) => void) => { listeners.push(fn); return () => {}; },
    dispose: () => {},
  };
  return { useWa: () => wa };
});
vi.mock('../../src/license/hwid', () => ({ collectHwRaw: async () => 'hw' }));
vi.mock('../../src/license/status', () => ({ computeStatus: () => new Promise(() => {}) }));

import { NOT_REGISTERED, Panel, type PanelSync, type SyncView } from '../../src/panel/Panel';
import { db } from '../../src/crm/db';
import { lockAi } from '../../src/panel/aiKey';
import { getSettings, saveAiKey, saveSettings } from '../../src/shared/settings';
import { emptyGroup } from '../../src/sync/protocol';

const view = (o: Partial<SyncView> = {}): SyncView => ({
  state: emptyGroup(), status: { folder: 'ok', managerOnline: true, pendingLocal: 0, lastSyncAt: null }, result: null, ...o,
});
const sync = (o: Partial<PanelSync> = {}, v = view()): PanelSync => ({
  role: 'vendedor', pcId: 'pc', sellerId: null, client: null, get: () => v, subscribe: () => () => {}, dismissResult: () => {}, ...o,
});

beforeEach(async () => {
  await db.kv.delete('ui');
  (globalThis as unknown as { chrome: unknown }).chrome = {
    storage: { local: { get: async () => ({}), set: async () => {} } },
    runtime: { getManifest: () => ({ version: '1.0.0' }), sendMessage: vi.fn(async () => ({ ok: true })) },
  };
});
afterEach(() => { cleanup(); lockAi(); });

describe('Panel', () => {
  test('gerente com IA configurada: Desbloquear IA com PIN errado avisa; PIN certo some o campo', async () => {
    await saveAiKey('anthropic', 'sk-ant-1', '1234');
    render(<Panel sync={sync({ role: 'gerente' })} />);
    const pin = await screen.findByLabelText('Desbloquear IA');
    await userEvent.type(pin, '0000');
    await userEvent.click(screen.getByRole('button', { name: 'Liberar' }));
    expect((await screen.findByText('PIN incorreto'))).toBeTruthy();
    await userEvent.clear(pin);
    await userEvent.type(pin, '1234');
    await userEvent.click(screen.getByRole('button', { name: 'Liberar' }));
    await vi.waitFor(() => expect(screen.queryByLabelText('Desbloquear IA')).toBeNull());
  });
  test('vendedor nunca vê o campo Desbloquear IA', async () => {
    await saveAiKey('anthropic', 'sk-ant-1', '1234');
    render(<Panel sync={sync()} />);
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByLabelText('Desbloquear IA')).toBeNull();
  });
  test('vendedor sem cadastro vê o aviso no contato (gaveta Lead aberta por padrão)', async () => {
    render(<Panel sync={sync()} />);
    expect(await screen.findByText(NOT_REGISTERED)).toBeTruthy();
  });
  test('sem permissão na pasta: botão Reconectar pasta abre a configuração', async () => {
    const client = { start() {}, stop() {}, request: vi.fn(), distribute: vi.fn(), tick: vi.fn(), setWaNumber: vi.fn(), confirmCompanyNumber: vi.fn(), requestRejoin: vi.fn(), applyOp: vi.fn() };
    render(<Panel sync={sync({ client, role: 'gerente' }, view({ status: { folder: 'sem_permissao', managerOnline: true, pendingLocal: 2, lastSyncAt: null } }))} />);
    await userEvent.click(screen.getByRole('button', { name: 'Reconectar pasta' }));
    expect((globalThis as any).chrome.runtime.sendMessage).toHaveBeenCalledWith({ t: 'app:open', page: 'config' });
  });
  test('painel: botão Configurações abre o app (sem papel: início)', async () => {
    render(<Panel sync={sync({ role: null })} />);
    expect(screen.queryByRole('button', { name: 'Configurações' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'AtendeAI' }));
    await userEvent.click(screen.getByRole('button', { name: 'Configurações' }));
    expect((globalThis as any).chrome.runtime.sendMessage).toHaveBeenCalledWith({ t: 'app:open', page: 'inicio' });
  });
  test('painel: botão Configurações abre o app (com papel: dashboard)', async () => {
    render(<Panel sync={sync()} />);
    await userEvent.click(screen.getByRole('button', { name: 'AtendeAI' }));
    await userEvent.click(screen.getByRole('button', { name: 'Configurações' }));
    expect((globalThis as any).chrome.runtime.sendMessage).toHaveBeenCalledWith({ t: 'app:open', page: 'dashboard' });
  });
  test('topo expandido: bot liga/desliga só no gerente; licença e paleta para todos', async () => {
    render(<Panel sync={sync()} />);
    const top = screen.getByRole('button', { name: 'AtendeAI' });
    expect(top.getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(top);
    expect(top.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('button', { name: /Cores: Brisa/ })).toBeTruthy();
    expect(screen.getByText(/Licença:/)).toBeTruthy();
    expect(screen.queryByRole('switch', { name: 'Bot ligado' })).toBeNull();
    cleanup();
    render(<Panel sync={sync({ role: 'gerente' })} />);
    await userEvent.click(screen.getByRole('button', { name: 'AtendeAI' }));
    const sw = await screen.findByRole('switch', { name: 'Bot ligado' });
    expect((sw as HTMLInputElement).checked).toBe(false);
    await userEvent.click(sw);
    await vi.waitFor(async () => expect((await getSettings()).botEnabled).toBe(true));
    await saveSettings({ botEnabled: false });
  });
  test('painel: ícone abre gaveta e recolher fecha', async () => {
    const post = vi.spyOn(window, 'postMessage');
    render(<Panel sync={sync({ role: 'gerente' })} />);
    const rail = screen.getByRole('toolbar', { name: 'Ações do AtendeAI' });
    // Abre na seção Lead por padrão.
    expect(within(rail).getByRole('button', { name: 'Lead' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('region', { name: 'Lead' })).toBeTruthy();
    await userEvent.click(within(rail).getByRole('button', { name: 'Respostas rápidas' }));
    expect(screen.getByRole('region', { name: 'Respostas rápidas' })).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Lead' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Recolher' }));
    expect(screen.queryByRole('region', { name: 'Respostas rápidas' })).toBeNull();
    expect(within(rail).getByRole('button', { name: 'Respostas rápidas' }).getAttribute('aria-pressed')).toBe('false');
    // O content script estreita o iframe para a faixa de ícones.
    await vi.waitFor(() => expect(post).toHaveBeenCalledWith({ t: 'panel:layout', open: false }, 'https://web.whatsapp.com'));
    await vi.waitFor(async () => expect((await db.kv.get('ui'))?.value).toEqual({ panelOpen: false }));
    // Lembra recolhido ao recarregar o painel.
    cleanup();
    render(<Panel sync={sync({ role: 'gerente' })} />);
    await vi.waitFor(() => expect(screen.queryByRole('region', { name: 'Lead' })).toBeNull());
    // Ícone abre; clicar de novo no ícone ativo fecha.
    const rail2 = screen.getByRole('toolbar', { name: 'Ações do AtendeAI' });
    await userEvent.click(within(rail2).getByRole('button', { name: 'Anotações' }));
    expect(screen.getByRole('region', { name: 'Anotações' })).toBeTruthy();
    await vi.waitFor(() => expect(post).toHaveBeenLastCalledWith({ t: 'panel:layout', open: true }, 'https://web.whatsapp.com'));
    await userEvent.click(within(rail2).getByRole('button', { name: 'Anotações' }));
    expect(screen.queryByRole('region', { name: 'Anotações' })).toBeNull();
    post.mockRestore();
  });
  test('gaveta Lead mostra o seletor do funil com a cor da etapa atual', async () => {
    const st = emptyGroup();
    st.funnel = [{ id: 'a', name: 'Chegou', color: '#112233', mark: 'aberto' }, { id: 'b', name: 'Fechou', color: '#445566', mark: 'ganho' }];
    render(<Panel sync={sync({ role: 'gerente' }, view({ state: st }))} />);
    const sel = await screen.findByLabelText('Etapa') as HTMLSelectElement;
    expect([...sel.options].map((o) => o.textContent)).toEqual(['Chegou', 'Fechou']);
    expect(screen.getByTitle('Cor da etapa Chegou')).toBeTruthy();
  });
  test('gaveta Transferir: vendedor com permissão pede a transferência ao gerente', async () => {
    const client = { start() {}, stop() {}, request: vi.fn(async () => 'r1'), distribute: vi.fn(), tick: vi.fn(), setWaNumber: vi.fn(), confirmCompanyNumber: vi.fn(), requestRejoin: vi.fn(), applyOp: vi.fn() };
    const st = emptyGroup();
    const perms = { transferir: true, moverFunil: true, pegarFila: true, verOutros: false, etiquetas: false, importarCsv: false, dashProprio: true, dashGeral: false, distribuir: false };
    st.sellers = [
      { id: 's1', name: 'Ana', color: '#111111', pcId: 'pc', absent: false, perms },
      { id: 's2', name: 'Bia', color: '#222222', pcId: 'pc2', absent: false, perms },
    ];
    await db.leads.put({ id: CHAT, phone: '5531900000001', name: 'Cliente', ownerId: 's1', provisional: false, stage: 'novo', tags: [], botActive: false, noAutomation: false, followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [] });
    render(<Panel sync={sync({ client, sellerId: 's1' }, view({ state: st }))} />);
    await userEvent.click(within(screen.getByRole('toolbar', { name: 'Ações do AtendeAI' })).getByRole('button', { name: 'Transferir' }));
    await userEvent.selectOptions(await screen.findByLabelText('Transferir para'), 's2');
    await userEvent.click(screen.getByRole('button', { name: 'Transferir contato' }));
    expect(client.request).toHaveBeenCalledWith({ kind: 'transferir', leadId: CHAT, to: 's2' });
    await db.leads.delete(CHAT);
  });
  test('gaveta Bot neste lead: gerente desliga e liga a automação do contato', async () => {
    await db.leads.put({ id: CHAT, phone: '5531900000001', name: 'Cliente', ownerId: null, provisional: false, stage: 'novo', tags: [], botActive: false, noAutomation: false, followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [] });
    render(<Panel sync={sync({ role: 'gerente' })} />);
    await userEvent.click(within(screen.getByRole('toolbar', { name: 'Ações do AtendeAI' })).getByRole('button', { name: 'Bot neste lead' }));
    const sw = await screen.findByRole('switch', { name: 'Automação neste contato' });
    await vi.waitFor(() => expect((sw as HTMLInputElement).checked).toBe(true));
    await userEvent.click(sw);
    await vi.waitFor(async () => expect((await db.leads.get(CHAT))?.noAutomation).toBe(true));
    await userEvent.click(sw);
    await vi.waitFor(async () => expect((await db.leads.get(CHAT))?.noAutomation).toBe(false));
    await db.leads.delete(CHAT);
  });
  test('vendedor com gerente offline vê o aviso de bot pausado', () => {
    const client = { start() {}, stop() {}, request: vi.fn(), distribute: vi.fn(), tick: vi.fn(), setWaNumber: vi.fn(), confirmCompanyNumber: vi.fn(), requestRejoin: vi.fn(), applyOp: vi.fn() };
    render(<Panel sync={sync({ client }, view({ status: { folder: 'ok', managerOnline: false, pendingLocal: 0, lastSyncAt: null } }))} />);
    expect(screen.getByText(/Gerente offline — bot pausado/)).toBeTruthy();
  });
  test('grupo completo bloqueia o painel inteiro', () => {
    const access = { ok: false as const, reason: 'grupo_cheio' as const, message: 'Grupo completo (4 de 4). Peça ao gerente para liberar uma vaga.' };
    render(<Panel sync={sync({}, view({ status: { folder: 'ok', managerOnline: true, pendingLocal: 0, lastSyncAt: null, access } }))} />);
    expect(screen.getByText(access.message)).toBeTruthy();
    expect(screen.queryByRole('toolbar', { name: 'Ações do AtendeAI' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Confirmar' })).toBeNull();
  });
  test('gerente com outro número: pergunta, Confirmar grava; Cancelar mantém o bloqueio sem botões', async () => {
    const client = { start() {}, stop() {}, request: vi.fn(), distribute: vi.fn(), tick: vi.fn(), setWaNumber: vi.fn(), confirmCompanyNumber: vi.fn(async () => {}), requestRejoin: vi.fn(), applyOp: vi.fn() };
    const access = { ok: false as const, reason: 'numero_diferente' as const, message: 'Este WhatsApp (…0757) não é o número da empresa (…1234). Entre com o número da empresa para usar o AtendeAI.' };
    render(<Panel sync={sync({ client, role: 'gerente' }, view({ status: { folder: 'ok', managerOnline: true, pendingLocal: 0, lastSyncAt: null, access } }))} />);
    expect(screen.getByText('Trocar o número da empresa?')).toBeTruthy();
    expect(screen.getByText(access.message)).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(client.confirmCompanyNumber).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('button', { name: 'Confirmar' })).toBeNull();
    expect(screen.getByText(access.message)).toBeTruthy();
  });
  test('vendedor com outro número não vê a troca de número', () => {
    const access = { ok: false as const, reason: 'numero_diferente' as const, message: 'Este WhatsApp (…0757) não é o número da empresa (…1234). Entre com o número da empresa para usar o AtendeAI.' };
    render(<Panel sync={sync({}, view({ status: { folder: 'ok', managerOnline: true, pendingLocal: 0, lastSyncAt: null, access } }))} />);
    expect(screen.queryByText('Trocar o número da empresa?')).toBeNull();
    expect(screen.getByText(access.message)).toBeTruthy();
  });
  test('número do WhatsApp (wa:me) vai para o client de sincronização', async () => {
    const client = { start() {}, stop() {}, request: vi.fn(), distribute: vi.fn(), tick: vi.fn(), setWaNumber: vi.fn(), confirmCompanyNumber: vi.fn(), requestRejoin: vi.fn(), applyOp: vi.fn() };
    render(<Panel sync={sync({ client })} />);
    act(() => { listeners.forEach((fn) => fn({ t: 'wa:me', number: '5531900001234' })); });
    expect(client.setWaNumber).toHaveBeenCalledWith('5531900001234');
  });
  test('com sincronização, antes do primeiro status o painel fica bloqueado', () => {
    const client = { start() {}, stop() {}, request: vi.fn(), distribute: vi.fn(), tick: vi.fn(), setWaNumber: vi.fn(), confirmCompanyNumber: vi.fn(), requestRejoin: vi.fn(), applyOp: vi.fn() };
    render(<Panel sync={sync({ client }, view({ status: null }))} />);
    expect(screen.getByText('Conectando ao grupo… aguarde alguns segundos.')).toBeTruthy();
    expect(screen.queryByRole('toolbar', { name: 'Ações do AtendeAI' })).toBeNull();
  });
  test('PC removido vê o botão Pedir para entrar de novo', async () => {
    const client = { start() {}, stop() {}, request: vi.fn(), distribute: vi.fn(), tick: vi.fn(), setWaNumber: vi.fn(), confirmCompanyNumber: vi.fn(), requestRejoin: vi.fn(), applyOp: vi.fn() };
    const access = { ok: false as const, reason: 'removido' as const, message: 'Este computador foi removido do grupo pelo gerente.' };
    render(<Panel sync={sync({ client }, view({ status: { folder: 'ok', managerOnline: true, pendingLocal: 0, lastSyncAt: null, access } }))} />);
    expect(screen.getByText(access.message)).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Pedir para entrar de novo' }));
    expect(client.requestRejoin).toHaveBeenCalledTimes(1);
  });
});
