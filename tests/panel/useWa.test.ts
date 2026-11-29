import { afterEach, describe, expect, test, vi } from 'vitest';
import { createWaClient, WA_ORIGIN } from '../../src/panel/useWa';

function setup(timeoutMs = 50) {
  const parent = { postMessage: vi.fn() };
  const client = createWaClient({ parent, win: window, timeoutMs });
  const incoming = (data: unknown, origin = WA_ORIGIN) =>
    window.dispatchEvent(new MessageEvent('message', { data, origin }));
  return { parent, client, incoming };
}

afterEach(() => vi.useRealTimers());

describe('createWaClient', () => {
  test('avisa panel:hello ao iniciar, só para a origem do WhatsApp Web', () => {
    const { parent, client } = setup();
    expect(parent.postMessage).toHaveBeenCalledWith({ t: 'panel:hello' }, WA_ORIGIN);
    client.dispose();
  });

  test('send correlaciona a resposta pelo reqId', async () => {
    const { parent, client, incoming } = setup();
    const p = client.send({ t: 'wa:activeChat' });
    const [msg, origin] = parent.postMessage.mock.calls.at(-1)!;
    expect(origin).toBe(WA_ORIGIN);
    expect(msg).toMatchObject({ t: 'wa:activeChat' });
    expect(typeof msg.reqId).toBe('string');
    incoming({ t: 'wa:result', reqId: 'outro', ok: false });
    incoming({ t: 'wa:result', reqId: msg.reqId, ok: true, chatId: '1@c.us' });
    await expect(p).resolves.toMatchObject({ ok: true, chatId: '1@c.us' });
    client.dispose();
  });

  test('ignora mensagens de outra origem', async () => {
    const { parent, client, incoming } = setup();
    const p = client.send({ t: 'wa:activeChat' });
    const { reqId } = parent.postMessage.mock.calls.at(-1)![0];
    incoming({ t: 'wa:result', reqId, ok: true, chatId: 'x' }, 'https://evil.example');
    await expect(p).resolves.toMatchObject({ ok: false });
    client.dispose();
  });

  test('timeout resolve com ok:false', async () => {
    const { client } = setup(20);
    await expect(client.send({ t: 'wa:listChats' })).resolves.toMatchObject({ ok: false, error: 'timeout' });
    client.dispose();
  });

  test('onEvent entrega eventos e permite cancelar', () => {
    const { client, incoming } = setup();
    const got: unknown[] = [];
    const off = client.onEvent((e) => got.push(e));
    incoming({ t: 'wa:me', number: '5531' });
    off();
    incoming({ t: 'wa:ready' });
    expect(got).toEqual([{ t: 'wa:me', number: '5531' }]);
    client.dispose();
  });
});
