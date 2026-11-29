import { describe, expect, test } from 'vitest';
import { chatToSummary, createBotTracker, msgToInbound, numberOf } from '../../src/wa/map';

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

describe('createBotTracker', () => {
  test('id registrado ao terminar o envio é do bot', () => {
    const t = createBotTracker();
    const done = t.begin('c1');
    done('m1');
    expect(t.isBot('m1', 'c1')).toBe(true);
    expect(t.isBot('m2', 'c1')).toBe(false);
  });
  test('evento que chega antes do retorno do envio também é do bot', () => {
    const t = createBotTracker();
    const done = t.begin('c1');
    expect(t.isBot('m1', 'c1')).toBe(true);
    done('m1');
    expect(t.isBot('m1', 'c1')).toBe(true);
    expect(t.isBot('m9', 'c1')).toBe(false);
  });
  test('envio que falhou libera o pendente', () => {
    const t = createBotTracker();
    const done = t.begin('c1');
    done(undefined);
    expect(t.isBot('m1', 'c1')).toBe(false);
  });
});
