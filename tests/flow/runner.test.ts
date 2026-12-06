// @vitest-environment node
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { db as appDb } from '../../src/crm/db';
import { upsertLead } from '../../src/crm/repo';
import { EXAMPLE_FLOW, type Flow } from '../../src/flow/schema';
import { createRunner } from '../../src/flow/runner';
import type { InboundMsg, WaCommandInput, WaResult } from '../../src/shared/messages';
import type { Settings, WeekHours } from '../../src/shared/types';

const CHAT = '5531988887777@c.us';
const ex3 = EXAMPLE_FLOW;
const P = { x: 0, y: 0 };
const NOW = new Date(2026, 10, 30, 10, 0); // segunda, 10:00
const week = (v: { open: string; close: string } | null): WeekHours => ({ 0: v, 1: v, 2: v, 3: v, 4: v, 5: v, 6: v });

function defaults(): Settings {
  return {
    role: 'gerente', pcId: 'pc1', sellerId: null, palette: 'brisa', botEnabled: false, retornoDias: 30,
    hours: week({ open: '00:00', close: '24:00' }), awayMessage: 'Estamos fechados. Voltamos logo!', storeContent: false,
    distribution: { mode: 'manual', members: [], weights: {}, cursor: 0, assigned: {} },
    managerServes: true, ai: { provider: null, keyEnc: null },
  };
}
const m = (p: Partial<InboundMsg> = {}): InboundMsg => ({
  id: 'x', chatId: CHAT, isGroup: false, isStatus: false, fromMe: false, body: 'oi', at: NOW.toISOString(), senderName: '', ...p,
});

interface SetupOpts {
  db?: typeof appDb;
  settings?: Partial<Settings>;
  clock?: { now: Date };
  ai?: (prompt: string, input: string) => Promise<string>;
  send?: (cmd: WaCommandInput) => Promise<WaResult>;
  flow?: Flow | null;
}

function setup(flow: Flow | null, o: SetupOpts = {}) {
  const sent: { chatId: string; text?: string }[] = [];
  const calls: string[] = [];
  const clock = o.clock ?? { now: NOW };
  const bridge = {
    send: vi.fn(async (cmd: WaCommandInput): Promise<WaResult> => {
      if (cmd.t === 'wa:typing') { calls.push(`typing:${cmd.on}`); return { t: 'wa:result', reqId: '', ok: true }; }
      if (cmd.t === 'wa:send') {
        calls.push('send');
        if (o.send) return o.send(cmd);
        sent.push({ chatId: cmd.chatId, text: cmd.text });
        return { t: 'wa:result', reqId: '', ok: true, msgId: `m${sent.length}` };
      }
      return { t: 'wa:result', reqId: '', ok: true };
    }),
  };
  const distribute = vi.fn(async (_leadId: string, _reason: string) => {});
  const delay = vi.fn(async (ms: number) => { calls.push(`delay:${ms}`); });
  const ai = vi.fn(o.ai ?? (async () => ''));
  const db = o.db ?? appDb;
  const runner = createRunner({
    bridge, db, getSettings: async () => ({ ...defaults(), botEnabled: true, ...o.settings }), getFlow: async () => flow,
    distribute, now: () => clock.now, delay, random: () => 0, ai,
  });
  return { runner, sent, calls, distribute, delay, ai, db, bridge, clock };
}

beforeEach(async () => {
  await appDb.delete();
  await appDb.open();
});
afterEach(() => vi.restoreAllMocks());

test('3 mensagens em 2s: 1 resposta por passo', async () => {
  const { runner, sent } = setup(ex3);
  await Promise.all([runner.onMessage(m({ id: 'a' })), runner.onMessage(m({ id: 'b' })), runner.onMessage(m({ id: 'c' }))]);
  expect(sent.map(x => x.text)).toEqual(['Olá, !', '1 Preços 2 Atendente']);
});

