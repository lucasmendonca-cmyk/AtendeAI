// @vitest-environment node
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { db } from '../../src/crm/db';
import { createFollowupScheduler, followupInbound, type Me } from '../../src/followup/scheduler';
import { defaultCampaign, type FollowupConfig } from '../../src/followup/rules';
import { createRunner } from '../../src/flow/runner';
import { EXAMPLE_FLOW } from '../../src/flow/schema';
import type { InboundMsg, WaCommandInput, WaResult } from '../../src/shared/messages';
import type { Lead, Settings, WeekHours } from '../../src/shared/types';
import { DEFAULT_AUTOMATIONS, DEFAULT_FUNNEL, stageRules, type GroupFunnel } from '../../src/crm/funnel';

const DAY = 86_400_000;
const TUE_10 = new Date(2026, 11, 1, 10, 0); // terça
const iso = (d: Date) => d.toISOString();
const ago = (d: Date, days: number) => new Date(d.getTime() - days * DAY).toISOString();

const lead = (id: string, o: Partial<Lead> = {}): Lead => ({
  id, phone: id.split('@')[0], name: id, ownerId: null, provisional: false, stage: 'perdido', tags: [], botActive: false, noAutomation: false,
  followupAttempts: 0, followupLastAt: null, lastInboundAt: ago(TUE_10, 10), lastOutboundAt: ago(TUE_10, 9), firstResponseMs: null, history: [], ...o,
});
const cfg = (o: Partial<FollowupConfig> = {}): FollowupConfig => ({
  ...defaultCampaign('c1'), enabled: true, messages: [{ id: 'm1', text: 'Oi, ainda tem interesse?', attachments: [] }, { id: 'm2', text: 'Posso ajudar?', attachments: [] }], ...o,
});

function setup(o: { campaigns?: FollowupConfig[]; me?: Me; clock?: { now: Date }; cap?: number; send?: (cmd: WaCommandInput) => WaResult; delay?: (ms: number) => Promise<void>; funnel?: GroupFunnel } = {}) {
  const sent: Array<{ chatId: string; text?: string; origin?: string; attachment?: unknown }> = [];
  const clock = o.clock ?? { now: TUE_10 };
  const bridge = {
    send: vi.fn(async (cmd: WaCommandInput): Promise<WaResult> => {
      if (cmd.t === 'wa:send') {
        if (o.send) { const r = o.send(cmd); if (!r.ok) return r; }
        sent.push({ chatId: cmd.chatId, text: cmd.text, origin: cmd.origin, attachment: cmd.attachment });
      }
      return { t: 'wa:result', reqId: '', ok: true };
    }),
  };
  const request = vi.fn(async (_r: unknown) => 'req');
  const changed = vi.fn();
  const delay = vi.fn(o.delay ?? (async (_ms: number) => {}));
  const sched = createFollowupScheduler({
    bridge, db, getCampaigns: async () => o.campaigns ?? [cfg()], cap: async () => o.cap, funnel: async () => o.funnel ?? null,
    me: () => o.me ?? { sellerId: null, role: 'gerente' }, now: () => clock.now, random: () => 0, delay, request, changed,
  });
  return { sched, sent, bridge, request, changed, clock, delay };
}

beforeEach(async () => { await db.delete(); await db.open(); });

test('3 tentativas e depois concluído (sem retorno)', async () => {
  await db.leads.put(lead('1@c.us'));
  const s = setup();
  for (let i = 0; i < 3; i++) {
    s.clock.now = new Date(TUE_10.getTime() + i * 7 * DAY); // terças seguidas (≥ 3 dias entre tentativas)
    await s.sched.tick();
    await s.sched.tick(); // tique repetido no mesmo dia não envia de novo
  }
  expect(s.sent).toHaveLength(3);
  expect(s.sent.every((x) => x.origin === 'bot')).toBe(true);
  let l = (await db.leads.get('1@c.us'))!;
  expect(l.followupAttempts).toBe(3);
  expect(l.stage).toBe('perdido');
  expect(l.history.filter((e) => e.type === 'followup_enviado')).toHaveLength(3);
  // Sem resposta até a data de conclusão (última tentativa + 3 dias): concluído.
  s.clock.now = new Date(TUE_10.getTime() + 14 * DAY + 2 * DAY);
  await s.sched.tick();
  expect((await db.leads.get('1@c.us'))!.stage).toBe('perdido');
  s.clock.now = new Date(TUE_10.getTime() + 14 * DAY + 3 * DAY);
  await s.sched.tick();
  l = (await db.leads.get('1@c.us'))!;
  expect(l.stage).toBe('sem_retorno');
  expect(l.history.at(-1)).toMatchObject({ type: 'etapa', from: 'perdido', to: 'sem_retorno', reason: 'Sem retorno após follow-up' });
  expect(s.sent).toHaveLength(3);
  expect(s.changed).toHaveBeenCalled();
});

