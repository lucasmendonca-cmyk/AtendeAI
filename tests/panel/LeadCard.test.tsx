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
});