test('recarregar no meio do fluxo não reenvia e continua do ponto', async () => {
  const a = setup(ex3); await a.runner.onMessage(m({ id: 'a' }));
  const b = setup(ex3, { db: a.db }); // mesmo IndexedDB, runner novo
  await b.runner.onMessage(m({ id: 'a' }));   // mesmo evento reentregue
  expect(b.sent).toEqual([]);
  await b.runner.onMessage(m({ id: 'd', body: '1' }));
  expect(b.sent.map(x => x.text)).toEqual(['Tabela: ...']);
  expect((await appDb.leads.get(CHAT))!.stage).toBe('concluido');
});

test('humano digitou → bot sai e registra', async () => {
  const { runner, sent, db } = setup(ex3); await runner.onMessage(m({ id: 'a' }));
  await runner.onOutgoing({ chatId: CHAT, msgId: 'h1', fromBot: false });
  await runner.onMessage(m({ id: 'e', body: '1' }));
  expect(sent).toHaveLength(2);
  const lead = (await db.leads.get(CHAT))!;
  expect(lead.history.at(-1)!.type).toBe('bot_saiu');
  expect(lead.botActive).toBe(false);
  expect((await db.botSessions.get(CHAT))!.done).toBe(true);
});

test('humano digita enquanto o bot espera: o bot não envia o resto', async () => {
  let runnerRef: ReturnType<typeof setup>['runner'];
  let outgoing: Promise<void> | undefined;
  const s = setup(ex3);
  runnerRef = s.runner;
  s.delay.mockImplementation(async () => {
    if (!outgoing) outgoing = runnerRef.onOutgoing({ chatId: CHAT, msgId: 'h1', fromBot: false });
  });
  await s.runner.onMessage(m({ id: 'a' }));
  await outgoing;
  expect(s.sent).toEqual([]);
  expect((await appDb.leads.get(CHAT))!.history.at(-1)!.type).toBe('bot_saiu');
  expect(await appDb.sentKeys.count()).toBe(0);
});

test('transferência registra motivo e bloco e chama distribute', async () => {
  const { runner, distribute, db } = setup(ex3); await runner.onMessage(m({ id: 'a' })); await runner.onMessage(m({ id: 'f', body: '2' }));
  expect(distribute).toHaveBeenCalledWith(CHAT, 'Pediu atendente');
  const lead = (await db.leads.get(CHAT))!;
  expect(lead.history).toContainEqual(expect.objectContaining({ type: 'bot_transferiu', reason: 'Pediu atendente', blockId: 'b4' }));
  expect(lead.stage).toBe('atendimento');
  expect(lead.botActive).toBe(false);
});

test('fora do horário: ausência uma vez', async () => {
  const closed = { hours: { ...week({ open: '09:00', close: '17:00' }) } };
  const clock = { now: new Date(2026, 10, 30, 20, 0) };
  const { runner, sent, db } = setup(ex3, { settings: closed, clock });
  await runner.onMessage(m({ id: 'a' }));
  clock.now = new Date(2026, 10, 30, 21, 0);
  await runner.onMessage(m({ id: 'b' }));
  expect(sent.map(x => x.text)).toEqual(['Estamos fechados. Voltamos logo!']);
  expect(await db.botSessions.count()).toBe(0);
  expect(await db.kv.get(`away:${CHAT}:2026-12-01`)).toBeTruthy();
});

test('fora do horário: mesmo período não repete ausência, nem com runner novo', async () => {
  const closed = { hours: { ...week({ open: '09:00', close: '17:00' }) }, retornoDias: 0 };
  const clock = { now: new Date(2026, 10, 30, 20, 0) };
  const a = setup(ex3, { settings: closed, clock });
  await a.runner.onMessage(m({ id: 'a' }));
  const b = setup(ex3, { settings: closed, clock });
  clock.now = new Date(2026, 10, 30, 23, 0);
  await b.runner.onMessage(m({ id: 'b' }));
  expect([...a.sent, ...b.sent]).toHaveLength(1);
});

test('antes de cada envio: digitando, espera 1500 + random*2500, envia, para de digitar', async () => {
  const s = setup(ex3);
  await s.runner.onMessage(m({ id: 'a' }));
  expect(s.calls).toEqual(['typing:true', 'delay:1500', 'send', 'typing:false', 'typing:true', 'delay:1500', 'send', 'typing:false']);
});

