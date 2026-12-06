import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { db } from '../../src/crm/db';
import { Followup } from '../../src/app/pages/Followup';
import { defaultCampaign } from '../../src/followup/rules';
import { loadCampaigns, saveCampaigns } from '../../src/followup/store';
import { memoryFolder } from '../../src/sync/folder';
import { listSuggestionsFor } from '../../src/sync/suggestions';
import { DEFAULT_PERMS } from '../../src/sync/membership';
import type { Lead } from '../../src/shared/types';

const TUE = new Date(2026, 11, 1, 10, 0);
const lead = (id: string, o: Partial<Lead> = {}): Lead => ({
  id, phone: id.split('@')[0], name: `Cliente ${id[0]}`, ownerId: 's2', provisional: false, stage: 'perdido', tags: [], botActive: false, noAutomation: false,
  followupAttempts: 0, followupLastAt: null, lastInboundAt: '2026-11-20T10:00:00Z', lastOutboundAt: '2026-11-21T10:00:00Z', firstResponseMs: null, history: [], ...o,
});
let store: Record<string, unknown>;
const sendMessage = vi.fn(async (_m: unknown) => ({ ok: true }));

beforeEach(async () => {
  await db.delete(); await db.open();
  store = {};
  (globalThis as any).chrome = { storage: { local: { get: vi.fn(async () => ({ ...store })) } }, runtime: { sendMessage } };
  sendMessage.mockClear();
});
afterEach(cleanup);

const opts = (f = memoryFolder()) => ({ folder: async () => f, now: () => TUE });

describe('página Follow-up', () => {
  test('até 4 mensagens: o botão Adicionar some na 4ª; salvar guarda a campanha deste PC', async () => {
    store.role = 'vendedor';
    await db.kv.put({ key: 'settings', value: { sellerId: 's2' } });
    const user = userEvent.setup();
    render(<Followup opts={opts()} />);
    await user.click(await screen.findByRole('button', { name: 'Novo follow-up' }));
    for (let i = 0; i < 4; i++) await user.click(screen.getByRole('button', { name: 'Adicionar mensagem' }));
    expect(screen.queryByRole('button', { name: 'Adicionar mensagem' })).toBeNull();
    await user.type(screen.getByLabelText('Mensagem 1'), 'Oi, ainda tem interesse?');
    await user.click(screen.getByLabelText('Ligado'));
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(await screen.findByText('Salvo.')).toBeTruthy();
    const [c] = await loadCampaigns();
    expect(c).toMatchObject({ kind: 'followup', enabled: true });
    expect(c.messages[0].text).toBe('Oi, ainda tem interesse?');
  });

  test('vendedor não edita o limite por hora (vem do gerente) nem os dias para perdido', async () => {
    store.role = 'vendedor';
    await db.kv.put({ key: 'group', value: { followupMaxPerHour: 20 } });
    await saveCampaigns([{ ...defaultCampaign('c1'), enabled: true }]);
    render(<Followup opts={opts()} />);
    expect(await screen.findByText(/definido pelo gerente/)).toBeTruthy();
    expect(screen.getByText('20')).toBeTruthy();
    expect(screen.queryByLabelText('Limite por hora')).toBeNull();
    expect(screen.queryByLabelText('Dias para virar perdido')).toBeNull();
  });

  test('comunicado ligado sem etiqueta não salva', async () => {
    store.role = 'vendedor';
    const user = userEvent.setup();
    render(<Followup opts={opts()} />);
    await user.click(await screen.findByRole('button', { name: 'Novo comunicado' }));
    await user.click(screen.getByRole('button', { name: 'Adicionar mensagem' }));
    await user.type(screen.getByLabelText('Mensagem 1'), 'Promoção!');
    await user.click(screen.getByLabelText('Ligado'));
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/etiqueta/);
    expect(await loadCampaigns()).toEqual([]);
  });

  test('fila de hoje mostra só os contatos deste PC que recebem hoje', async () => {
    store.role = 'vendedor';
    await db.kv.put({ key: 'settings', value: { sellerId: 's2' } });
    await db.leads.bulkPut([lead('a@c.us'), lead('b@c.us', { ownerId: 's3' }), lead('c@c.us', { noAutomation: true })]);
    await saveCampaigns([{ ...defaultCampaign('c1'), enabled: true, messages: [{ id: 'm', text: 'oi', attachments: [] }] }]);
    render(<Followup opts={opts()} />);
    const q = await screen.findByRole('region', { name: 'Quem recebe hoje' });
    await waitFor(() => expect(within(q).getAllByRole('listitem').map((x) => x.textContent)).toEqual(['Cliente a']));
  });

  test('gerente: limite por hora vale para todos e "Enviar como sugestão"', async () => {
    store.role = 'gerente';
    await db.kv.put({ key: 'settings', value: { sellerId: 's1' } });
    await db.kv.put({ key: 'group', value: { sellers: [{ id: 's1', name: 'Gê', color: '#000', pcId: 'p1', absent: false, perms: DEFAULT_PERMS }, { id: 's2', name: 'Ana', color: '#111', pcId: 'p2', absent: false, perms: DEFAULT_PERMS }] } });
    await saveCampaigns([{ ...defaultCampaign('c1'), name: 'Reativar', messages: [{ id: 'm', text: 'oi', attachments: [] }] }]);
    const f = memoryFolder();
    const user = userEvent.setup();
    render(<Followup opts={opts(f)} />);
    const cap = await screen.findByLabelText('Limite por hora');
    await user.clear(cap); await user.type(cap, '15');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(sendMessage).toHaveBeenCalledWith({ t: 'group:op', op: expect.objectContaining({ t: 'setFollowupCap', perHour: 15 }) }));
    await user.click(screen.getByRole('button', { name: 'Enviar como sugestão' }));
    const dlg = screen.getByRole('dialog');
    expect(within(dlg).queryByText('Gê')).toBeNull();
    await user.click(within(dlg).getByLabelText('Ana'));
    await user.click(within(dlg).getByRole('button', { name: 'Enviar sugestão' }));
    await waitFor(async () => expect((await listSuggestionsFor(f, 's2')).map((s) => s.kind)).toEqual(['followup']));
  });

  test('gerente sozinho (sem pasta): salva o limite na campanha, sem pedir ao grupo e sem erro', async () => {
    store.role = 'gerente';
    await saveCampaigns([{ ...defaultCampaign('c1'), messages: [{ id: 'm', text: 'oi', attachments: [] }] }]);
    const user = userEvent.setup();
    render(<Followup opts={{ folder: async () => null, now: () => TUE }} />);
    const cap = await screen.findByLabelText('Limite por hora');
    await user.clear(cap); await user.type(cap, '12');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(await screen.findByText('Salvo.')).toBeTruthy();
    expect(sendMessage).not.toHaveBeenCalled();
    expect((await loadCampaigns())[0].perHour).toBe(12);
  });
});

