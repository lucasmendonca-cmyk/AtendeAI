import 'fake-indexeddb/auto';
import { AtendeAIDb } from '../../src/crm/db';
import { createSyncClient, type SyncClient } from '../../src/sync/client';
import type { GroupOp } from '../../src/sync/manage';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../../src/license/hwid', () => ({ collectHwRaw: vi.fn(async () => ({})) }));

import { Funil } from '../../src/app/pages/Funil';
import { funnelOf } from '../../src/crm/funnel';
import { memoryFolder, type FolderLike } from '../../src/sync/folder';
import { initFolder, readGroup, writeGroup, type GroupState, type SharedLead } from '../../src/sync/protocol';

const GPC = '00000000-0000-4000-8000-000000000001';
const L1 = '5531900000001@c.us';
const lead = (id: string, stage: string): SharedLead => ({
  id, phone: id.split('@')[0], name: 'Cli', ownerId: null, provisional: false, stage, tags: [], noAutomation: false,
  followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [],
});

async function setup(patch: (g: GroupState) => void = () => {}): Promise<FolderLike> {
  const f = memoryFolder();
  await initFolder(f, 'Loja', GPC);
  const g = (await readGroup(f))!;
  g.sellers = [{ id: 'sg', name: 'Lia', color: '#000000', pcId: GPC, absent: false, perms: {} as never }];
  g.pcs[GPC] = { ...g.pcs[GPC], sellerId: 'sg' };
  g.leads = { [L1]: lead(L1, 'aguardando') };
  patch(g);
  await writeGroup(f, g);
  await startPanel(f);
  return f;
}

/** Painel do gerente no WhatsApp Web (o único que grava o estado.json); a página envia as edições a ele. */
const pdb = new AtendeAIDb('AtendeAI-funil-painel');
const panels = new Map<FolderLike, SyncClient>();
async function startPanel(f: FolderLike) {
  const c = createSyncClient({ folder: async () => f, role: 'gerente', pcId: GPC, sellerId: null, intervalMs: 3000, now: () => new Date(), db: pdb, userName: async () => 'Lia', onState() {}, onStatus() {} });
  await c.tick();
  panels.set(f, c);
}
const sendToPanel = (f: FolderLike) => (op: GroupOp) => panels.get(f)!.applyOp(op);
const opts = (f: FolderLike) => ({ opts: { folder: async () => f, selfLicense: async () => null, pollMs: 60_000, send: sendToPanel(f) } });
const stages = async (f: FolderLike) => funnelOf(await readGroup(f));

beforeEach(async () => {
  await Promise.all([pdb.leads.clear(), pdb.kv.clear(), pdb.outbox.clear()]);
  (globalThis as any).chrome = { storage: { local: { get: vi.fn(async () => ({ pcId: GPC, userName: 'Lia', role: 'gerente' })), set: vi.fn(async () => {}) } } };
});
afterEach(cleanup);