test('idempotência: chave gravada antes; falha de envio apaga a chave e registra o erro', async () => {
  const err = vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const s = setup(ex3, { send: async () => ({ t: 'wa:result', reqId: '', ok: false, error: 'offline' }) });
  await s.runner.onMessage(m({ id: 'a' }));
  expect(await appDb.sentKeys.count()).toBe(0);
  expect(err).toHaveBeenCalledWith('[AtendeAI] Falha ao enviar mensagem do bot', { error: 'offline' });

  const ok = setup(ex3);
  await ok.runner.onMessage(m({ id: 'a2', chatId: '5531977776666@c.us' }));
  expect((await appDb.sentKeys.toArray()).map(k => k.key).sort()).toEqual(['5531977776666@c.us:0:b1:0', '5531977776666@c.us:0:b2:0']);
});

test('chave existente não reenvia', async () => {
  await appDb.sentKeys.put({ key: `${CHAT}:0:b1:0` });
  const s = setup(ex3);
  await s.runner.onMessage(m({ id: 'a' }));
  expect(s.sent.map(x => x.text)).toEqual(['1 Preços 2 Atendente']);
});

test('sessão persistida a cada passo', async () => {
  const s = setup(ex3);
  await s.runner.onMessage(m({ id: 'a', senderName: 'Ana' }));
  expect(await appDb.botSessions.get(CHAT)).toMatchObject({ leadId: CHAT, flowId: 'f', at: 'b2', done: false, vars: { nome: 'Ana' } });
  expect((await appDb.leads.get(CHAT))!.botActive).toBe(true);
});

test('contato: lastInboundAt, lastOutboundAt e firstResponseMs', async () => {
  const clock = { now: NOW };
  const s = setup(null, { clock });
  await s.runner.onMessage(m({ id: 'a', senderName: 'Ana' }));
  let lead = (await appDb.leads.get(CHAT))!;
  expect(lead).toMatchObject({ name: 'Ana', phone: '5531988887777', lastInboundAt: NOW.toISOString(), firstResponseMs: null });
  clock.now = new Date(NOW.getTime() + 60_000);
  await s.runner.onMessage(m({ id: 'b' }));
  clock.now = new Date(NOW.getTime() + 90_000);
  await s.runner.onOutgoing({ chatId: CHAT, msgId: 'h1', fromBot: false });
  lead = (await appDb.leads.get(CHAT))!;
  expect(lead.lastInboundAt).toBe(new Date(NOW.getTime() + 60_000).toISOString());
  expect(lead.lastOutboundAt).toBe(clock.now.toISOString());
  expect(lead.firstResponseMs).toBe(90_000);
  clock.now = new Date(NOW.getTime() + 999_000);
  await s.runner.onOutgoing({ chatId: CHAT, msgId: 'h2', fromBot: false });
  expect((await appDb.leads.get(CHAT))!.firstResponseMs).toBe(90_000);
});

test('primeira resposta do bot conta para firstResponseMs', async () => {
  const s = setup(ex3);
  await s.runner.onMessage(m({ id: 'a' }));
  const lead = (await appDb.leads.get(CHAT))!;
  expect(lead.firstResponseMs).toBe(0);
  expect(lead.lastOutboundAt).toBe(NOW.toISOString());
});