test('sorteio não repete a última mensagem enviada ao lead', async () => {
  await db.leads.put(lead('1@c.us'));
  const s = setup();
  await s.sched.tick();
  s.clock.now = new Date(TUE_10.getTime() + 7 * DAY);
  await s.sched.tick();
  expect(s.sent.map((x) => x.text)).toEqual(['Oi, ainda tem interesse?', 'Posso ajudar?']);
});

test('fora do dia/janela não envia; respeita 10 por hora', async () => {
  await db.leads.bulkPut(Array.from({ length: 15 }, (_, i) => lead(`${100 + i}@c.us`)));
  const sunday = setup({ clock: { now: new Date(2026, 11, 6, 10, 0) } });
  await sunday.sched.tick();
  expect(sunday.sent).toHaveLength(0);
  const evening = setup({ clock: { now: new Date(2026, 11, 1, 18, 0) } });
  await evening.sched.tick();
  expect(evening.sent).toHaveLength(0);
  const s = setup();
  await s.sched.tick();
  expect(s.sent).toHaveLength(10);
  await s.sched.tick();
  expect(s.sent).toHaveLength(10); // mesma hora
  s.clock.now = new Date(TUE_10.getTime() + 61 * 60_000);
  await s.sched.tick();
  expect(s.sent).toHaveLength(15);
});

test('limite por hora é compartilhado entre campanhas e segue o teto do grupo', async () => {
  await db.leads.bulkPut(Array.from({ length: 6 }, (_, i) => lead(`${100 + i}@c.us`, { tags: ['vip'], stage: 'novo' })));
  await db.leads.bulkPut(Array.from({ length: 6 }, (_, i) => lead(`${200 + i}@c.us`)));
  const s = setup({ cap: 8, campaigns: [cfg({ id: 'fu' }), cfg({ id: 'com', kind: 'comunicado', tags: ['vip'], maxAttempts: 1 })] });
  await s.sched.tick();
  expect(s.sent).toHaveLength(8);
});

test('espera o intervalo aleatório entre envios, com digitando', async () => {
  await db.leads.put(lead('1@c.us'));
  const s = setup({ campaigns: [cfg({ gapSec: { min: 90, max: 300 } })] });
  await s.sched.tick();
  expect(s.delay).toHaveBeenCalledWith(90_000);
  const kinds = s.bridge.send.mock.calls.map(([c]) => (c.t === 'wa:typing' ? `typing:${c.on}` : c.t));
  expect(kinds).toEqual(['typing:true', 'wa:send', 'typing:false']);
});

test('anexos saem depois do texto', async () => {
  await db.leads.put(lead('1@c.us'));
  const blob = new Blob(['abc'], { type: 'text/plain' });
  const s = setup({ campaigns: [cfg({ messages: [{ id: 'm1', text: 'Segue', attachments: [{ id: 'a', name: 'a.txt', mime: 'text/plain', size: 3, blob }] }] })] });
  await s.sched.tick();
  expect(s.sent[0].text).toBe('Segue');
  expect(s.sent[1].attachment).toEqual({ name: 'a.txt', mime: 'text/plain', dataUrl: 'data:text/plain;base64,YWJj' });
});

