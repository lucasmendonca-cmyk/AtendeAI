import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

vi.mock('../../src/license/hwid', () => ({ collectHwRaw: vi.fn(async () => ({ cpu: 'a', board: 'b', disk: 'c', guid: 'd' })) }));
vi.mock('../../src/license/core', async (orig) => ({
  ...(await orig<typeof import('../../src/license/core')>()),
  machineKeyFromRaw: vi.fn(async () => 'PC1-ABCD-EFGH'),
}));

import { machineKeyFromRaw } from '../../src/license/core';
import { Licenca } from '../../src/app/pages/Licenca';

beforeEach(() => {
  (globalThis as any).chrome = { storage: { local: { get: vi.fn(async () => ({ role: 'vendedor' })), set: vi.fn(async () => {}) } } };
  window.open = vi.fn() as any;
});
afterEach(cleanup);

test('Renovar fica desativado enquanto não há chave do PC; com a chave, abre o WhatsApp com ela', async () => {
  vi.mocked(machineKeyFromRaw).mockImplementationOnce(() => Promise.reject(new Error('sem hw')));
  render(<Licenca />);
  const btn = await screen.findByRole('button', { name: 'Renovar' });
  await new Promise((r) => setTimeout(r, 20));
  expect((btn as HTMLButtonElement).disabled).toBe(true);
  cleanup();

  render(<Licenca />);
  const ok = await screen.findByRole('button', { name: 'Renovar' });
  await vi.waitFor(() => expect((ok as HTMLButtonElement).disabled).toBe(false));
  ok.click();
  expect(decodeURIComponent((window.open as any).mock.calls[0][0])).toContain('PC1-ABCD-EFGH');
});