describe('não age', () => {
  test('bot desligado: só registra o contato', async () => {
    const s = setup(ex3, { settings: { botEnabled: false } });
    await s.runner.onMessage(m({ id: 'a' }));
    expect(s.sent).toEqual([]);
    expect(await appDb.leads.get(CHAT)).toBeTruthy();
  });
  test('sem fluxo ativo', async () => {
    const s = setup(null);
    await s.runner.onMessage(m({ id: 'a' }));
    expect(s.sent).toEqual([]);
    expect(await appDb.botSessions.count()).toBe(0);
  });
  test('grupo e status não tocam no bot nem no CRM', async () => {
    const s = setup(ex3);
    await s.runner.onMessage(m({ id: 'a', chatId: '123-456@g.us', isGroup: true }));
    await s.runner.onMessage(m({ id: 'b', chatId: 'status@broadcast', isStatus: true }));
    expect(s.sent).toEqual([]);
    expect(await appDb.leads.count()).toBe(0);
  });
  test('contato marcado "não automatizar"', async () => {
    await upsertLead({ id: CHAT, noAutomation: true });
    const s = setup(ex3);
    await s.runner.onMessage(m({ id: 'a' }));
    expect(s.sent).toEqual([]);
  });
  test('conversa em andamento (contato recente)', async () => {
    await upsertLead({ id: CHAT, lastInboundAt: new Date(NOW.getTime() - 86_400_000).toISOString() });
    const s = setup(ex3);
    await s.runner.onMessage(m({ id: 'a' }));
    expect(s.sent).toEqual([]);
  });
});

describe('IA', () => {
  const flow: Flow = {
    version: 1, id: 'g', name: 'g', startId: 'i',
    fallback: { repeat: 0, then: 'transferir', message: 'n' },
    blocks: [
      { id: 'i', position: P, type: 'ia', prompt: 'Ajude {nome}', next: 'e' },
      { id: 'e', position: P, type: 'conclusao', text: 'Até mais!' },
    ],
  };
  test('texto da IA é enviado e o fluxo segue', async () => {
    const s = setup(flow, { ai: async () => '  Claro!  ' });
    await s.runner.onMessage(m({ id: 'a', senderName: 'Ana', body: 'qual o horário?' }));
    expect(s.ai).toHaveBeenCalledWith('Ajude Ana', 'qual o horário?');
    expect(s.sent.map(x => x.text)).toEqual(['Claro!', 'Até mais!']);
    expect((await appDb.botSessions.get(CHAT))!.done).toBe(true);
    expect((await appDb.leads.get(CHAT))!.stage).toBe('concluido');
  });
  test('IA vazia → fallback transferir', async () => {
    const s = setup(flow);
    await s.runner.onMessage(m({ id: 'a' }));
    expect(s.sent).toEqual([]);
    expect(s.distribute).toHaveBeenCalledWith(CHAT, 'Não entendeu (fallback)');
    expect((await appDb.leads.get(CHAT))!.history).toContainEqual(expect.objectContaining({ type: 'bot_transferiu', blockId: 'i' }));
    expect((await appDb.botSessions.get(CHAT))!.done).toBe(true);
  });
  test('IA vazia → fallback concluir', async () => {
    const s = setup({ ...flow, fallback: { ...flow.fallback, then: 'concluir' } });
    await s.runner.onMessage(m({ id: 'a' }));
    expect(s.distribute).not.toHaveBeenCalled();
    expect((await appDb.leads.get(CHAT))!.stage).toBe('concluido');
  });
});

test('ações do fluxo: etiqueta e etapa', async () => {
  const flow: Flow = {
    version: 1, id: 'h', name: 'h', startId: 't',
    fallback: { repeat: 0, then: 'transferir', message: 'n' },
    blocks: [
      { id: 't', position: P, type: 'acao', action: 'etiqueta', value: 'site', next: 's' },
      { id: 's', position: P, type: 'acao', action: 'etapa', value: 'aguardando', next: 'q' },
      { id: 'q', position: P, type: 'pergunta', text: 'Seu nome?', variable: 'n', next: 'e' },
      { id: 'e', position: P, type: 'conclusao' },
    ],
  };
  const s = setup(flow);
  await s.runner.onMessage(m({ id: 'a' }));
  const lead = (await appDb.leads.get(CHAT))!;
  expect(lead.tags).toEqual(['site']);
  expect(lead.stage).toBe('aguardando');
  expect(s.sent.map(x => x.text)).toEqual(['Seu nome?']);
});

