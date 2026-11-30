// @vitest-environment node
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { db } from '../../src/crm/db';
import { askAi, isAiUnlocked, lockAi, unlockAi } from '../../src/panel/aiKey';
import { saveAiKey } from '../../src/shared/settings';

beforeEach(async () => { await db.delete(); await db.open(); lockAi(); });
afterEach(() => { vi.unstubAllGlobals(); });

test('trancada: askAi devolve vazio e não chama a rede; PIN errado continua trancada', async () => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  await saveAiKey('openai', 'sk-1', '1234');
  expect(await askAi('p', 'i')).toBe('');
  await expect(unlockAi('0000')).rejects.toThrow('PIN incorreto');
  expect(isAiUnlocked()).toBe(false);
  expect(fetch).not.toHaveBeenCalled();
});

test('liberada: askAi usa o serviço e a chave guardados', async () => {
  const fetch = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ choices: [{ message: { content: ' oi ' } }] }) }) as Response);
  vi.stubGlobal('fetch', fetch);
  await saveAiKey('openai', 'sk-1', '1234');
  await unlockAi('1234');
  expect(await askAi('p', 'i')).toBe('oi');
  expect((fetch.mock.calls[0] as unknown[])[0]).toBe('https://api.openai.com/v1/chat/completions');
});
