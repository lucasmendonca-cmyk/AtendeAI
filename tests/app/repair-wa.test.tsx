import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../../src/sync/folder', async (orig) => ({ ...(await orig<typeof import('../../src/sync/folder')>()), getSavedFolder: vi.fn(async () => null) }));

import { Config } from '../../src/app/pages/Config';
import { REPAIR_CONFIRM, REPAIR_DENIED, REPAIR_DONE } from '../../src/app/repairWa';
import { buildManifest } from '../../manifest.config';
import { db } from '../../src/crm/db';

let role: string;
const request = vi.fn(async (_: unknown) => true);
const remove = vi.fn(async (_o: unknown, _t: unknown) => {});
const query = vi.fn(async (_: unknown) => [{ id: 7 }, { id: 9 }] as { id?: number }[]);
const reload = vi.fn(async (_: number) => {});
const create = vi.fn(async (_: unknown) => ({}));
const storageWrites = vi.fn();

beforeEach(async () => {
  await db.delete(); await db.open();
  role = 'vendedor';
  (globalThis as any).chrome = {
    storage: { local: { get: vi.fn(async () => ({ role })), set: storageWrites, remove: storageWrites, clear: storageWrites } },
    permissions: { request },
    browsingData: { remove },
    tabs: { query, reload, create },
  };
  for (const f of [request, remove, query, reload, create, storageWrites]) f.mockClear();
  request.mockResolvedValue(true);
  query.mockResolvedValue([{ id: 7 }, { id: 9 }]);
});
afterEach(cleanup);

async function openConfirm() {
  const user = userEvent.setup();
  render(<Config />);
  const section = await screen.findByRole('region', { name: 'Solução de problemas' });
  await user.click(within(section).getByRole('button', { name: 'Reparar WhatsApp Web' }));
  const dlg = await screen.findByRole('dialog');
  expect(dlg.textContent).toContain(REPAIR_CONFIRM);
  return { user, dlg };
}

describe('Reparar WhatsApp Web', () => {
  test('aparece para gerente e vendedor, com o texto de confirmação pedido', async () => {
    expect(REPAIR_CONFIRM).toBe('Isso desconecta o WhatsApp deste computador e você vai precisar ler o QR code de novo. Seus dados do AtendeAI (leads, anotações, respostas rápidas) não são apagados.');
    await openConfirm();
    cleanup();
    role = 'gerente';
    render(<Config />);
    expect(await screen.findByRole('button', { name: 'Reparar WhatsApp Web' })).toBeTruthy();
  });

  test('Cancelar não muda nada', async () => {
    const { user, dlg } = await openConfirm();
    await user.click(within(dlg).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(request).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
  });

  test('permissão negada: não apaga nada e mostra o passo a passo manual', async () => {
    request.mockResolvedValue(false);
    const { user, dlg } = await openConfirm();
    await user.click(within(dlg).getByRole('button', { name: 'Reparar' }));
    expect((await screen.findByRole('alert')).textContent).toContain(REPAIR_DENIED);
    expect(screen.getByText(/chrome:\/\/settings\/content\/all/)).toBeTruthy();
    expect(request).toHaveBeenCalledWith({ permissions: ['browsingData'] });
    expect(remove).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
  });

  test('confirmar: limpa só os dados de web.whatsapp.com e recarrega as abas abertas', async () => {
    const { user, dlg } = await openConfirm();
    await user.click(within(dlg).getByRole('button', { name: 'Reparar' }));
    expect((await screen.findByRole('status')).textContent).toBe(REPAIR_DONE);
    expect(REPAIR_DONE).toBe('Pronto. Leia o QR code no WhatsApp Web para conectar de novo.');
    expect(remove).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledWith(
      { origins: ['https://web.whatsapp.com'] },
      { cacheStorage: true, indexedDB: true, localStorage: true, serviceWorkers: true, cookies: true },
    );
    expect(query).toHaveBeenCalledWith({ url: 'https://web.whatsapp.com/*' });
    expect(reload.mock.calls.map((c) => c[0])).toEqual([7, 9]);
    expect(create).not.toHaveBeenCalled();
    expect(storageWrites).not.toHaveBeenCalled();
    expect(remove.mock.invocationCallOrder[0]).toBeLessThan(reload.mock.invocationCallOrder[0]);
  });

  test('sem aba do WhatsApp Web aberta (ou consulta falhou): abre uma nova', async () => {
    query.mockResolvedValue([]);
    const { user, dlg } = await openConfirm();
    await user.click(within(dlg).getByRole('button', { name: 'Reparar' }));
    await screen.findByRole('status');
    expect(create).toHaveBeenCalledWith({ url: 'https://web.whatsapp.com' });
  });
});

test('manifest: browsingData só nas permissões opcionais', () => {
  for (const store of [true, false]) {
    const m = buildManifest('1.0.0', { store });
    expect(m.optional_permissions).toEqual(['browsingData']);
    expect(m.permissions).not.toContain('browsingData');
  }
});
