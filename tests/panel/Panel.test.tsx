import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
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
import { lockAi } from '../../src/panel/aiKey';
import { saveAiKey } from '../../src/shared/settings';
import { emptyGroup } from '../../src/sync/protocol';

const view = (o: Partial<SyncView> = {}): SyncView => ({
  state: emptyGroup(), status: { folder: 'ok', managerOnline: true, pendingLocal: 0, lastSyncAt: null }, result: null, ...o,
});
const sync = (o: Partial<PanelSync> = {}, v = view()): PanelSync => ({
  role: 'vendedor', pcId: 'pc', sellerId: null, client: null, get: () => v, subscribe: () => () => {}, dismissResult: () => {}, ...o,
});

beforeEach(() => {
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
  test('vendedor sem cadastro vê o aviso no contato', async () => {
    render(<Panel sync={sync()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Contato' }));
    expect(await screen.findByText(NOT_REGISTERED)).toBeTruthy();
  });
  test('sem permissão na pasta: botão Reconectar pasta abre a configuração', async () => {
    const client = { start() {}, stop() {}, request: vi.fn(), distribute: vi.fn(), tick: vi.fn(), setWaNumber: vi.fn(), confirmCompanyNumber: vi.fn(), requestRejoin: vi.fn(), applyOp: vi.fn() };
    render(<Panel sync={sync({ client, role: 'gerente' }, view({ status: { folder: 'sem_permissao', managerOnline: true, pendingLocal: 2, lastSyncAt: null } }))} />);
    await userEvent.click(screen.getByRole('button', { name: 'Reconectar pasta' }));
    expect((globalThis as any).chrome.runtime.sendMessage).toHaveBeenCalledWith({ t: 'app:open', page: 'config' });
  });
  test('botão Abrir AtendeAI sem papel (cadastro não terminado) abre o início', async () => {
    render(<Panel sync={sync({ role: null })} />);
    await userEvent.click(screen.getByRole('button', { name: 'Abrir AtendeAI' }));
    expect((globalThis as any).chrome.runtime.sendMessage).toHaveBeenCalledWith({ t: 'app:open', page: 'inicio' });
  });
  test('botão Abrir AtendeAI com papel definido abre o dashboard', async () => {
    render(<Panel sync={sync()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Abrir AtendeAI' }));
    expect((globalThis as any).chrome.runtime.sendMessage).toHaveBeenCalledWith({ t: 'app:open', page: 'dashboard' });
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
    expect(screen.queryByRole('button', { name: 'Contato' })).toBeNull();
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
    expect(screen.queryByRole('button', { name: 'Contato' })).toBeNull();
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
