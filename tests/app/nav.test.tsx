import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';

vi.mock('../../src/license/hwid', () => ({ collectHwRaw: vi.fn(async () => ({})) }));

import { App } from '../../src/app/App';

let role: string | undefined;
beforeEach(() => {
  (globalThis as any).chrome = { storage: { local: { get: vi.fn(async () => ({ role })), set: vi.fn(async () => {}) } }, runtime: { sendMessage: vi.fn(async () => ({})) } };
});
afterEach(() => { cleanup(); location.hash = ''; });

const labels = async () => {
  const nav = await screen.findByRole('navigation', { name: 'Menu' });
  return within(nav).getAllByRole('link').map((a) => a.textContent);
};

describe('menu do AtendeAI', () => {
  test('gerente vê todas as páginas', async () => {
    role = 'gerente';
    location.hash = '#backup';
    render(<App />);
    expect(await labels()).toEqual(['Início', 'Licença', 'Fluxos', 'Funil', 'Follow-up', 'Vendedores', 'Distribuição', 'Dashboard', 'Configurações', 'Backup']);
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
});