describe('falhas e quedas no meio do passo', () => {
  const ok = (sent: { text?: string }[], cmd: WaCommandInput): WaResult => {
    if (cmd.t === 'wa:send') sent.push({ text: cmd.text });
    return { t: 'wa:result', reqId: '', ok: true };
  };
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  test('envio do bot sai com origin bot', async () => {
    const s = setup(ex3);
    await s.runner.onMessage(m({ id: 'a' }));
    const sends = s.bridge.send.mock.calls.map(c => c[0]).filter(c => c.t === 'wa:send');
    expect(sends.every(c => c.t === 'wa:send' && c.origin === 'bot')).toBe(true);
  });

  test('falha de envio para o passo e mantém a sessão no bloco anterior', async () => {
    const out: { text?: string }[] = [];
    let fail = false;
    const s = setup(ex3, { send: async (cmd) => (fail ? { t: 'wa:result', reqId: '', ok: false, error: 'offline' } : ok(out, cmd)) });
    await s.runner.onMessage(m({ id: 'a' }));
    fail = true;
    await s.runner.onMessage(m({ id: 'd', body: '1' }));
    expect(await appDb.botSessions.get(CHAT)).toMatchObject({ at: 'b2', done: false });
    expect((await appDb.leads.get(CHAT))!.stage).toBe('novo'); // conclusão não aplicada
    fail = false;
    await s.runner.onMessage(m({ id: 'g', body: '1' }));
    expect(out.map(x => x.text)).toEqual(['Olá, !', '1 Preços 2 Atendente', 'Tabela: ...']);
    expect((await appDb.leads.get(CHAT))!.stage).toBe('concluido');
  });

  test('falha no primeiro passo: próxima mensagem recomeça sem repetir o que já saiu', async () => {
    const out: { text?: string }[] = [];
    let n = 0;
    const s = setup(ex3, { send: async (cmd) => (++n === 2 ? { t: 'wa:result', reqId: '', ok: false, error: 'offline' } : ok(out, cmd)) });
    await s.runner.onMessage(m({ id: 'a', senderName: 'Ana' }));
    expect(out.map(x => x.text)).toEqual(['Olá, Ana!']);
    await s.runner.onMessage(m({ id: 'b', senderName: 'Ana' }));
    expect(out.map(x => x.text)).toEqual(['Olá, Ana!', '1 Preços 2 Atendente']);
    expect(await appDb.botSessions.get(CHAT)).toMatchObject({ at: 'b2', done: false, handled: ['a', 'b'], stepSeq: 1 });
    expect((await appDb.botSessions.get(CHAT))!.pending).toBeUndefined();
  });

  test('queda depois do 1º envio: a reentrega manda só o que falta', async () => {
    const a = setup(ex3);
    let calls = 0;
    a.delay.mockImplementation(() => (++calls === 2 ? new Promise<void>(() => {}) : Promise.resolve())); // trava antes do 2º envio
    void a.runner.onMessage(m({ id: 'a' }));
    await vi.waitFor(() => expect(calls).toBe(2));
    expect(a.sent.map(x => x.text)).toEqual(['Olá, !']);
    const b = setup(ex3); // painel recarregado: runner novo, mesmo banco
    await b.runner.onMessage(m({ id: 'a' }));
    expect(b.sent.map(x => x.text)).toEqual(['1 Preços 2 Atendente']);
    await b.runner.onMessage(m({ id: 'a' }));
    expect(b.sent).toHaveLength(1);
    await b.runner.onMessage(m({ id: 'd', body: '1' }));
    expect(b.sent.map(x => x.text)).toEqual(['1 Preços 2 Atendente', 'Tabela: ...']);
  });

  test('erros da ponte vão para o log só como código curto', async () => {
    const err = vi.mocked(console.error);
    const warn = vi.mocked(console.warn);
    const s = setup(ex3, { send: async () => ({ t: 'wa:result', reqId: '', ok: false, error: 'Chat 5531988887777 not found: Olá' }) });
    await s.runner.onMessage(m({ id: 'a' }));
    expect(warn).toHaveBeenCalledWith('[AtendeAI] Envio do bot sem confirmação; não será repetido', { error: 'erro' });
    const t = setup(ex3, { send: async () => { throw new TypeError('falhou com 5531988887777'); } });
    await t.runner.onMessage(m({ id: 'x', chatId: '5531977776666@c.us' }));
    expect(warn).toHaveBeenCalledWith('[AtendeAI] Ponte recusou o envio', { error: 'TypeError' });
    expect(err).toHaveBeenCalledWith('[AtendeAI] Falha ao enviar mensagem do bot', { error: 'offline' });
    expect(JSON.stringify([...err.mock.calls, ...warn.mock.calls])).not.toContain('5531988887777');
  });
});