describe('página Funil', () => {
  test('lista as 6 etapas padrão com a contagem e a etapa de entrada', async () => {
    const f = await setup();
    render(<Funil {...opts(f)} />);
    const list = await screen.findByRole('region', { name: 'Etapas' });
    const items = within(list).getAllByRole('listitem');
    expect(items.map((li) => (within(li).getByRole('textbox') as HTMLInputElement).value))
      .toEqual(['Novo', 'Em atendimento', 'Aguardando', 'Perdido', 'Sem retorno', 'Concluído']);
    expect(within(items[0]).getByText(/contatos novos entram aqui/)).toBeTruthy();
    expect(within(items[2]).getByText(/1 contato/)).toBeTruthy();
    expect((screen.getByLabelText('Marca da etapa Concluído') as HTMLSelectElement).value).toBe('ganho');
    expect((screen.getByRole('button', { name: 'Subir Novo' }) as HTMLButtonElement).disabled).toBe(true);
  });

  test('adicionar, renomear, recolorir, trocar a marca e reordenar', async () => {
    const f = await setup();
    const user = userEvent.setup();
    render(<Funil {...opts(f)} />);
    await user.click(await screen.findByRole('button', { name: 'Adicionar etapa' }));
    const dlg = await screen.findByRole('dialog');
    await user.type(within(dlg).getByLabelText('Nome'), 'Proposta');
    await user.selectOptions(within(dlg).getByLabelText('Marca (para o Dashboard)'), 'aberto');
    await user.click(within(dlg).getByRole('button', { name: 'Adicionar' }));
    await waitFor(async () => expect((await stages(f)).map((s) => s.name)).toContain('Proposta'));
    const added = (await stages(f)).at(-1)!;
    expect(added.id).toMatch(/^[a-z0-9]{8}$/);

    const name = await screen.findByLabelText('Nome da etapa Proposta');
    await user.clear(name); await user.type(name, 'Proposta enviada{Enter}');
    await waitFor(async () => expect((await stages(f)).at(-1)!.name).toBe('Proposta enviada'));

    const color = await screen.findByLabelText('Cor da etapa Proposta enviada');
    fireEvent.change(color, { target: { value: '#112233' } });
    fireEvent.blur(color);
    await waitFor(async () => expect((await stages(f)).at(-1)!.color).toBe('#112233'));

    await user.selectOptions(screen.getByLabelText('Marca da etapa Proposta enviada'), 'ganho');
    await waitFor(async () => expect((await stages(f)).at(-1)!.mark).toBe('ganho'));

    await user.click(screen.getByRole('button', { name: 'Subir Proposta enviada' }));
    await waitFor(async () => expect((await stages(f)).map((s) => s.id).slice(-2)).toEqual([added.id, 'concluido']));
  });

  test('excluir etapa com contatos pede o destino e move os contatos', async () => {
    const f = await setup();
    const user = userEvent.setup();
    render(<Funil {...opts(f)} />);
    await user.click(await screen.findByRole('button', { name: 'Excluir Aguardando' }));
    const dlg = await screen.findByRole('dialog');
    expect(within(dlg).getByText('Para qual etapa vai o 1 contato desta etapa?')).toBeTruthy();
    const ok = within(dlg).getByRole('button', { name: 'Excluir etapa' }) as HTMLButtonElement;
    expect(ok.disabled).toBe(true);
    await user.click(within(dlg).getByLabelText('Perdido'));
    await user.click(ok);
    await waitFor(async () => expect((await stages(f)).map((s) => s.id)).not.toContain('aguardando'));
    const l = (await readGroup(f))!.leads[L1];
    expect(l.stage).toBe('perdido');
    expect(l.history.at(-1)).toMatchObject({ type: 'etapa', from: 'aguardando', to: 'perdido', reason: 'Etapa excluída' });
  });

  test('etapa vazia sai sem destino; automação apontando para etapa excluída mostra aviso', async () => {
    const f = await setup();
    const user = userEvent.setup();
    render(<Funil {...opts(f)} />);
    await user.click(await screen.findByRole('button', { name: 'Excluir Sem retorno' }));
    const dlg = await screen.findByRole('dialog');
    expect(within(dlg).getByText('Esta etapa não tem contatos.')).toBeTruthy();
    await user.click(within(dlg).getByRole('button', { name: 'Excluir etapa' }));
    await waitFor(async () => expect((await stages(f)).map((s) => s.id)).not.toContain('sem_retorno'));
    expect(await screen.findByText(/“esgotou as tentativas” foi excluída/)).toBeTruthy();
  });

  test('a última etapa não pode ser excluída', async () => {
    const f = await setup((g) => { g.funnel = [{ id: 'so', name: 'Única', color: '#000000', mark: 'aberto' }]; g.leads = {}; });
    render(<Funil {...opts(f)} />);
    expect(((await screen.findByRole('button', { name: 'Excluir Única' })) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText('O funil precisa ter pelo menos uma etapa.')).toBeTruthy();
  });
});
