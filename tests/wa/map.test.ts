import { describe, expect, test } from 'vitest';
import { BOT_PENDING_TTL_MS, chatToSummary, createBotTracker, msgToInbound, numberOf, trackSend } from '../../src/wa/map';

const msg = (o: any = {}) => ({
  id: { _serialized: 'ID1', fromMe: false, remote: { _serialized: '5531@c.us' } },
  from: { _serialized: '5531@c.us' }, to: { _serialized: '5599@c.us' },
  body: 'olá', t: 1_700_000_000, isGroupMsg: false, isStatusV3: false, notifyName: 'Ana', type: 'chat', ...o,
});

describe('msgToInbound', () => {
  test('mapeia mensagem recebida', () => {
    expect(msgToInbound(msg())).toEqual({
      id: 'ID1', chatId: '5531@c.us', isGroup: false, isStatus: false, fromMe: false,
      body: 'olá', at: new Date(1_700_000_000_000).toISOString(), senderName: 'Ana',
    });
  });
  test('enviada por mim usa o destino; status é detectado; sem corpo vira vazio', () => {
    const m = msgToInbound(msg({ id: { _serialized: 'ID2', fromMe: true, remote: { _serialized: '5531@c.us' } }, body: undefined }));
    expect(m).toMatchObject({ id: 'ID2', fromMe: true, chatId: '5531@c.us', body: '' });
    expect(msgToInbound(msg({ id: { _serialized: 'S', fromMe: false, remote: { _serialized: 'status@broadcast' } } })).isStatus).toBe(true);
  });
});

describe('chatToSummary', () => {
  test('mapeia conversa', () => {
    expect(chatToSummary({ id: { _serialized: 'g@g.us' }, formattedTitle: 'Grupo', unreadCount: 3, t: 10, isGroup: true })).toEqual({
      chatId: 'g@g.us', name: 'Grupo', unread: 3, lastAt: new Date(10_000).toISOString(), isGroup: true,
    });
  });
});

describe('numberOf', () => {
  test('extrai só o número', () => {
    expect(numberOf({ user: '5531999', _serialized: '5531999@c.us' })).toBe('5531999');
    expect(numberOf(undefined)).toBe('');
  });
});

describe('createBotTracker (ids e texto)', () => {
  test('id de 1 para 1 casa com o id curto', () => {
    const t = createBotTracker();
    t.begin('c1', { text: 'a' })('true_5531@c.us_ABC');
    expect(t.isBot('false_5531@c.us_ABC', 'c1')).toBe(true);
    expect(t.isBot('true_5531@c.us_XYZ', 'c1')).toBe(false);
  });
  test('ids de grupo com participante não colidem', () => {
    const t = createBotTracker();
    t.begin('g@g.us', { text: 'a' })('true_g@g.us_AAA_5599@c.us');
    expect(t.isBot('true_g@g.us_AAA_5599@c.us', 'g@g.us')).toBe(true);
    expect(t.isBot('true_g@g.us_BBB_5599@c.us', 'g@g.us')).toBe(false);
    expect(t.isBot('false_g@g.us_CCC_5599@c.us', 'g@g.us')).toBe(false);
  });
  test('compara texto sem espaços nas pontas', () => {
    const t = createBotTracker();
    t.begin('c1', { text: 'oi  ' });
    expect(t.isBot('m1', 'c1', { body: ' oi' })).toBe(true);
  });
  test('envio que termina depois do tempo limite ainda registra o id', () => {
    const t = createBotTracker();
    t.begin('c1', { text: 'oi' })(undefined); // estourou
    t.record('true_c1_LATE');
    expect(t.isBot('LATE', 'c1')).toBe(true);
  });
});

