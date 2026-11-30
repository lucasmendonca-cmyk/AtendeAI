import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, configure, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../../src/panel/useWa', () => {
  const wa = {
    send: vi.fn(async (cmd: { t: string }) => (cmd.t === 'wa:activeChat' ? { t: 'wa:result', reqId: '', ok: true, chatId: null } : { t: 'wa:result', reqId: '', ok: true, chats: [] })),
    onEvent: () => () => {}, dispose: () => {},
  };
  return { useWa: () => wa };
});
vi.mock('../../src/license/hwid', () => ({ collectHwRaw: async () => 'hw' }));
vi.mock('../../src/license/status', () => ({ computeStatus: () => new Promise(() => {}) }));

import { db } from '../../src/crm/db';
import { DEFAULT_PERMS } from '../../src/sync/membership';
import { Panel, type PanelSync, type SyncView } from '../../src/panel/Panel';
import { memoryFolder } from '../../src/sync/folder';
import { emptyGroup } from '../../src/sync/protocol';
import { listSuggestionsFor, sendFollowupSuggestion, sendSuggestion } from '../../src/sync/suggestions';
import { defaultCampaign } from '../../src/followup/rules';
import { loadCampaigns, saveCampaigns } from '../../src/followup/store';
import type { Seller } from '../../src/shared/types';

// Estes testes montam o painel inteiro: com a suíte toda rodando junto, 1 s de espera não basta.
configure({ asyncUtilTimeout: 5000 });

const ana: Seller = { id: 's2', name: 'Ana', color: '#fff', pcId: 'pc2', absent: false, perms: { ...DEFAULT_PERMS } };
const group = (absent = false) => ({ ...emptyGroup(), sellers: [{ ...ana, absent }] });
const view = (absent = false): SyncView => ({ state: group(absent), status: { folder: 'ok', managerOnline: true, pendingLocal: 0, lastSyncAt: null }, result: null });
const mk = (o: Partial<PanelSync>, v: SyncView): PanelSync => ({
  role: 'vendedor', pcId: 'pc2', sellerId: 's2', client: null, get: () => v, subscribe: () => () => {}, dismissResult: () => {}, ...o,
});
const client = () => ({ start() {}, stop() {}, request: vi.fn(async () => 'r'), distribute: vi.fn(), tick: vi.fn(), setWaNumber: vi.fn(), confirmCompanyNumber: vi.fn(), requestRejoin: vi.fn(), applyOp: vi.fn() });

beforeEach(async () => {
  await db.quickReplies.clear();
  (globalThis as unknown as { chrome: unknown }).chrome = {
    storage: { local: { get: async () => ({}), set: async () => {} } },
    runtime: { getManifest: () => ({ version: '1.0.0' }), sendMessage: vi.fn(async () => ({ ok: true })) },
  };
});
afterEach(cleanup);

/** Abre uma gaveta pela faixa de ícones do painel. */
const openSection = async (user: ReturnType<typeof userEvent.setup>, name: string) =>
  user.click(within(screen.getByRole('toolbar', { name: 'Ações do AtendeAI' })).getByRole('button', { name }));

