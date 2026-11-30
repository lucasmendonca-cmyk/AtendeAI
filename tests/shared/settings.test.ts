// @vitest-environment node
import 'fake-indexeddb/auto';
import { beforeEach, expect, test } from 'vitest';
import { db } from '../../src/crm/db';
import { defaultSettings, getSettings, hoursError, HOURS_ERROR, loadAiKey, saveAiKey, saveSettings } from '../../src/shared/settings';

beforeEach(async () => { await db.delete(); await db.open(); });

test('padrões do spec', () => {
  expect(defaultSettings()).toMatchObject({
    botEnabled: false, retornoDias: 30, palette: 'brisa', storeContent: false, managerServes: false, syncIntervalMs: 3000,
    distribution: { mode: 'manual' },
    awayMessage: 'Olá! Nosso horário de atendimento é de segunda a sexta, das 8h às 18h. Responderemos assim que possível.',
  });
  const h = defaultSettings().hours;
  expect([1, 2, 3, 4, 5].every((d) => h[d as 1]?.open === '08:00' && h[d as 1]?.close === '18:00')).toBe(true);
  expect(h[6]).toEqual({ open: '08:00', close: '12:00' });
  expect(h[0]).toBeNull();
});

test('getSettings mescla com os padrões; saveSettings preserva chaves existentes', async () => {
  await db.kv.put({ key: 'settings', value: { sellerId: 's1', syncIntervalMs: 15000, outra: 1 } });
  await saveSettings({ palette: 'salvia' });
  const raw = (await db.kv.get('settings'))!.value as Record<string, unknown>;
  expect(raw).toMatchObject({ sellerId: 's1', syncIntervalMs: 15000, outra: 1, palette: 'salvia' });
  expect(await getSettings()).toMatchObject({ retornoDias: 30, sellerId: 's1', palette: 'salvia', ai: { provider: null, keyEnc: null } });
});

test('chave de IA nunca fica em texto puro', async () => {
  await saveAiKey('anthropic', 'sk-ant-123', '1234');
  expect(JSON.stringify(await db.kv.toArray())).not.toContain('sk-ant-123');
  expect((await getSettings()).ai.provider).toBe('anthropic');
  expect(await loadAiKey('1234')).toBe('sk-ant-123');
  await expect(loadAiKey('9999')).rejects.toThrow('PIN incorreto');
});

test('hoursError', () => {
  expect(hoursError(defaultSettings().hours)).toBeNull();
  expect(hoursError({ ...defaultSettings().hours, 2: { open: '18:00', close: '08:00' } })).toBe(HOURS_ERROR);
});
