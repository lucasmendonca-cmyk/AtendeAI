import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LeadCard } from '../../src/panel/LeadCard';

const lead = { id: '5531@c.us', phone: '5531', name: 'Ana', tags: [] };
vi.mock('../../src/crm/repo', () => ({
  ensureLead: vi.fn(async () => lead), addTag: vi.fn(async () => undefined), removeTag: vi.fn(), setStage: vi.fn(async () => undefined),
  addNote: vi.fn(), listNotes: vi.fn(async () => []), deleteNote: vi.fn(),
}));
import { addTag, ensureLead } from '../../src/crm/repo';

afterEach(cleanup);

describe('LeadCard', () => {
  test('só cria o contato na primeira ação', async () => {
    const onChanged = vi.fn();
    render(<LeadCard chatId="5531@c.us" name="Ana" lead={null} onChanged={onChanged} />);
    expect(ensureLead).not.toHaveBeenCalled();
    await userEvent.type(screen.getByLabelText('Nova etiqueta'), 'vip');
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar' }));
    await waitFor(() => expect(addTag).toHaveBeenCalledWith('5531@c.us', 'vip'));
    expect(ensureLead).toHaveBeenCalledWith('5531@c.us', 'Ana');
    expect(onChanged).toHaveBeenCalled();
  });
  test('somente leitura: sem formulário de etiqueta e etapa travada', () => {
    render(<LeadCard chatId="5531@c.us" name="Ana" lead={{ ...lead, ownerId: 's9', stage: 'novo', tags: ['vip'] } as any} onChanged={vi.fn()} access="ler" />);
    expect(screen.queryByLabelText('Nova etiqueta')).toBeNull();
    expect(screen.queryByLabelText('Remover etiqueta vip')).toBeNull();
    expect((screen.getByLabelText('Etapa') as HTMLSelectElement).disabled).toBe(true);
    expect(screen.getByText('Somente leitura: este contato é de outro vendedor.')).toBeTruthy();
  });
  test('sem dono: botão Pegar; ações passam pelo que o painel injeta', async () => {
    const onTake = vi.fn();
    render(<LeadCard chatId="5531@c.us" name="Ana" lead={null} onChanged={vi.fn()} access="pegar" onTake={onTake} />);
    await userEvent.click(screen.getByRole('button', { name: 'Pegar' }));
    expect(onTake).toHaveBeenCalled();
    cleanup();
    const actions = { setStage: vi.fn(async () => {}), addTag: vi.fn(async () => {}), removeTag: vi.fn(async () => {}) };
    render(<LeadCard chatId="5531@c.us" name="Ana" lead={null} onChanged={vi.fn()} actions={actions} />);
    await userEvent.selectOptions(screen.getByLabelText('Etapa'), 'aguardando');
    await waitFor(() => expect(actions.setStage).toHaveBeenCalledWith('5531@c.us', 'aguardando'));
  });
  test('lead de outro vendedor sem verOutros não aparece', () => {
    render(<LeadCard chatId="5531@c.us" name="Ana" lead={null} onChanged={vi.fn()} access={null} />);
    expect(screen.getByText('Este contato é atendido por outro vendedor.')).toBeTruthy();
  });
});

test('lista as etapas do funil do grupo, em ordem; etapa excluída aparece marcada', () => {
  const funnel = [{ id: 'k1', name: 'Entrada', color: '#111111', mark: 'aberto' as const }, { id: 'k2', name: 'Fechou', color: '#222222', mark: 'ganho' as const }];
  render(<LeadCard chatId="5531@c.us" name="Ana" lead={null} onChanged={vi.fn()} funnel={funnel} />);
  const sel = screen.getByLabelText('Etapa') as HTMLSelectElement;
  expect(sel.value).toBe('k1');
  expect([...sel.options].map((o) => o.textContent)).toEqual(['Entrada', 'Fechou']);
  cleanup();
  render(<LeadCard chatId="5531@c.us" name="Ana" lead={{ ...lead, ownerId: null, stage: 'velha', tags: [] } as any} onChanged={vi.fn()} funnel={funnel} />);
  expect([...(screen.getByLabelText('Etapa') as HTMLSelectElement).options].map((o) => o.textContent)).toEqual(['Etapa excluída', 'Entrada', 'Fechou']);
});