describe('idempotência', () => {
  test('reenviar a mesma tentativa não duplica', async () => {
    await db.leads.bulkPut([lead('1@c.us'), lead('2@c.us')]);
    // Dois agendadores (painel recarregado / duas abas) no mesmo banco, ao mesmo tempo.
    const a = setup();
    const b = setup();
    await Promise.all([a.sched.tick(), b.sched.tick(), a.sched.tick()]);
    const all = [...a.sent, ...b.sent].map((x) => x.chatId).sort();
    expect(all).toEqual(['1@c.us', '2@c.us']);
    expect((await db.leads.get('1@c.us'))!.followupAttempts).toBe(1);
    expect(await db.sentKeys.get('fu:c1:1@c.us:1')).toBeTruthy();
  });

  test('falha certa no envio libera a chave e desfaz a tentativa; incerto conta como enviado', async () => {
    await db.leads.put(lead('1@c.us'));
    const off = setup({ send: () => ({ t: 'wa:result', reqId: '', ok: false, error: 'offline' }) });
    await off.sched.tick();
    let l = (await db.leads.get('1@c.us'))!;
    expect(l.followupAttempts).toBe(0);
    expect(l.history).toEqual([]);
    expect(await db.sentKeys.get('fu:c1:1@c.us:1')).toBeUndefined();
    const slow = setup({ send: () => ({ t: 'wa:result', reqId: '', ok: false, error: 'timeout' }) });
    await slow.sched.tick();
    l = (await db.leads.get('1@c.us'))!;
    expect(l.followupAttempts).toBe(1);
  });

  test('chave de um ciclo anterior em "perdido" não impede o novo ciclo', async () => {
    await db.sentKeys.put({ key: 'fu:c1:1@c.us:1', at: ago(TUE_10, 40) });
    await db.leads.put(lead('1@c.us', { history: [{ at: ago(TUE_10, 5), type: 'etapa', from: 'atendimento', to: 'perdido' }] }));
    const s = setup();
    await s.sched.tick();
    expect(s.sent).toHaveLength(1);
  });

  test('chave deste ciclo já reservada (queda antes de registrar): registra sem enviar', async () => {
    await db.leads.put(lead('1@c.us', { ownerId: 's2' }));
    await db.sentKeys.put({ key: 'fu:c1:1@c.us:1', at: ago(TUE_10, 0.01) });
    const s = setup({ me: { sellerId: 's2', role: 'vendedor' } });
    await s.sched.tick();
    expect(s.sent).toHaveLength(0);
    expect((await db.leads.get('1@c.us'))!.followupAttempts).toBe(1);
    expect(s.request).toHaveBeenCalledWith(expect.objectContaining({ kind: 'followup', leadId: '1@c.us', attempt: 1 }));
  });
});

test('vendedor: envia só os seus, registra aqui e pede ao gerente', async () => {
  await db.leads.bulkPut([lead('1@c.us', { ownerId: 's2' }), lead('2@c.us', { ownerId: 's3' }), lead('3@c.us')]);
  const s = setup({ me: { sellerId: 's2', role: 'vendedor' }, campaigns: [cfg({ maxAttempts: 1 })] });
  await s.sched.tick();
  expect(s.sent.map((x) => x.chatId)).toEqual(['1@c.us']);
  const l = (await db.leads.get('1@c.us'))!;
  expect(l.followupAttempts).toBe(1);
  const ev = l.history.at(-1)!;
  expect(ev).toMatchObject({ type: 'followup_enviado', campaignId: 'c1' });
  expect(ev.concludeAt).toBe(new Date(TUE_10.getTime() + 3 * DAY).toISOString());
  expect(s.request).toHaveBeenCalledWith({ kind: 'followup', leadId: '1@c.us', campaignId: 'c1', attempt: 1, sentAt: ev.at, stage: 'perdido', concludeAt: ev.concludeAt });
  expect(s.changed).not.toHaveBeenCalled();
});

test('vendedor nunca muda a etapa: marcar perdido e concluir ficam com o gerente', async () => {
  await db.leads.put(lead('1@c.us', { ownerId: 's2', stage: 'aguardando', lastInboundAt: ago(TUE_10, 10), lastOutboundAt: ago(TUE_10, 5) }));
  const v = setup({ me: { sellerId: 's2', role: 'vendedor' } });
  await v.sched.tick();
  expect((await db.leads.get('1@c.us'))!.stage).toBe('aguardando');
  const g = setup({ me: { sellerId: 's1', role: 'gerente' } });
  await g.sched.tick();
  const l = (await db.leads.get('1@c.us'))!;
  expect(l.stage).toBe('perdido');
  expect(l.history.at(-1)).toMatchObject({ type: 'etapa', from: 'aguardando', to: 'perdido' });
  expect(g.sent).toHaveLength(0); // dono é o vendedor s2
});

