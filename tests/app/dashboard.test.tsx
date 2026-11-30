import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { db } from '../../src/crm/db';
import { Dashboard } from '../../src/app/pages/Dashboard';
import { DEFAULT_PERMS } from '../../src/sync/membership';
import type { Lead, Seller } from '../../src/shared/types';

const seller = (id: string, name: string, color: string, perms: Partial<Seller['perms']> = {}): Seller =>
  ({ id, name, color, pcId: null, absent: false, perms: { ...DEFAULT_PERMS, dashProprio: false, dashGeral: false, ...perms } });
const lead = (id: string, ownerId: string | null, at: Date): Lead => ({
  id, phone: id, name: id, ownerId, provisional: false, stage: 'atendimento', tags: [], botActive: false, noAutomation: false,
  followupAttempts: 0, followupLastAt: null, lastInboundAt: at.toISOString(), lastOutboundAt: null, firstResponseMs: 90_000, history: [],
});
const setRole = (role: string) => { (globalThis as any).chrome = { storage: { local: { get: vi.fn(async () => ({ role })) } } }; };

beforeEach(async () => {
  await db.kv.clear(); await db.leads.clear();
  const now = new Date();
  await db.leads.bulkPut([lead('a', 's2', now), lead('b', 's3', now), lead('c', null, now), lead('old', 's2', new Date(2020, 0, 1))]);
});
afterEach(cleanup);

const sellers = [seller('s2', 'Ana', '#E06C75', { dashProprio: true }), seller('s3', 'Beto', '#98C379'), seller('s4', 'Cris', '#61AFEF', { dashGeral: true })];
const put = async (sellerId: string | null) => {
  await db.kv.put({ key: 'group', value: { sellers } });
  await db.kv.put({ key: 'settings', value: { sellerId } });
};

describe('Dashboard', () => {
  test('gerente vê tudo: cartões, cor de cada vendedor e "Sem dono" em cinza', async () => {
    setRole('gerente'); await put(null);
    render(<Dashboard />);
    const g = await screen.findByRole('group', { name: 'Período' });
    expect(within(g).getByRole('button', { name: '7 dias' }).getAttribute('aria-pressed')).toBe('true');
    expect(await screen.findByText('1:30')).toBeTruthy();
    expect(screen.getByTestId('bar-Ana').getAttribute('fill')).toBe('#E06C75');
    expect(screen.getByTestId('bar-Beto').getAttribute('fill')).toBe('#98C379');
    expect(screen.getByTestId('bar-Sem dono').getAttribute('fill')).toBe('#9CA3AF');
    await userEvent.click(within(g).getByRole('button', { name: 'Hoje' }));
    expect(within(g).getByRole('button', { name: 'Hoje' }).getAttribute('aria-pressed')).toBe('true');
  });

  test('vendedor com dashProprio vê só o próprio (sem barras por vendedor)', async () => {
    setRole('vendedor'); await put('s2');
    render(<Dashboard />);
    expect(await screen.findByText('Conversas por etapa')).toBeTruthy();
    expect(screen.queryByText('Conversas por vendedor')).toBeNull();
    expect(screen.getByText('Conversas').nextElementSibling?.textContent).toBe('1');
  });

  test('vendedor com dashGeral vê o geral', async () => {
    setRole('vendedor'); await put('s4');
    render(<Dashboard />);
    expect(await screen.findByText('Conversas por vendedor')).toBeTruthy();
    expect(screen.getByText('Conversas').nextElementSibling?.textContent).toBe('3');
  });

  test('vendedor sem permissão: mensagem de acesso', async () => {
    setRole('vendedor'); await put('s3');
    render(<Dashboard />);
    expect(await screen.findByText('Você não tem acesso ao dashboard.')).toBeTruthy();
  });
});

test('cartões de follow-up', async () => {
  setRole('gerente'); await put(null);
  const at = new Date().toISOString();
  await db.leads.put({ ...lead('fu', 's2', new Date()), history: [{ at, type: 'followup_enviado' }, { at, type: 'followup_enviado' }, { at, type: 'followup_respondido' }] });
  render(<Dashboard />);
  const box = await screen.findByRole('region', { name: 'Follow-up' });
  expect(within(box).getByText('Follow-ups enviados').nextSibling!.textContent).toBe('2');
  expect(within(box).getByText('Clientes que responderam').nextSibling!.textContent).toBe('1');
  expect(within(box).getByText('Recuperados').nextSibling!.textContent).toBe('100%');
});

test('conversas por etapa na ordem e na cor do funil; conversão pelas marcas', async () => {
  setRole('gerente');
  const funnel = [
    { id: 'atendimento', name: 'Atendendo', color: '#123456', mark: 'aberto' as const },
    { id: 'ganhou', name: 'Ganhou', color: '#00AA00', mark: 'ganho' as const },
    { id: 'desistiu', name: 'Desistiu', color: '#AA0000', mark: 'perdido' as const },
  ];
  await db.kv.put({ key: 'group', value: { sellers, funnel } });
  await db.kv.put({ key: 'settings', value: { sellerId: null } });
  const now = new Date();
  await db.leads.bulkPut([{ ...lead('g1', 's2', now), stage: 'ganhou' }, { ...lead('p1', 's2', now), stage: 'desistiu' }, { ...lead('g2', 's3', now), stage: 'ganhou' }]);
  render(<Dashboard />);
  const chart = await screen.findByRole('img', { name: 'Conversas por etapa' });
  expect([...chart.querySelectorAll('rect')].map((r) => r.getAttribute('data-testid'))).toEqual(['bar-Atendendo', 'bar-Ganhou', 'bar-Desistiu']);
  expect(screen.getByTestId('bar-Ganhou').getAttribute('fill')).toBe('#00AA00');
  // a, b, c (atendimento) + 2 ganhos + 1 perdido: 2 ÷ 3.
  expect(screen.getByText('Conversão (ganhos ÷ ganhos + perdidos)').nextElementSibling?.textContent).toBe('67%');
});
