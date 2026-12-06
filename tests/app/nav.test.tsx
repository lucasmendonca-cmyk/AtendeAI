import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../../src/license/hwid', () => ({ collectHwRaw: vi.fn(async () => ({})) }));

import { App } from '../../src/app/App';

let role: string | undefined;
beforeEach(() => {
  (globalThis as any).chrome = { storage: { local: { get: vi.fn(async () => ({ role })), set: vi.fn(async () => {}) } }, runtime: { sendMessage: vi.fn(async () => ({})) } };
});
afterEach(() => { cleanup(); location.hash = ''; localStorage.clear(); });

const labels = async () => {
  const nav = await screen.findByRole('navigation', { name: 'Menu' });
  return within(nav).getAllByRole('link').map((a) => a.textContent);
};

describe('menu do AtendeAI', () => {
  test('gerente vê todas as páginas', async () => {
    role = 'gerente';
    location.hash = '#backup';
    render(<App />);
    expect(await labels()).toEqual(['Início', 'Licença', 'Fluxos', 'Funil', 'Vendedores', 'Distribuição', 'Follow-up', 'Dashboard', 'Configurações', 'Backup']);
  });

  test('vendedor vê só as próprias páginas', async () => {
    role = 'vendedor';
    location.hash = '#backup';
    render(<App />);
    expect(await labels()).toEqual(['Licença', 'Follow-up', 'Dashboard', 'Configurações', 'Backup']);
  });

  test('destaca a página atual', async () => {
    role = 'gerente';
    location.hash = '#backup';
    render(<App />);
    await labels();
    const nav = screen.getByRole('navigation', { name: 'Menu' });
    expect(within(nav).getByRole('link', { name: 'Backup' }).getAttribute('aria-current')).toBe('page');
    expect(within(nav).getByRole('link', { name: 'Fluxos' }).getAttribute('aria-current')).toBeNull();
  });

  test('gerente vê Funil; vendedor não', async () => {
    role = 'gerente';
    location.hash = '#backup';
    render(<App />);
    expect(await labels()).toContain('Funil');
    cleanup();
    role = 'vendedor';
    render(<App />);
    expect(await labels()).not.toContain('Funil');
  });

  test('menu lateral recolhe e lembra', async () => {
    role = 'gerente';
    location.hash = '#backup';
    render(<App />);
    const nav = await screen.findByRole('navigation', { name: 'Menu' });
    expect(within(nav).getByText('Dashboard').className).not.toContain('sr-only');
    await userEvent.click(screen.getByRole('button', { name: 'Recolher menu' }));
    // Recolhido: só ícones (o texto fica para leitores de tela e na dica).
    expect(within(nav).getByText('Dashboard').className).toContain('sr-only');
    expect(within(nav).getByRole('link', { name: 'Dashboard' }).getAttribute('title')).toBe('Dashboard');
    cleanup();
    render(<App />);
    const again = await screen.findByRole('navigation', { name: 'Menu' });
    expect(within(again).getByText('Dashboard').className).toContain('sr-only');
    await userEvent.click(screen.getByRole('button', { name: 'Expandir menu' }));
    expect(within(again).getByText('Dashboard').className).not.toContain('sr-only');
    cleanup();
    render(<App />);
    expect(within(await screen.findByRole('navigation', { name: 'Menu' })).getByText('Dashboard').className).not.toContain('sr-only');
  });

  test('menu lateral funciona mesmo se o localStorage falhar', async () => {
    role = 'gerente';
    location.hash = '#backup';
    const get = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('bloqueado'); });
    const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('bloqueado'); });
    render(<App />);
    await screen.findByRole('navigation', { name: 'Menu' });
    await userEvent.click(screen.getByRole('button', { name: 'Recolher menu' }));
    expect(screen.getByRole('button', { name: 'Expandir menu' })).toBeTruthy();
    get.mockRestore();
    set.mockRestore();
  });

  test('vendedor que abre #fluxos pela URL vê o aviso de página só do gerente', async () => {
    role = 'vendedor';
    location.hash = '#fluxos';
    render(<App />);
    expect((await screen.findByRole('alert')).textContent).toBe('Esta página é só para o gerente.');
  });
});