test('gerente conclui o lead do vendedor quando a última tentativa venceu', async () => {
  const ev = { at: ago(TUE_10, 4), type: 'followup_enviado' as const, campaignId: 'cx', concludeAt: ago(TUE_10, 1) };
  await db.leads.put(lead('1@c.us', { ownerId: 's2', followupAttempts: 3, followupLastAt: ev.at, history: [ev] }));
  const g = setup({ campaigns: [] });
  await g.sched.tick();
  expect((await db.leads.get('1@c.us'))!.stage).toBe('sem_retorno');
});

test('comunicado: uma vez por lead, sem mexer na contagem do follow-up', async () => {
  await db.leads.bulkPut([lead('1@c.us', { stage: 'novo', tags: ['vip'] }), lead('2@c.us', { stage: 'concluido', tags: ['quente'] }), lead('3@c.us', { tags: ['frio'] })]);
  const s = setup({ campaigns: [cfg({ id: 'com', kind: 'comunicado', tags: ['vip', 'quente'], maxAttempts: 1 })] });
  await s.sched.tick();
  s.clock.now = new Date(TUE_10.getTime() + 7 * DAY);
  await s.sched.tick();
  expect(s.sent.map((x) => x.chatId).sort()).toEqual(['1@c.us', '2@c.us']);
  const l = (await db.leads.get('1@c.us'))!;
  expect(l.followupAttempts).toBe(0);
  expect(l.history.filter((e) => e.type === 'comunicado_enviado')).toHaveLength(1);
});

test('cliente escreveu depois de virar perdido (antes do 1º follow-up): não recebe', async () => {
  await db.leads.put(lead('1@c.us', { lastOutboundAt: ago(TUE_10, 4), lastInboundAt: new Date(TUE_10.getTime() - 6 * 60_000).toISOString() }));
  const s = setup();
  await s.sched.tick();
  expect(s.sent).toEqual([]);
});

test('defesa extra: conversa com mensagem não lida ou atividade depois da nossa última não recebe', async () => {
  await db.leads.bulkPut([lead('1@c.us'), lead('2@c.us'), lead('3@c.us')]);
  const chats: Record<string, { lastAt: string; unread: number }> = {
    '1@c.us': { lastAt: ago(TUE_10, 9), unread: 1 },
    '2@c.us': { lastAt: ago(TUE_10, 1), unread: 0 },
    '3@c.us': { lastAt: ago(TUE_10, 9), unread: 0 },
  };
  const s = setup();
  const sched = createFollowupScheduler({
    bridge: s.bridge, db, getCampaigns: async () => [cfg()], cap: async () => undefined, me: () => ({ sellerId: null, role: 'gerente' }),
    now: () => TUE_10, random: () => 0, delay: async () => {}, request: async () => '', chat: (id) => chats[id],
  });
  await sched.tick();
  expect(s.sent.map((x) => x.chatId)).toEqual(['3@c.us']);
});

test('comunicado: cliente falou por último (sem não lida) ainda recebe; não lida bloqueia', async () => {
  await db.leads.bulkPut([lead('1@c.us', { stage: 'atendimento', tags: ['vip'] }), lead('2@c.us', { stage: 'atendimento', tags: ['vip'] })]);
  const chats: Record<string, { lastAt: string; unread: number }> = {
    '1@c.us': { lastAt: ago(TUE_10, 0.5), unread: 0 },
    '2@c.us': { lastAt: ago(TUE_10, 0.5), unread: 2 },
  };
  const s = setup();
  const sched = createFollowupScheduler({
    bridge: s.bridge, db, getCampaigns: async () => [cfg({ id: 'com', kind: 'comunicado', tags: ['vip'], maxAttempts: 1 })], cap: async () => undefined,
    me: () => ({ sellerId: null, role: 'gerente' }), now: () => TUE_10, random: () => 0, delay: async () => {}, request: async () => '', chat: (id) => chats[id],
  });
  await sched.tick();
  expect(s.sent.map((x) => x.chatId)).toEqual(['1@c.us']);
});

test('limite por hora conferido de novo na reserva: dois agendadores juntos não passam do limite', async () => {
  await db.leads.bulkPut([lead('1@c.us'), lead('2@c.us'), lead('3@c.us')]);
  const a = setup({ cap: 1 });
  const b = setup({ cap: 1 });
  await Promise.all([a.sched.tick(), b.sched.tick()]);
  expect(a.sent.length + b.sent.length).toBe(1);
});