test('ausência não conta como primeira resposta (nem o eco dela)', async () => {
  const closed = { hours: { ...week({ open: '09:00', close: '17:00' }) } };
  const clock = { now: new Date(2026, 10, 30, 20, 0) };
  const s = setup(ex3, { settings: closed, clock });
  await s.runner.onMessage(m({ id: 'a' }));
  await s.runner.onOutgoing({ chatId: CHAT, msgId: 'm1', fromBot: true });
  expect(s.sent).toHaveLength(1);
  let lead = (await appDb.leads.get(CHAT))!;
  expect(lead.firstResponseMs).toBeNull();
  expect(lead.lastOutboundAt).toBe(clock.now.toISOString());
  clock.now = new Date(2026, 11, 1, 9, 30);
  await s.runner.onOutgoing({ chatId: CHAT, msgId: 'h1', fromBot: false });
  lead = (await appDb.leads.get(CHAT))!;
  expect(lead.firstResponseMs).toBe(13.5 * 3_600_000);
});

test('bloco com texto vazio não envia e não trava o passo', async () => {
  const flow: Flow = { ...ex3, blocks: ex3.blocks.map(b => (b.id === 'b1' ? { ...b, text: '  ' } : b)) as Flow['blocks'] };
  const s = setup(flow);
  await s.runner.onMessage(m({ id: 'a' }));
  expect(s.sent.map(x => x.text)).toEqual(['1 Preços 2 Atendente']);
  expect(await appDb.botSessions.get(CHAT)).toMatchObject({ at: 'b2', handled: ['a'] });
});

