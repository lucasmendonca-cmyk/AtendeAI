import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../../src/flow/ai', async (orig) => ({ ...(await orig<typeof import('../../src/flow/ai')>()), callAi: vi.fn(async () => 'ok') }));
vi.mock('../../src/sync/folder', async (orig) => ({
  ...(await orig<typeof import('../../src/sync/folder')>()),
  getSavedFolder: vi.fn(async () => null), reconnectFolder: vi.fn(async () => true), pickFolder: vi.fn(), saveFolder: vi.fn(async () => {}),
}));

import { Config, RISK_BLOCK, AI_TEST_FAIL } from '../../src/app/pages/Config';
import { callAi } from '../../src/flow/ai';
import { db } from '../../src/crm/db';
import { getSettings, loadAiKey, saveSettings } from '../../src/shared/settings';
import { getSavedFolder, reconnectFolder } from '../../src/sync/folder';

let store: Record<string, unknown>;
const permissionsRequest = vi.fn(async (_: unknown) => true);
const asRole = (role: string) => { store.role = role; };

beforeEach(async () => {
  await db.delete(); await db.open();
  store = {};
  (globalThis as any).chrome = {
    storage: { local: { get: vi.fn(async () => ({ ...store })), set: vi.fn(async (o: Record<string, unknown>) => { Object.assign(store, o); }) } },
    permissions: { request: permissionsRequest },
  };
  permissionsRequest.mockClear().mockResolvedValue(true);
  vi.mocked(callAi).mockClear().mockResolvedValue('ok');
  vi.mocked(getSavedFolder).mockResolvedValue(null);
});
afterEach(cleanup);