test('"digitando" só depois do intervalo e da reserva, por 1,5 a 4 s', async () => {
  await db.leads.put(lead('1@c.us'));
  const order: string[] = [];
  const s = setup({ delay: async (ms) => { order.push(`delay:${ms}`); } });
  s.bridge.send.mockImplementation(async (cmd: WaCommandInput) => { order.push(cmd.t === 'wa:typing' ? `typing:${cmd.on}` : cmd.t); return { t: 'wa:result', reqId: '', ok: true }; });
  await s.sched.tick();
  expect(order).toEqual(['delay:90000', 'typing:true', 'delay:1500', 'wa:send', 'typing:false']);
});

test('registro sem envio reaproveita o instante da reserva original', async () => {
  const original = new Date(TUE_10.getTime() - 60_000).toISOString();
  await db.leads.put(lead('1@c.us', { ownerId: 's2' }));
  await db.sentKeys.put({ key: 'fu:c1:1@c.us:1', at: original });
  const s = setup({ me: { sellerId: 's2', role: 'vendedor' } });
  await s.sched.tick();
  expect(s.request).toHaveBeenCalledWith(expect.objectContaining({ kind: 'followup', sentAt: original }));
  expect((await db.leads.get('1@c.us'))!.followupLastAt).toBe(original);
});

test('campanha desligada ou sem mensagem não envia', async () => {
  await db.leads.put(lead('1@c.us'));
  const s = setup({ campaigns: [cfg({ enabled: false }), cfg({ id: 'c2', messages: [] })] });
  await s.sched.tick();
  expect(s.sent).toHaveLength(0);
});

describe('runner (gerente) e resposta do cliente', () => {
  const week = (v: { open: string; close: string } | null): WeekHours => ({ 0: v, 1: v, 2: v, 3: v, 4: v, 5: v, 6: v });
  const settings: Settings = {
    role: 'gerente', pcId: 'pc1', sellerId: 's1', palette: 'brisa', botEnabled: true, retornoDias: 30,
    hours: week({ open: '00:00', close: '24:00' }), awayMessage: 'Fechado', storeContent: false,
    distribution: { mode: 'manual', members: [], weights: {}, cursor: 0, assigned: {} }, managerServes: true, ai: { provider: null, keyEnc: null },
  };
  const inbound = (body: string, id = 'in1'): InboundMsg => ({ id, chatId: '1@c.us', isGroup: false, isStatus: false, fromMe: false, body, at: iso(TUE_10), senderName: 'Ana' });
  function runner(clock: { now: Date }) {
    const sent: string[] = [];
    const r = createRunner({
      bridge: { send: async (c) => { if (c.t === 'wa:send') sent.push(c.text ?? ''); return { t: 'wa:result', reqId: '', ok: true }; } },
      db, getSettings: async () => settings, getFlow: async () => EXAMPLE_FLOW, distribute: async () => {}, now: () => clock.now,
      delay: async () => {}, random: () => 0, ai: async () => '',
    });
    return { r, sent };
  }

  test('cliente respondeu: volta para atendimento com o mesmo dono e para de receber', async () => {
    await db.leads.put(lead('1@c.us', { ownerId: 's1' }));
    const clock = { now: TUE_10 };
    const s = setup({ me: { sellerId: 's1', role: 'gerente' }, clock });
    await s.sched.tick();
    expect(s.sent).toHaveLength(1);
    const { r, sent } = runner(clock);
    // Eco do follow-up enviado (origin bot): não abre sessão do bot.
    await r.onOutgoing({ chatId: '1@c.us', msgId: 'o1', fromBot: true });
    expect(await db.botSessions.get('1@c.us')).toBeUndefined();
    clock.now = new Date(TUE_10.getTime() + DAY);
    await r.onMessage(inbound('Oi, tenho sim'));
    const l = (await db.leads.get('1@c.us'))!;
    expect(l.stage).toBe('atendimento');
    expect(l.ownerId).toBe('s1');
    expect(l.followupAttempts).toBe(0);
    expect(l.history.slice(-2)).toMatchObject([
      { type: 'etapa', from: 'perdido', to: 'atendimento', reason: 'Respondeu ao follow-up' }, { type: 'followup_respondido' },
    ]);
    expect(sent).toEqual([]); // o bot não entra: o dono continua a conversa
    expect(await db.botSessions.get('1@c.us')).toBeUndefined();
    clock.now = new Date(TUE_10.getTime() + 7 * DAY);
    await s.sched.tick();
    expect(s.sent).toHaveLength(1);
  });

  test('palavra de saída no gerente: "não automatizar" e nada é enviado', async () => {
    await db.leads.put(lead('1@c.us', { ownerId: 's1' }));
    const clock = { now: TUE_10 };
    const { r, sent } = runner(clock);
    await r.onMessage(inbound('Parar'));
    expect((await db.leads.get('1@c.us'))!.noAutomation).toBe(true);
    expect(sent).toEqual([]);
    const s = setup({ me: { sellerId: 's1', role: 'gerente' }, clock });
    await s.sched.tick();
    expect(s.sent).toEqual([]);
  });
});

