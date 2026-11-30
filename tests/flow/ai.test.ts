import { afterEach, expect, test, vi } from 'vitest';
import { callAi } from '../../src/flow/ai';

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); vi.restoreAllMocks(); });

const json = (data: unknown, ok = true, status = 200) => ({ ok, status, json: async () => data }) as Response;

test('anthropic: formato do pedido e texto da resposta', async () => {
  const fetch = vi.fn(async (_u: string, _i: RequestInit) => json({ content: [{ type: 'text', text: ' Olá! ' }] }));
  vi.stubGlobal('fetch', fetch);
  expect(await callAi('anthropic', 'sk-ant-123', 'Seja gentil', 'oi')).toBe('Olá!');
  const [url, init] = fetch.mock.calls[0];
  expect(url).toBe('https://api.anthropic.com/v1/messages');
  expect(init.method).toBe('POST');
  expect(init.headers).toMatchObject({
    'x-api-key': 'sk-ant-123', 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true',
  });
  expect(JSON.parse(init.body as string)).toEqual({
    model: 'claude-sonnet-4-5', max_tokens: 300, system: 'Seja gentil', messages: [{ role: 'user', content: 'oi' }],
  });
  expect(init.signal).toBeInstanceOf(AbortSignal);
});

test('openai: formato do pedido e texto da resposta', async () => {
  const fetch = vi.fn(async (_u: string, _i: RequestInit) => json({ choices: [{ message: { content: 'Oi!' } }] }));
  vi.stubGlobal('fetch', fetch);
  expect(await callAi('openai', 'sk-123', 'Seja gentil', 'oi')).toBe('Oi!');
  const [url, init] = fetch.mock.calls[0];
  expect(url).toBe('https://api.openai.com/v1/chat/completions');
  expect(init.headers).toMatchObject({ authorization: 'Bearer sk-123' });
  expect(JSON.parse(init.body as string)).toEqual({
    model: 'gpt-4o-mini', max_tokens: 300,
    messages: [{ role: 'system', content: 'Seja gentil' }, { role: 'user', content: 'oi' }],
  });
});

test('erro HTTP ou de rede → vazio, sem logar a chave', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.stubGlobal('fetch', vi.fn(async () => json({}, false, 401)));
  expect(await callAi('anthropic', 'sk-ant-secreta', 'p', 'i')).toBe('');
  vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch sk-ant-secreta'); }));
  expect(await callAi('openai', 'sk-ant-secreta', 'p', 'i')).toBe('');
  expect(JSON.stringify(warn.mock.calls)).not.toContain('sk-ant-secreta');
  expect(warn).toHaveBeenCalledTimes(2);
});

test('timeout de 20 s aborta e devolve vazio', async () => {
  vi.useFakeTimers();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.stubGlobal('fetch', vi.fn((_u: string, init: RequestInit) => new Promise<Response>((_res, rej) => {
    init.signal!.addEventListener('abort', () => rej(new DOMException('Aborted', 'AbortError')));
  })));
  const p = callAi('anthropic', 'k', 'p', 'i');
  await vi.advanceTimersByTimeAsync(19_999);
  let done = false; void p.then(() => { done = true; });
  await Promise.resolve();
  expect(done).toBe(false);
  await vi.advanceTimersByTimeAsync(1);
  expect(await p).toBe('');
});

test('resposta sem texto → vazio', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => json({ content: [] })));
  expect(await callAi('anthropic', 'k', 'p', 'i')).toBe('');
});