describe('nunca duplicar (stepSeq)', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  const res = (p: Partial<WaResult>): WaResult => ({ t: 'wa:result', reqId: '', ok: true, ...p });

  test('tempo esgotado mas entregue: não reenvia na próxima mensagem', async () => {
    const out: (string | undefined)[] = [];
    let timeout = false;
    const s = setup(ex3, { send: async (cmd) => { if (cmd.t === 'wa:send') out.push(cmd.text); return timeout ? res({ ok: false, error: 'timeout' }) : res({}); } });
    await s.runner.onMessage(m({ id: 'a' }));
    timeout = true;
    await s.runner.onMessage(m({ id: 'd', body: '1' })); // 'Tabela' saiu, mas a ponte respondeu timeout
    timeout = false;
    await s.runner.onMessage(m({ id: 'g', body: '1' }));
    expect(out).toEqual(['Olá, !', '1 Preços 2 Atendente', 'Tabela: ...']);
    expect((await appDb.leads.get(CHAT))!.stage).toBe('concluido');
  });

  test('passo (não o primeiro) com falha certa no envio #2: refazer envia só o #2', async () => {
    const flow: Flow = {
      version: 1, id: 'k', name: 'k', startId: 'q',
      fallback: { repeat: 0, then: 'transferir', message: 'n' },
      blocks: [
        { id: 'q', position: P, type: 'pergunta', text: 'Seu nome?', variable: 'nome', next: 'm1' },
        { id: 'm1', position: P, type: 'mensagem', text: 'Prazer, {nome}!', next: 'm2' },
        { id: 'm2', position: P, type: 'menu', text: '1 Sim 2 Não', options: [
          { key: '1', label: 'Sim', keywords: [], next: 'e' }, { key: '2', label: 'Não', keywords: [], next: 'e' },
        ] },
        { id: 'e', position: P, type: 'conclusao' },
      ],
    };
    const out: (string | undefined)[] = [];
    let n = 0;
    const s = setup(flow, { send: async (cmd) => {
      if (cmd.t !== 'wa:send') return res({});
      if (++n === 3) return res({ ok: false, error: 'offline' });
      out.push(cmd.text); return res({});
    } });
    await s.runner.onMessage(m({ id: 'a' }));
    await s.runner.onMessage(m({ id: 'b', body: 'Ana' })); // 'Prazer' sai; menu falha (offline)
    expect(out).toEqual(['Seu nome?', 'Prazer, Ana!']);
    await s.runner.onMessage(m({ id: 'c', body: 'outra coisa' }));
    expect(out).toEqual(['Seu nome?', 'Prazer, Ana!', '1 Sim 2 Não']);
    expect(await appDb.botSessions.get(CHAT)).toMatchObject({ at: 'm2', vars: { nome: 'Ana' }, handled: ['a', 'b', 'c'] });
  });

  test('primeiro passo recuperado e reentrega da mensagem original: nada a mais', async () => {
    let n = 0;
    const out: (string | undefined)[] = [];
    const s = setup(ex3, { send: async (cmd) => {
      if (cmd.t !== 'wa:send') return res({});
      if (++n === 2) return res({ ok: false, error: 'offline' });
      out.push(cmd.text); return res({});
    } });
    await s.runner.onMessage(m({ id: 'a' }));
    await s.runner.onMessage(m({ id: 'b' }));
    expect(out).toEqual(['Olá, !', '1 Preços 2 Atendente']);
    const r = setup(ex3, { send: async (cmd) => { if (cmd.t === 'wa:send') out.push(cmd.text); return res({}); } });
    await r.runner.onMessage(m({ id: 'a' })); // reentregue depois de recarregar
    expect(out).toHaveLength(2);
  });

  test('humano assumiu no meio do 1º passo; contato volta após 31 dias: recebe a saudação', async () => {
    const clock = { now: NOW };
    let n = 0;
    const out: (string | undefined)[] = [];
    const s = setup(ex3, { clock, send: async (cmd) => {
      if (cmd.t !== 'wa:send') return res({});
      if (++n === 2) return res({ ok: false, error: 'offline' });
      out.push(cmd.text); return res({});
    } });
    await s.runner.onMessage(m({ id: 'a' }));
    await s.runner.onOutgoing({ chatId: CHAT, msgId: 'h1', fromBot: false });
    const sess = (await appDb.botSessions.get(CHAT))!;
    expect(sess.done).toBe(true);
    expect(sess.pending).toBeUndefined();
    clock.now = new Date(NOW.getTime() + 31 * 86_400_000);
    await s.runner.onMessage(m({ id: 'z' }));
    expect(out).toEqual(['Olá, !', 'Olá, !', '1 Preços 2 Atendente']);
  });

  test('reserva da chave é atômica: dois runners no mesmo passo enviam uma vez', async () => {
    const out: (string | undefined)[] = [];
    const send = async (cmd: WaCommandInput) => { if (cmd.t === 'wa:send') out.push(cmd.text); return res({}); };
    const a = setup(ex3, { send });
    const b = setup(ex3, { send });
    await Promise.all([a.runner.onMessage(m({ id: 'a' })), b.runner.onMessage(m({ id: 'a' }))]);
    expect(out.filter(t => t === 'Olá, !')).toHaveLength(1);
    expect(out.filter(t => t === '1 Preços 2 Atendente')).toHaveLength(1);
  });
});