describe('createBotTracker', () => {
  test('id devolvido pelo envio (com ou sem prefixo) é do bot', () => {
    const t = createBotTracker();
    t.begin('c1', { text: 'oi' })('true_5531@c.us_M1');
    expect(t.isBot('M1', 'c1')).toBe(true);
    expect(t.isBot('M2', 'c1', { body: 'oi' })).toBe(false);
  });
  test('mensagem do bot que chega antes do retorno do envio é do bot (uma vez só)', () => {
    const t = createBotTracker();
    const done = t.begin('c1', { text: 'oi' });
    expect(t.isBot('m1', 'c1', { body: 'oi' })).toBe(true);
    expect(t.isBot('m2', 'c1', { body: 'oi' })).toBe(false);
    done('m1');
    expect(t.isBot('m1', 'c1')).toBe(true);
  });
  test('mensagem humana durante o envio pendente não é do bot', () => {
    const t = createBotTracker();
    t.begin('c1', { text: 'resposta do bot' });
    expect(t.isBot('h1', 'c1', { body: 'digitei isto' })).toBe(false);
    expect(t.isBot('h2', 'outra', { body: 'resposta do bot' })).toBe(false);
    expect(t.isBot('b1', 'c1', { body: 'resposta do bot' })).toBe(true);
  });
  test('anexo casa pelo nome do arquivo', () => {
    const t = createBotTracker();
    t.begin('c1', { attachmentName: 'tabela.pdf' });
    expect(t.isBot('x', 'c1', { body: 'base64...' })).toBe(false);
    expect(t.isBot('y', 'c1', { filename: 'tabela.pdf' })).toBe(true);
  });
  test('envio travado expira após o TTL', () => {
    let now = 0;
    const t = createBotTracker(() => now);
    t.begin('c1', { text: 'oi' });
    now = BOT_PENDING_TTL_MS + 1;
    expect(t.isBot('h1', 'c1', { body: 'oi' })).toBe(false);
  });
  test('falha no envio libera a reserva', () => {
    const t = createBotTracker();
    t.begin('c1', { text: 'oi' })(undefined);
    expect(t.isBot('h1', 'c1', { body: 'oi' })).toBe(false);
  });
  test('guarda no máximo 2000 ids (descarta os mais antigos)', () => {
    const t = createBotTracker();
    for (let i = 0; i < 2001; i++) t.begin('c', { text: 'x' })(`id${i}`);
    expect(t.isBot('id0', 'c')).toBe(false);
    expect(t.isBot('id2000', 'c')).toBe(true);
  });
});

describe('trackSend (origem do envio)', () => {
  test('envio do painel (human): o eco sai como humano', () => {
    const tr = createBotTracker(() => 0);
    const t = trackSend(tr, { chatId: 'a@c.us', origin: 'human', text: 'Segue a tabela' });
    t.done('true_a@c.us_H1');
    expect(tr.isBot('true_a@c.us_H1', 'a@c.us', { body: 'Segue a tabela' })).toBe(false);
  });
  test('envio do bot: o eco sai como do bot (antes e depois do id)', () => {
    const tr = createBotTracker(() => 0);
    const t = trackSend(tr, { chatId: 'a@c.us', origin: 'bot', text: 'Olá' });
    expect(tr.isBot('true_a@c.us_B1', 'a@c.us', { body: 'Olá' })).toBe(true);
    t.done('true_a@c.us_B1');
    const t2 = trackSend(tr, { chatId: 'a@c.us', origin: 'bot', text: 'Menu' });
    t2.done('true_a@c.us_B2');
    expect(tr.isBot('true_a@c.us_B2', 'a@c.us', { body: 'Menu' })).toBe(true);
  });
  test('origem ausente ou desconhecida conta como humano', () => {
    const tr = createBotTracker(() => 0);
    trackSend(tr, { chatId: 'a@c.us', text: 'x' }).late('true_a@c.us_X');
    trackSend(tr, { chatId: 'a@c.us', origin: 'robo', text: 'x' });
    expect(tr.isBot('true_a@c.us_X', 'a@c.us', { body: 'x' })).toBe(false);
  });
});
