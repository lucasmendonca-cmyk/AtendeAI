import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../../src/app/flow/Canvas', () => ({ Canvas: () => <div data-testid="canvas" /> }));

import { db } from '../../src/crm/db';
import { EXAMPLE_FLOW } from '../../src/flow/schema';
import { Fluxos } from '../../src/app/pages/Fluxos';
import { Inspector } from '../../src/app/flow/Inspector';

function setRole(role: string | undefined) {
  (globalThis as any).chrome = { storage: { local: { get: vi.fn(async () => (role ? { role } : {})) } } };
}

beforeEach(async () => { await db.kv.clear(); setRole('gerente'); });
afterEach(cleanup);

describe('Fluxos', () => {
  test('vendedor não edita fluxos', async () => {
    setRole('vendedor');
    render(<Fluxos />);
    expect(await screen.findByText('Somente o gerente pode editar fluxos.')).toBeTruthy();
    expect(screen.queryByTestId('canvas')).toBeNull();
  });

  test('Ativar bloqueado com bloco órfão e mostra "1 bloco solto"', async () => {
    const orphan = { ...EXAMPLE_FLOW, blocks: [...EXAMPLE_FLOW.blocks, { id: 'x', position: { x: 0, y: 0 }, type: 'conclusao' as const }] };
    await db.kv.put({ key: 'flow:draft', value: orphan });
    render(<Fluxos />);
    expect(await screen.findByText(/1 bloco solto/)).toBeTruthy();
    const btn = screen.getByRole('button', { name: 'Ativar fluxo' }) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    expect(btn.parentElement?.getAttribute('title')).toMatch(/Corrija/);
  });

  test('plural: 2 blocos soltos', async () => {
    const o = (id: string) => ({ id, position: { x: 0, y: 0 }, type: 'conclusao' as const });
    await db.kv.put({ key: 'flow:draft', value: { ...EXAMPLE_FLOW, blocks: [...EXAMPLE_FLOW.blocks, o('x'), o('y')] } });
    render(<Fluxos />);
    expect(await screen.findByText(/2 blocos soltos/)).toBeTruthy();
  });

  test('fluxo válido: Ativar grava flow:active; interruptor mescla em settings', async () => {
    const user = userEvent.setup();
    await db.kv.put({ key: 'settings', value: { palette: 'sálvia', botEnabled: false } });
    render(<Fluxos />);
    await user.click(await screen.findByRole('button', { name: 'Carregar exemplo' }));
    const btn = screen.getByRole('button', { name: 'Ativar fluxo' }) as HTMLButtonElement;
    await waitFor(() => expect(btn.disabled).toBe(false));
    await user.click(btn);
    await waitFor(async () => expect((await db.kv.get('flow:active'))?.value).toMatchObject({ id: EXAMPLE_FLOW.id, name: 'Exemplo' }));
    expect((await db.kv.get('flow:draft'))?.value).toMatchObject({ id: EXAMPLE_FLOW.id });
    await user.click(screen.getByRole('switch', { name: 'Bot ligado' }));
    await waitFor(async () => expect((await db.kv.get('settings'))?.value).toEqual({ palette: 'sálvia', botEnabled: true }));
  });

  test('bot começa desligado', async () => {
    render(<Fluxos />);
    expect(((await screen.findByRole('switch', { name: 'Bot ligado' })) as HTMLInputElement).checked).toBe(false);
  });
});

test('ação "mudar a etapa" lista o funil do grupo; etapa excluída impede ativar', async () => {
  const funnel = [{ id: 'k1', name: 'Entrada', color: '#111111', mark: 'aberto' as const }, { id: 'k2', name: 'Fechou', color: '#222222', mark: 'ganho' as const }];
  await db.kv.put({ key: 'group', value: { funnel } });
  const acao = { id: 'a', position: { x: 0, y: 0 }, type: 'acao' as const, action: 'etapa' as const, value: 'perdido', next: 'b1' };
  await db.kv.put({ key: 'flow:draft', value: { ...EXAMPLE_FLOW, startId: 'a', blocks: [acao, ...EXAMPLE_FLOW.blocks] } });
  render(<Fluxos />);
  expect(await screen.findByText(/etapa que não existe no funil/)).toBeTruthy();
  expect((screen.getByRole('button', { name: 'Ativar fluxo' }) as HTMLButtonElement).disabled).toBe(true);
  cleanup();
  render(<Inspector block={acao} isStart funnel={funnel} onChange={() => {}} onSetStart={() => {}} onDelete={() => {}} />);
  const sel = screen.getByLabelText('Etapa') as HTMLSelectElement;
  expect([...sel.options].map((o) => o.textContent)).toEqual(['Escolha...', 'Etapa excluída do funil', 'Entrada', 'Fechou']);
  expect(screen.getByRole('alert').textContent).toMatch(/excluída do funil/);
});