describe('painel do vendedor', () => {
  test('"Estou ausente" gera um pedido ausente; ausente mostra "Voltei"', async () => {
    const c = client();
    const user = userEvent.setup();
    const { unmount } = render(<Panel sync={mk({ client: c }, view())} />);
    await user.click(screen.getByRole('button', { name: 'AtendeAI' }));
    await user.click(await screen.findByRole('button', { name: 'Estou ausente' }));
    expect(c.request).toHaveBeenCalledWith({ kind: 'ausente', value: true });
    unmount();
    render(<Panel sync={mk({ client: c }, view(true))} />);
    expect(screen.getByText('Você está ausente: não recebe contatos novos.')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'AtendeAI' }));
    await user.click(await screen.findByRole('button', { name: 'Voltei' }));
    expect(c.request).toHaveBeenLastCalledWith({ kind: 'ausente', value: false });
  });

  test('aviso de nova sugestão com prévia; Aceitar salva a resposta e some', async () => {
    const f = memoryFolder();
    await sendSuggestion(f, { id: 'q', shortcut: '/tabela', text: 'Segue a tabela', order: 0, attachments: [{ id: 'a', name: 'tabela.pdf', mime: 'application/pdf', size: 3, blob: new Blob(['abc']) }] }, ['s2']);
    const user = userEvent.setup();
    render(<Panel sync={mk({ client: client(), folder: async () => f }, view())} />);
    // O ícone de Sugestões mostra quantas esperam resposta.
    const icon = within(screen.getByRole('toolbar', { name: 'Ações do AtendeAI' })).getByRole('button', { name: 'Sugestões' });
    await waitFor(() => expect(icon.textContent).toBe('1'));
    await openSection(user, 'Sugestões');
    const box = await screen.findByRole('region', { name: 'Sugestões de resposta' });
    expect(within(box).getByText('Nova sugestão de resposta')).toBeTruthy();
    expect(within(box).getByText('Segue a tabela')).toBeTruthy();
    expect(within(box).getByText(/tabela\.pdf/)).toBeTruthy();
    await act(async () => { await user.click(within(box).getByRole('button', { name: 'Aceitar' })); });
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Sugestões de resposta' })).toBeNull());
    expect((await db.quickReplies.toArray())[0]).toMatchObject({ shortcut: '/tabela', text: 'Segue a tabela' });
    expect(await listSuggestionsFor(f, 's2')).toEqual([]);
  });

  test('Recusar não salva nada e a sugestão não volta', async () => {
    const f = memoryFolder();
    await sendSuggestion(f, { id: 'q', shortcut: '/x', text: 'Oi', order: 0, attachments: [] }, ['s2']);
    const user = userEvent.setup();
    render(<Panel sync={mk({ client: client(), folder: async () => f }, view())} />);
    await openSection(user, 'Sugestões');
    await user.click(await screen.findByRole('button', { name: 'Recusar' }));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Recusar' })).toBeNull());
    expect(await db.quickReplies.count()).toBe(0);
    expect(await listSuggestionsFor(f, 's2')).toEqual([]);
  });

  test('gerente envia uma resposta rápida como sugestão a um vendedor', async () => {
    const f = memoryFolder();
    await db.quickReplies.put({ id: 'q1', shortcut: '/preco', text: 'R$ 10', attachments: [], order: 0 });
    const user = userEvent.setup();
    render(<Panel sync={mk({ role: 'gerente', pcId: 'g', sellerId: null, client: client(), folder: async () => f }, view())} />);
    await openSection(user, 'Respostas rápidas');
    await user.click(await screen.findByRole('button', { name: 'Sugerir /preco' }));
    const dlg = await screen.findByRole('dialog');
    await user.click(within(dlg).getByLabelText('Ana'));
    await user.click(within(dlg).getByRole('button', { name: 'Enviar sugestão' }));
    await waitFor(async () => expect((await listSuggestionsFor(f, 's2')).map((s) => s.text)).toEqual(['R$ 10']));
  });
});

test('sugestão de follow-up: escolhe a campanha e substitui as mensagens', async () => {
  await saveCampaigns([{ ...defaultCampaign('c1'), name: 'Minha', messages: [{ id: 'x', text: 'velha', attachments: [] }] }]);
  const f = memoryFolder();
  await sendFollowupSuggestion(f, { name: 'Reativar', messages: [{ id: 'a', text: 'Nova mensagem', attachments: [] }] }, ['s2']);
  const user = userEvent.setup();
  render(<Panel sync={mk({ client: client(), folder: async () => f }, view())} />);
  await openSection(user, 'Sugestões');
  expect(await screen.findByText('Nova sugestão de follow-up')).toBeTruthy();
  expect((screen.getByLabelText('Campanha') as HTMLSelectElement).value).toBe('c1');
  await user.click(screen.getByLabelText('Substituir as minhas'));
  await user.click(screen.getByRole('button', { name: 'Aceitar' }));
  await waitFor(async () => expect((await loadCampaigns())[0].messages.map((m) => m.text)).toEqual(['Nova mensagem']));
  expect(screen.queryByText('Nova sugestão de follow-up')).toBeNull();
});
