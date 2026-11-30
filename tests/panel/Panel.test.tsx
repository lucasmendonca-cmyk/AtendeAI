import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const CHAT = '5531900000001@c.us';
vi.mock('../../src/panel/useWa', () => {
  const wa = {
    send: vi.fn(async (cmd: { t: string }) => (cmd.t === 'wa:activeChat'
      ? { t: 'wa:result', reqId: '', ok: true, chatId: CHAT }
      : { t: 'wa:result', reqId: '', ok: true, chats: [] })),
    onEvent: () => () => {},
    dispose: () => {},
  };
  return { useWa: () => wa };
});
vi.mock('../../src/license/hwid', () => ({ collectHwRaw: async () => 'hw' }));
vi.mock('../../src/license/status', () => ({ computeStatus: () => new Promise(() => {}) }));

import { NOT_REGISTERED, Panel, type PanelSync, type SyncView } from '../../src/panel/Panel';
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
afterEach(cleanup);

describe('Panel', () => {
  test('vendedor sem cadastro vê o aviso no contato', async () => {
    render(<Panel sync={sync()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Contato' }));
    expect(await screen.findByText(NOT_REGISTERED)).toBeTruthy();
  });
  test('sem permissão na pasta: botão Reconectar pasta abre a configuração', async () => {
    const client = { start() {}, stop() {}, request: vi.fn(), distribute: vi.fn(), tick: vi.fn() };
    render(<Panel sync={sync({ client, role: 'gerente' }, view({ status: { folder: 'sem_permissao', managerOnline: true, pendingLocal: 2, lastSyncAt: null } }))} />);
    await userEvent.click(screen.getByRole('button', { name: 'Reconectar pasta' }));
    expect((globalThis as any).chrome.runtime.sendMessage).toHaveBeenCalledWith({ t: 'app:open', page: 'config' });
  });
  test('vendedor com gerente offline vê o aviso de bot pausado', () => {
    const client = { start() {}, stop() {}, request: vi.fn(), distribute: vi.fn(), tick: vi.fn() };
    render(<Panel sync={sync({ client }, view({ status: { folder: 'ok', managerOnline: false, pendingLocal: 0, lastSyncAt: null } }))} />);
    expect(screen.getByText(/Gerente offline — bot pausado/)).toBeTruthy();
  });
});