describe('funil configurável', () => {
  test('campanha na etapa escolhida: só os leads dela recebem', async () => {
    await db.leads.bulkPut([lead('1@c.us', { stage: 'aguardando' }), lead('2@c.us', { stage: 'perdido' })]);
    const s = setup({ campaigns: [cfg({ stageId: 'aguardando', lostAfterDays: 365 })] });
    await s.sched.tick();
    expect(s.sent.map((x) => x.chatId)).toEqual(['1@c.us']);
    expect((await db.leads.get('1@c.us'))!).toMatchObject({ stage: 'aguardando', followupAttempts: 1 });
  });

  test('etapa excluída: a campanha para e as automações ficam desligadas', async () => {
    const funnel = DEFAULT_FUNNEL.filter((x) => x.id !== 'perdido' && x.id !== 'sem_retorno');
    const ev = { at: ago(TUE_10, 4), type: 'followup_enviado' as const, campaignId: 'cx', concludeAt: ago(TUE_10, 1) };
    await db.leads.bulkPut([
      lead('1@c.us', { stage: 'aguardando', lastInboundAt: ago(TUE_10, 10), lastOutboundAt: ago(TUE_10, 5) }),
      lead('2@c.us', { stage: 'atendimento', ownerId: 's2', followupAttempts: 3, history: [ev] }),
    ]);
    const s = setup({ campaigns: [cfg()], funnel: { funnel, automations: { ...DEFAULT_AUTOMATIONS } } });
    await s.sched.tick();
    expect(s.sent).toEqual([]);
    expect((await db.leads.get('1@c.us'))!.stage).toBe('aguardando');
    expect((await db.leads.get('2@c.us'))!.stage).toBe('atendimento');
    expect(s.changed).not.toHaveBeenCalled();
  });

  test('campanha numa etapa "em aberto" faz as 3 tentativas e termina em "esgotou", sem a automação "sem resposta" tirar o lead', async () => {
    await db.leads.put(lead('1@c.us', { stage: 'aguardando' }));
    const s = setup({ campaigns: [cfg({ stageId: 'aguardando' })] }); // padrões: 3 dias para "sem resposta", 3 dias entre tentativas
    for (let i = 0; i < 3; i++) {
      s.clock.now = new Date(TUE_10.getTime() + i * 7 * DAY);
      await s.sched.tick();
      expect((await db.leads.get('1@c.us'))!).toMatchObject({ stage: 'aguardando', followupAttempts: i + 1 });
    }
    expect(s.sent).toHaveLength(3);
    s.clock.now = new Date(TUE_10.getTime() + 14 * DAY + 3 * DAY);
    await s.sched.tick();
    const l = (await db.leads.get('1@c.us'))!;
    expect(l.stage).toBe('sem_retorno');
    expect(l.history.filter((e) => e.type === 'etapa').map((e) => e.to)).toEqual(['sem_retorno']);
  });

  test('automações apontam para as etapas escolhidas pelo gerente', async () => {
    const funnel = [...DEFAULT_FUNNEL, { id: 'frio', name: 'Esfriou', color: '#000000', mark: 'perdido' as const }];
    await db.leads.put(lead('1@c.us', { ownerId: 's2', stage: 'aguardando', lastInboundAt: ago(TUE_10, 10), lastOutboundAt: ago(TUE_10, 5) }));
    const g = setup({ me: { sellerId: 's1', role: 'gerente' }, funnel: { funnel, automations: { lostStageId: 'frio', exhaustedStageId: 'concluido', replyStageId: 'novo' } } });
    await g.sched.tick();
    expect((await db.leads.get('1@c.us'))!).toMatchObject({ stage: 'frio', followupAttempts: 0 });
  });
});