describe('funil na página Follow-up', () => {
  const funnel = [
    { id: 'novo', name: 'Novo', color: '#000000', mark: 'aberto' as const },
    { id: 'frio', name: 'Esfriou', color: '#111111', mark: 'perdido' as const },
    { id: 'atendimento', name: 'Em atendimento', color: '#222222', mark: 'aberto' as const },
    { id: 'sem_retorno', name: 'Sem retorno', color: '#333333', mark: 'perdido' as const },
  ];

  test('vendedor vê e escolhe a etapa da campanha entre as etapas do funil; salva com a etapa escolhida', async () => {
    store.role = 'vendedor';
    await db.kv.put({ key: 'settings', value: { sellerId: 's2' } });
    await db.kv.put({ key: 'group', value: { funnel, automations: { lostStageId: 'frio', exhaustedStageId: 'sem_retorno', replyStageId: 'atendimento' } } });
    await db.leads.bulkPut([lead('a@c.us', { stage: 'frio' }), lead('b@c.us', { stage: 'perdido' })]);
    await saveCampaigns([{ ...defaultCampaign('c1'), stageId: 'frio', enabled: true, messages: [{ id: 'm', text: 'oi', attachments: [] }] }]);
    const user = userEvent.setup();
    render(<Followup opts={opts()} />);
    const sel = await screen.findByLabelText('Etapa do follow-up') as HTMLSelectElement;
    expect(sel.value).toBe('frio');
    expect([...sel.options].map((o) => o.textContent)).toEqual(['Novo', 'Esfriou', 'Em atendimento', 'Sem retorno']);
    expect(screen.getByText(/contatos em “Esfriou”\. Se o cliente responder, ele volta para “Em atendimento”/)).toBeTruthy();
    const q = await screen.findByRole('region', { name: 'Quem recebe hoje' });
    await waitFor(() => expect(within(q).getAllByRole('listitem').map((x) => x.textContent)).toEqual(['Cliente a']));
    // Vendedor não mexe nas automações do gerente.
    expect(screen.queryByRole('region', { name: 'Automações do funil' })).toBeNull();
    await user.selectOptions(sel, 'novo');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(await screen.findByText('Salvo.')).toBeTruthy();
    expect((await loadCampaigns())[0].stageId).toBe('novo');
  });

  test('campanha com etapa excluída: aviso e não liga', async () => {
    store.role = 'vendedor';
    await db.kv.put({ key: 'group', value: { funnel } });
    await saveCampaigns([{ ...defaultCampaign('c1'), messages: [{ id: 'm', text: 'oi', attachments: [] }] }]); // etapa "perdido"
    const user = userEvent.setup();
    render(<Followup opts={opts()} />);
    expect((await screen.findAllByText('A etapa deste follow-up foi excluída do funil. Escolha outra etapa.')).length).toBeGreaterThan(0);
    await user.click(screen.getByLabelText('Ligado'));
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(screen.getAllByRole('alert').length).toBe(2)); // aviso da etapa + recusa ao salvar ligado
    expect((await loadCampaigns())[0].enabled).toBe(false);
  });

  test('gerente: automações do funil com aviso de etapa excluída e salvar pelo grupo', async () => {
    store.role = 'gerente';
    await db.kv.put({ key: 'group', value: { funnel, automations: { lostStageId: 'perdido', exhaustedStageId: 'sem_retorno', replyStageId: 'atendimento' } } });
    const user = userEvent.setup();
    render(<Followup opts={opts()} />);
    const box = await screen.findByRole('region', { name: 'Automações do funil' });
    expect(within(box).getByText(/“sem resposta do cliente” foi excluída/)).toBeTruthy();
    const lost = within(box).getByLabelText('Etapa quando o cliente não responde') as HTMLSelectElement;
    expect(lost.value).toBe('perdido');
    expect([...lost.options].map((o) => o.textContent)).toEqual(['Desligada', 'Etapa excluída do funil', 'Novo', 'Esfriou', 'Em atendimento', 'Sem retorno']);
    await user.selectOptions(lost, 'frio');
    await user.selectOptions(within(box).getByLabelText('Etapa quando o cliente responde'), 'novo');
    await user.click(within(box).getByRole('button', { name: 'Salvar automações' }));
    await waitFor(() => expect(sendMessage).toHaveBeenCalledWith({
      t: 'group:op', op: expect.objectContaining({ t: 'setAutomations', automations: { lostStageId: 'frio', exhaustedStageId: 'sem_retorno', replyStageId: 'novo' } }),
    }));
    expect(await within(box).findByText('Automações salvas.')).toBeTruthy();
  });
});
