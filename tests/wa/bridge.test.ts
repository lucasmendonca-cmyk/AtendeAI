import { afterEach, describe, expect, test, vi } from 'vitest';
import { createWaBridge } from '../../src/wa/bridge';

const tick = () => new Promise((r) => setTimeout(r, 0));

afterEach(() => vi.restoreAllMocks());

function capturePosts() {
  const posted: any[] = [];
  vi.spyOn(window, 'postMessage').mockImplementation(((m: any, target: any) => {
    posted.push({ m, target });
  }) as any);
  return posted;
}

describe('createWaBridge', () => {
  test('ignora mensagens sem nonce e resolve reqId', async () => {
    const posted = capturePosts();
    const b = createWaBridge(window, 'N1');
    const p = b.send({ t: 'wa:send', origin: 'bot', chatId: 'x@c.us', text: 'oi' });
    expect(posted).toHaveLength(1);
    expect(posted[0].m.__atendeai).toBe('N1');
    expect(posted[0].target).toBe(window.location.origin);
    const reqId = posted[0].m.reqId as string;
    let settled = false;
    p.then(() => (settled = true));
    window.dispatchEvent(new MessageEvent('message', { data: { __atendeai: 'ERRADO', t: 'wa:result', reqId, ok: true }, origin: window.location.origin }));
    await tick();
    expect(settled).toBe(false);
    window.dispatchEvent(new MessageEvent('message', { data: { __atendeai: 'N1', t: 'wa:result', reqId, ok: true, msgId: 'm1' }, origin: window.location.origin }));
    await expect(p).resolves.toEqual({ ok: true, msgId: 'm1' });
    b.dispose();
  });

  test('eventos chegam aos assinantes (sem o nonce) e cancelam a assinatura', async () => {
    const b = createWaBridge(window, 'N1');
    const got: any[] = [];
    const off = b.onEvent((e) => got.push(e));
    const fire = (d: any) => window.dispatchEvent(new MessageEvent('message', { data: d, origin: window.location.origin }));
    fire({ __atendeai: 'N1', t: 'wa:ready' });
    fire({ __atendeai: 'outro', t: 'wa:me', number: '1' });
    fire({ t: 'wa:me', number: '2' });
    expect(got).toEqual([{ t: 'wa:ready' }]);
    off();
    fire({ __atendeai: 'N1', t: 'wa:ready' });
    expect(got).toHaveLength(1);
    b.dispose();
  });

  test('ignora mensagens de outra origem e os próprios comandos', async () => {
    const b = createWaBridge(window, 'N1');
    const got: any[] = [];
    b.onEvent((e) => got.push(e));
    window.dispatchEvent(new MessageEvent('message', { data: { __atendeai: 'N1', t: 'wa:ready' }, origin: 'https://evil.example' }));
    window.dispatchEvent(new MessageEvent('message', { data: { __atendeai: 'N1', t: 'wa:send', reqId: 'x', chatId: 'a' }, origin: window.location.origin }));
    expect(got).toEqual([]);
    b.dispose();
  });

  test('expira em 30 s com erro', async () => {
    vi.useFakeTimers();
    capturePosts();
    const b = createWaBridge(window, 'N1');
    const p = b.send({ t: 'wa:listChats' });
    vi.advanceTimersByTime(30_000);
    await expect(p).resolves.toEqual({ ok: false, error: 'timeout' });
    vi.useRealTimers();
    b.dispose();
  });

  test('comandos sem resposta (typing/openChat) resolvem na hora', async () => {
    const posted = capturePosts();
    const b = createWaBridge(window, 'N1');
    await expect(b.send({ t: 'wa:typing', chatId: 'a@c.us', on: true })).resolves.toEqual({ ok: true });
    expect(posted[0].m).toMatchObject({ __atendeai: 'N1', t: 'wa:typing', chatId: 'a@c.us', on: true });
    b.dispose();
  });
});
