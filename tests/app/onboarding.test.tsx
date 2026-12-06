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

vi.mock('../../src/sync/folder', async (orig) => ({ ...(await orig<typeof import('../../src/sync/folder')>()), pickFolder: vi.fn(), saveFolder: vi.fn(async () => {}) }));

import { startTrial } from '../../src/license/status';
import { pickFolder, saveFolder } from '../../src/sync/folder';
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
  vi.mocked(saveFolder).mockClear();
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

  test('sem a chave do PC (coleta falhou ou ainda não terminou), Comprar licença fica desativado', async () => {
    const { machineKeyFromRaw } = await import('../../src/license/core');
    vi.mocked(machineKeyFromRaw).mockImplementationOnce(() => Promise.reject(new Error('sem hw')));
    render(<Onboarding />);
    const btn = await screen.findByRole('button', { name: 'Comprar licença' });
    await new Promise((r) => setTimeout(r, 20));
    expect((btn as HTMLButtonElement).disabled).toBe(true);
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
    expect(await screen.findByText('Escolha a pasta de trabalho')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Escolher depois' }));
    const concluir = screen.getByRole('button', { name: 'Concluir' });
    expect((concluir as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText(/pode levar ao bloqueio do número/)).toBeTruthy();
    await user.click(screen.getByLabelText('Entendi os riscos'));
    await user.click(concluir);
    expect(await screen.findByText('Tudo pronto')).toBeTruthy();
    expect(store).toMatchObject({ role: 'vendedor', userName: 'Ana', termsAccepted: true });
  });

  async function toFolderStep(user: ReturnType<typeof userEvent.setup>, role: 'Gerente' | 'Vendedor') {
    await user.click(await screen.findByRole('button', { name: 'Teste grátis 10 dias' }));
    await user.click(await screen.findByRole('button', { name: role }));
    await user.type(screen.getByLabelText('Seu nome'), 'Ana');
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
  }

  test('vendedor em pasta não preparada vê o erro e não avança com a pasta', async () => {
    const user = userEvent.setup();
    vi.mocked(pickFolder).mockResolvedValue(emptyHandle() as any);
    render(<Onboarding />);
    await toFolderStep(user, 'Vendedor');
    await user.click(screen.getByRole('button', { name: 'Escolher pasta' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Esta pasta ainda não foi preparada pelo gerente.');
    expect((screen.getByRole('button', { name: 'Continuar' }) as HTMLButtonElement).disabled).toBe(true);
    expect(saveFolder).not.toHaveBeenCalled();
  });

  test('gerente escolhendo pasta existente vê a empresa', async () => {
    const user = userEvent.setup();
    const h = emptyHandle();
    await h.seed('atendeai.json', JSON.stringify({ format: 1, company: 'Loja Velha' }));
    vi.mocked(pickFolder).mockResolvedValue(h as any);
    render(<Onboarding />);
    await toFolderStep(user, 'Gerente');
    await user.type(screen.getByLabelText('Nome da empresa'), 'Outra');
    await user.click(screen.getByRole('button', { name: 'Escolher pasta' }));
    expect(await screen.findByText('Pasta existente conectada (empresa: Loja Velha)')).toBeTruthy();
  });

  test('gerente prepara a pasta (atendeai.json) e o teste é gravado nela', async () => {
    const user = userEvent.setup();
    const h = emptyHandle();
    vi.mocked(pickFolder).mockResolvedValue(h as any);
    render(<Onboarding />);
    await toFolderStep(user, 'Gerente');
    expect((screen.getByRole('button', { name: 'Escolher pasta' }) as HTMLButtonElement).disabled).toBe(true);
    await user.type(screen.getByLabelText('Nome da empresa'), 'Loja');
    await user.click(screen.getByRole('button', { name: 'Escolher pasta' }));
    expect(await screen.findByText('Pasta pronta: pasta-x')).toBeTruthy();
    expect(JSON.parse(await h.texts('atendeai.json'))).toMatchObject({ format: 1, company: 'Loja' });
    expect(vi.mocked(startTrial)).toHaveBeenCalledTimes(2);
    expect(vi.mocked(startTrial).mock.calls[1][0]).toMatchObject({ readFolder: expect.any(Function), writeFolder: expect.any(Function) });
    expect(saveFolder).toHaveBeenCalledWith(h);
    expect(typeof store.pcId).toBe('string');
  });
});

/** Pasta falsa mínima (um nível de diretório) para o Onboarding. */
function emptyHandle() {
  const dirs = new Map<string, any>();
  const files = new Map<string, string>();
  const mk = (): any => ({
    kind: 'directory', name: 'pasta-x',
    async getDirectoryHandle(n: string, o?: any) { if (!dirs.has(n)) { if (!o?.create) throw Object.assign(new Error(n), { name: 'NotFoundError' }); dirs.set(n, mk()); } return dirs.get(n); },
    async getFileHandle(n: string, o?: any) {
      if (!files.has(n)) { if (!o?.create) throw Object.assign(new Error(n), { name: 'NotFoundError' }); files.set(n, ''); }
      return { async getFile() { return new Blob([files.get(n)!]); }, async createWritable() { return { async write(d: string) { files.set(n, d); }, async close() {} }; } };
    },
    async removeEntry(n: string) { files.delete(n); },
    async *entries() { for (const k of files.keys()) yield [k, {}]; },
    async texts(n: string) { return files.get(n)!; },
    async seed(n: string, t: string) { files.set(n, t); },
  });
  return mk();
}
