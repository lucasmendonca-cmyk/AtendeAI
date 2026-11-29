import { afterEach, expect, test } from 'vitest';
import { collectHwRaw } from '../../src/license/hwid';

function mockChrome(store: Record<string, unknown>) {
  (globalThis as any).chrome = {
    storage: { local: {
      get: async (k: string) => (k in store ? { [k]: store[k] } : {}),
      set: async (o: Record<string, unknown>) => { Object.assign(store, o); },
    } },
    system: { cpu: { getInfo: async () => ({ modelName: 'Intel i5', numOfProcessors: 8 }) },
      memory: { getInfo: async () => ({ capacity: 8589934592 }) } },
    runtime: { getPlatformInfo: async () => ({ os: 'win', arch: 'x86-64' }) },
  };
}
afterEach(() => { delete (globalThis as any).chrome; });

test('formatos de cpu e board, disk vazio sem WebGL', async () => {
  mockChrome({});
  const r = await collectHwRaw();
  expect(r.cpu).toBe('Intel i5|8');
  expect(r.board).toBe('win|x86-64|8589934592');
  expect(r.disk).toBe('');
});
test('installId é criado uma vez e reaproveitado', async () => {
  const store: Record<string, unknown> = {};
  mockChrome(store);
  const a = await collectHwRaw();
  expect(a.guid).toMatch(/^[0-9a-f-]{36}$/);
  expect(store.installId).toBe(a.guid);
  expect((await collectHwRaw()).guid).toBe(a.guid);
});
