import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../../src/license/status', async (orig) => ({ ...(await orig<typeof import('../../src/license/status')>()), startTrial: vi.fn(async () => '2026-11-29') }));
vi.mock('../../src/license/hwid', () => ({ collectHwRaw: vi.fn(async () => ({ cpu: 'a', board: 'b', disk: 'c', guid: 'd' })) }));
vi.mock('../../src/license/core', async (orig) => ({
  ...(await orig<typeof import('../../src/license/core')>()),
  machineKeyFromRaw: vi.fn(async () => 'PC1-ABCD-EFGH'),
  validateLicense: vi.fn(async (code: string) => (code === 'LIC1.ok.ok'
    ? { ok: true, info: {}, lastSeen: '2026-11-29' } : { ok: false, reason: 'formato', message: 'Código de licença inválido.' })),
}));

import { startTrial } from '../../src/license/status';
import { Onboarding } from '../../src/app/pages/Onboarding';

let store: Record<string, unknown>;
beforeEach(() => {
  store = {};
  (globalThis as any).chrome = {
    storage: { local: {
      get: vi.fn(async () => ({ ...store })),
      set: vi.fn(async (o: Record<string, unknown>) => { Object.assign(store, o); }),
    } },
  };
  window.open = vi.fn() as any;
  vi.mocked(startTrial).mockClear();
});
afterEach(cleanup);

describe('Onboarding', () => {
  test('teste grátis em 1 clique, sem contato, e segue para o papel', async () => {
    const user = userEvent.setup();
    render(<Onboarding />);
    await user.click(await screen.findByRole('button', { name: 'Teste grátis 10 dias' }));
    expect(startTrial).toHaveBeenCalledOnce();
    expect(await screen.findByText('Este computador será:')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Gerente' })).toBeTruthy();
    expect(window.open).not.toHaveBeenCalled();
  });

  test('Comprar licença abre WhatsApp com a chave do PC', async () => {
    const user = userEvent.setup();
    render(<Onboarding />);
    await user.click(await screen.findByRole('button', { name: 'Comprar licença' }));
    expect(window.open).toHaveBeenCalledWith(expect.stringContaining('https://wa.me/5531997980757?text='), '_blank');
    expect(decodeURIComponent((window.open as any).mock.calls[0][0])).toContain('PC1-');
  });

  test('código inválido mostra o erro e não é salvo; válido é salvo e segue', async () => {
    const user = userEvent.setup();
    render(<Onboarding />);
    await user.click(await screen.findByRole('button', { name: 'Já tenho licença' }));
    await user.type(screen.getByLabelText('Código da licença'), 'xyz');
    await user.click(screen.getByRole('button', { name: 'Ativar' }));
    expect(await screen.findByText('Código de licença inválido.')).toBeTruthy();
    expect(store.license).toBeUndefined();
    await user.clear(screen.getByLabelText('Código da licença'));
    await user.type(screen.getByLabelText('Código da licença'), 'LIC1.ok.ok');
    await user.click(screen.getByRole('button', { name: 'Ativar' }));
    expect(await screen.findByText('Este computador será:')).toBeTruthy();
    expect(store.license).toBe('LIC1.ok.ok');
  });

  test('assistente grava papel, nome e termos', async () => {
    const user = userEvent.setup();
    render(<Onboarding />);
    await user.click(await screen.findByRole('button', { name: 'Teste grátis 10 dias' }));
    await user.click(await screen.findByRole('button', { name: 'Vendedor' }));
    await user.type(screen.getByLabelText('Seu nome'), 'Ana');
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    const concluir = screen.getByRole('button', { name: 'Concluir' });
    expect((concluir as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText(/pode levar ao bloqueio do número/)).toBeTruthy();
    await user.click(screen.getByLabelText('Entendi os riscos'));
    await user.click(concluir);
    expect(await screen.findByText('Tudo pronto')).toBeTruthy();
    expect(store).toMatchObject({ role: 'vendedor', userName: 'Ana', termsAccepted: true });
  });
});