describe('funil configurável', () => {
  const funnel = [
    { id: 'entrada', name: 'Entrada', color: '#111111', mark: 'aberto' as const },
    { id: 'humano', name: 'Com atendente', color: '#222222', mark: 'aberto' as const },
    { id: 'fechado', name: 'Fechado', color: '#333333', mark: 'ganho' as const },
  ];
  const group = { funnel, automations: { lostStageId: null, exhaustedStageId: 'fechado', replyStageId: 'humano' } };

  test('lead novo entra na primeira etapa; conclusão vai para a etapa de ganho', async () => {
    await appDb.kv.put({ key: 'group', value: group });
    const { runner } = setup(ex3);
    await runner.onMessage(m({ id: 'a' }));
    expect((await appDb.leads.get(CHAT))!.stage).toBe('entrada');
    await runner.onMessage(m({ id: 'b', body: '1' }));
    expect((await appDb.leads.get(CHAT))!.stage).toBe('fechado');
  });

  test('transferência sem a etapa "Em atendimento" vai para a etapa de "cliente respondeu"', async () => {
    await appDb.kv.put({ key: 'group', value: group });
    const { runner, distribute } = setup(ex3);
    await runner.onMessage(m({ id: 'a' }));
    await runner.onMessage(m({ id: 'b', body: '2' }));
    expect(distribute).toHaveBeenCalled();
    expect((await appDb.leads.get(CHAT))!.stage).toBe('humano');
  });
});

describe('contato novo sem dono que o bot não vai atender: distribui na primeira mensagem (uma vez)', () => {
  const NEW = [CHAT, 'Contato novo', { onlyUnowned: true }];
  test('bot desligado: distribui na primeira mensagem e não de novo nas seguintes', async () => {
    const s = setup(ex3, { settings: { botEnabled: false } });
    await s.runner.onMessage(m({ id: 'a' }));
    await s.runner.onMessage(m({ id: 'b' }));
    expect(s.distribute).toHaveBeenCalledTimes(1);
    expect(s.distribute).toHaveBeenCalledWith(...NEW);
    expect(s.sent).toEqual([]);
  });
  test('bot ligado sem fluxo ativo válido: distribui', async () => {
    const s = setup(null);
    await s.runner.onMessage(m({ id: 'a' }));
    expect(s.distribute).toHaveBeenCalledWith(...NEW);
  });
  test('bot ligado com fluxo: o bot atende e só distribui ao transferir', async () => {
    const s = setup(ex3);
    await s.runner.onMessage(m({ id: 'a' }));
    expect(s.distribute).not.toHaveBeenCalled();
    await s.runner.onMessage(m({ id: 'b', body: '2' }));
    expect(s.distribute).toHaveBeenCalledTimes(1);
    expect(s.distribute).toHaveBeenCalledWith(CHAT, 'Pediu atendente');
  });
  test('contato que não pode ter automação (importado com "não automatizar"): distribui', async () => {
    await upsertLead({ id: CHAT, noAutomation: true });
    const s = setup(ex3);
    await s.runner.onMessage(m({ id: 'a' }));
    expect(s.distribute).toHaveBeenCalledWith(...NEW);
    expect(s.sent).toEqual([]);
  });
  test('fora do horário com fluxo: ausência e distribui (sem ninguém online, fica na fila)', async () => {
    const s = setup(ex3, { settings: { hours: week({ open: '09:00', close: '17:00' }) }, clock: { now: new Date(2026, 10, 30, 20, 0) } });
    await s.runner.onMessage(m({ id: 'a' }));
    expect(s.sent.map((x) => x.text)).toEqual(['Estamos fechados. Voltamos logo!']);
    expect(s.distribute).toHaveBeenCalledWith(...NEW);
  });
  test('lead que já tem dono não é distribuído; sem dono que volta depois de 30 dias, é', async () => {
    const old = new Date(NOW.getTime() - 40 * 86_400_000).toISOString();
    await upsertLead({ id: CHAT, ownerId: 's2', lastInboundAt: old });
    const s = setup(ex3, { settings: { botEnabled: false } });
    await s.runner.onMessage(m({ id: 'a' }));
    expect(s.distribute).not.toHaveBeenCalled();
    const OTHER = '5531911112222@c.us';
    await upsertLead({ id: OTHER, ownerId: null, lastInboundAt: old });
    await s.runner.onMessage(m({ id: 'b', chatId: OTHER }));
    expect(s.distribute).toHaveBeenCalledWith(OTHER, 'Contato novo', { onlyUnowned: true });
  });
});