describe('followupInbound (vendedor)', () => {
  const msg = (body: string, o: Partial<InboundMsg> = {}): InboundMsg => ({ id: 'i', chatId: '1@c.us', isGroup: false, isStatus: false, fromMe: false, body, at: '', senderName: '', ...o });

  test('palavra de saída: marca aqui e pede ao gerente, uma vez', async () => {
    await db.leads.put(lead('1@c.us', { ownerId: 's2' }));
    const request = vi.fn(async () => 'r');
    await followupInbound(msg('não quero mais'), { db, now: () => TUE_10, request });
    await followupInbound(msg('sair'), { db, now: () => TUE_10, request });
    expect((await db.leads.get('1@c.us'))!.noAutomation).toBe(true);
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith({ kind: 'optout', leadId: '1@c.us' });
  });

  test('resposta em lead perdido: volta ao atendimento aqui e pede "respondeu" ao gerente', async () => {
    await db.leads.put(lead('1@c.us', { ownerId: 's2', followupAttempts: 1, followupLastAt: ago(TUE_10, 4) }));
    const request = vi.fn(async (_r: unknown) => 'r');
    const at = new Date(TUE_10.getTime() - DAY);
    await followupInbound(msg('oi'), { db, now: () => at, request });
    expect(request).toHaveBeenCalledWith({ kind: 'respondeu', leadId: '1@c.us', inboundAt: at.toISOString() });
    const l = (await db.leads.get('1@c.us'))!;
    expect(l).toMatchObject({ stage: 'atendimento', ownerId: 's2', followupAttempts: 0, lastInboundAt: at.toISOString() });
    expect(l.history.slice(-2)).toMatchObject([{ type: 'etapa', reason: 'Respondeu ao follow-up' }, { type: 'followup_respondido' }]);
    const s = setup({ me: { sellerId: 's2', role: 'vendedor' } });
    await s.sched.tick();
    expect(s.sent).toEqual([]);
  });

  test('resposta em lead aberto (etapa daqui pode estar atrasada): atualiza a data e pede "respondeu"; concluído comum não pede', async () => {
    await db.leads.bulkPut([lead('1@c.us', { ownerId: 's2', stage: 'aguardando' }), lead('2@c.us', { ownerId: 's2', stage: 'concluido' })]);
    const request = vi.fn(async (_r: unknown) => 'r');
    await followupInbound(msg('oi'), { db, now: () => TUE_10, request });
    await followupInbound(msg('oi', { chatId: '2@c.us' }), { db, now: () => TUE_10, request });
    expect(request.mock.calls).toEqual([[{ kind: 'respondeu', leadId: '1@c.us', inboundAt: iso(TUE_10) }]]);
    expect((await db.leads.get('1@c.us'))).toMatchObject({ stage: 'aguardando', lastInboundAt: iso(TUE_10) });
    expect((await db.leads.get('2@c.us'))).toMatchObject({ stage: 'concluido', lastInboundAt: iso(TUE_10) });
  });

  test('resposta em etapa-alvo de campanha deste PC: volta para a etapa configurada e avisa o gerente qual era a etapa', async () => {
    await db.leads.put(lead('1@c.us', { ownerId: 's2', stage: 'aguardando' }));
    const request = vi.fn(async (_r: unknown) => 'r');
    const rules = async () => stageRules({ automations: { ...DEFAULT_AUTOMATIONS, replyStageId: 'novo' } }, ['aguardando']);
    await followupInbound(msg('oi'), { db, now: () => TUE_10, request, rules });
    expect(request).toHaveBeenCalledWith({ kind: 'respondeu', leadId: '1@c.us', inboundAt: iso(TUE_10), followupStage: 'aguardando' });
    expect((await db.leads.get('1@c.us'))!.stage).toBe('novo');
  });

  test('grupo, status e mensagem nossa são ignorados', async () => {
    await db.leads.put(lead('1@c.us'));
    const request = vi.fn(async () => 'r');
    await followupInbound(msg('sair', { fromMe: true }), { db, now: () => TUE_10, request });
    await followupInbound(msg('sair', { chatId: '1@g.us', isGroup: true }), { db, now: () => TUE_10, request });
    expect(request).not.toHaveBeenCalled();
    expect((await db.leads.get('1@c.us'))!.noAutomation).toBe(false);
  });
});