describe('Config', () => {
  test('vendedor vê só cores, ausência, pasta e sincronização', async () => {
    asRole('vendedor');
    render(<Config />);
    expect(await screen.findByText('Sincronização')).toBeTruthy();
    expect(screen.getByText('Cores')).toBeTruthy();
    expect(screen.getByText('Pasta de trabalho')).toBeTruthy();
    expect(screen.queryByText('Horário de atendimento')).toBeNull();
    expect(screen.queryByText(/Inteligência artificial/)).toBeNull();
    expect(screen.queryByText(RISK_BLOCK)).toBeNull();
  });

  test('gerente vê tudo, com o bloco de riscos e o consentimento desligado', async () => {
    asRole('gerente');
    render(<Config />);
    expect(await screen.findByText(RISK_BLOCK)).toBeTruthy();
    expect(screen.getByText('Horário de atendimento')).toBeTruthy();
    const box = screen.getByLabelText('Guardar o texto das conversas neste PC') as HTMLInputElement;
    expect(box.checked).toBe(false);
    expect(screen.getByText(/LGPD/)).toBeTruthy();
  });

  test('paleta e intervalo salvam na hora, sem perder outras chaves', async () => {
    asRole('vendedor');
    await db.kv.put({ key: 'settings', value: { sellerId: 's9' } });
    const user = userEvent.setup();
    render(<Config />);
    await user.click(await screen.findByRole('button', { name: /Sálvia/ }));
    await user.selectOptions(screen.getByLabelText('Onde fica a pasta de trabalho'), 'Google Drive (15 s)');
    await waitFor(async () => expect(await getSettings()).toMatchObject({ palette: 'salvia', syncIntervalMs: 15000, sellerId: 's9' }));
  });

  test('horário: abertura depois do fechamento mostra o erro e não salva; válido salva', async () => {
    asRole('gerente');
    const user = userEvent.setup();
    render(<Config />);
    const abre = await screen.findByLabelText('Terça: abre');
    await user.clear(abre); await user.type(abre, '19:00');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    expect((await screen.findByRole('alert')).textContent).toBe('O horário de abertura precisa ser antes do fechamento.');
    expect((await getSettings()).hours[2]).toEqual({ open: '08:00', close: '18:00' });
    await user.clear(abre); await user.type(abre, '09:00');
    await user.click(screen.getByLabelText('Quarta: fechado'));
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    await screen.findByText('Configurações salvas.');
    const s = await getSettings();
    expect(s.hours[2]).toEqual({ open: '09:00', close: '18:00' });
    expect(s.hours[3]).toBeNull();
  });

  test('consentimento e dias de retorno são persistidos', async () => {
    asRole('gerente');
    const user = userEvent.setup();
    render(<Config />);
    await user.click(await screen.findByLabelText('Guardar o texto das conversas neste PC'));
    const r = screen.getByLabelText('Dias para o bot atender de novo quem volta');
    await user.clear(r); await user.type(r, '45');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    await screen.findByText('Configurações salvas.');
    expect(await getSettings()).toMatchObject({ storeContent: true, retornoDias: 45 });
  });

  test('IA: salvar pede a permissão do host e guarda a chave cifrada; testar mostra Funcionou', async () => {
    asRole('gerente');
    const user = userEvent.setup();
    render(<Config />);
    await user.type(await screen.findByLabelText('Chave'), 'sk-ant-xyz');
    await user.type(screen.getByLabelText('PIN'), '1234');
    await user.click(screen.getByRole('button', { name: 'Salvar chave' }));
    await screen.findByText(/Chave salva\. No painel/);
    expect(permissionsRequest).toHaveBeenCalledWith({ origins: ['https://api.anthropic.com/*'] });
    expect(JSON.stringify(await db.kv.toArray())).not.toContain('sk-ant-xyz');
    expect(await loadAiKey('1234')).toBe('sk-ant-xyz');
    await user.click(screen.getByRole('button', { name: 'Testar' }));
    expect(await screen.findByText('Funcionou')).toBeTruthy();
    expect(callAi).toHaveBeenCalledWith('anthropic', 'sk-ant-xyz', expect.any(String), expect.any(String));
  });

  test('IA: teste com PIN errado e com falha da IA mostram o erro', async () => {
    asRole('gerente');
    await saveSettings({ ai: { provider: 'openai', keyEnc: null } });
    const user = userEvent.setup();
    render(<Config />);
    await user.type(await screen.findByLabelText('Chave'), 'sk-1');
    await user.type(screen.getByLabelText('PIN'), '1234');
    await user.click(screen.getByRole('button', { name: 'Salvar chave' }));
    await screen.findByText(/Chave salva\. No painel/);
    await user.clear(screen.getByLabelText('PIN')); await user.type(screen.getByLabelText('PIN'), '0000');
    await user.click(screen.getByRole('button', { name: 'Testar' }));
    expect((await screen.findByRole('alert', {}, { timeout: 3000 })).textContent).toBe('PIN incorreto');
    await user.type(screen.getByLabelText('Chave'), 'sk-2');
    vi.mocked(callAi).mockResolvedValue('');
    await user.click(screen.getByRole('button', { name: 'Testar' }));
    expect((await screen.findByRole('alert')).textContent).toBe(AI_TEST_FAIL);
  });

  test('pasta sem permissão: Reconectar pasta pede a permissão', async () => {
    asRole('vendedor');
    vi.mocked(getSavedFolder).mockResolvedValue({ handle: { name: 'Equipe' } as any, permission: 'prompt' });
    const user = userEvent.setup();
    render(<Config />);
    await user.click(await screen.findByRole('button', { name: 'Reconectar pasta' }));
    expect(reconnectFolder).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Trocar pasta' })).toBeTruthy();
  });

  test('vendedor: Estou ausente enfileira o pedido no outbox', async () => {
    asRole('vendedor');
    await db.kv.put({ key: 'settings', value: { sellerId: 's2' } });
    await db.kv.put({ key: 'group', value: { sellers: [{ id: 's2', absent: false }] } });
    const user = userEvent.setup();
    render(<Config />);
    await user.click(await screen.findByRole('button', { name: 'Estou ausente' }));
    await screen.findByText(/Pedido enviado ao gerente/);
    const rows = await db.outbox.toArray();
    expect(rows).toHaveLength(1);
    expect((rows[0] as any).req).toEqual({ kind: 'ausente', value: true });
    expect(screen.getByRole('button', { name: 'Voltei' })).toBeTruthy();
  });
});
