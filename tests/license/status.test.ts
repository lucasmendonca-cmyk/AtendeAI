// @vitest-environment node
import { createRequire } from 'node:module';
import { describe, expect, test } from 'vitest';
import { computeStatus, resolveTrialStart, trialExpiry, startTrial } from '../../src/license/status';
import { todayLocal } from '../../src/shared/ids';

const gen = createRequire(import.meta.url)('../fixtures/license-core.cjs');
const raw = { cpu: 'c', board: 'b', disk: 'd', guid: 'g' };
const { privatePem, publicRaw } = gen.generateKeyPair();
const issue = (expires: string) =>
  gen.issueLicense({ privatePem, product: 'atendeai', name: 'Loja X', doc: '11144477735', machineKey: gen.machineKeyFromRaw(raw), expires }).code as string;

describe('status da licença', () => {
  const s = (d: Date) => computeStatus({ license: null, trialStart: '2026-12-01', machineRaw: raw, now: d, lastSeen: null });
  test('teste grátis: 10 dias contando o clique, alerta nos 3 finais, bloqueia no 11º', async () => {
    expect((await s(new Date(2026, 11, 6))).alert).toBe(false);
    expect(await s(new Date(2026, 11, 7))).toMatchObject({ state: 'teste', daysLeft: 3, alert: true, blocked: false });
    expect(await s(new Date(2026, 11, 10))).toMatchObject({ state: 'teste', daysLeft: 0, blocked: false });
    expect(await s(new Date(2026, 11, 11))).toMatchObject({ state: 'vencida', blocked: true });
  });
  test('virada do dia: início 23:59 conta como o dia local do clique', () => {
    expect(todayLocal(new Date(2026, 11, 1, 23, 59))).toBe('2026-12-01');
    expect(trialExpiry('2026-12-01')).toBe('2026-12-10');
  });
  test('relógio atrasado bloqueia', async () => {
    const r = await computeStatus({ license: null, trialStart: '2026-12-01', machineRaw: raw, now: new Date(2026, 11, 3), lastSeen: '2026-12-05' });
    expect(r).toMatchObject({ state: 'relogio', blocked: true, lastSeen: '2026-12-05' });
  });
  test('lastSeen sempre guarda o maior valor', async () => {
    expect((await s(new Date(2026, 11, 3))).lastSeen).toBe('2026-12-03');
  });
  test('reinstalar não reinicia o teste: vale a data mais antiga', () => {
    expect(resolveTrialStart([null, '2026-12-05', '2026-12-01', 'lixo'])).toBe('2026-12-01');
    expect(resolveTrialStart([null, 'lixo'])).toBeNull();
  });
  test('sem licença e sem teste', async () => {
    expect(await computeStatus({ license: null, trialStart: null, machineRaw: raw, now: new Date(), lastSeen: null })).toMatchObject({ state: 'sem_licenca', blocked: true });
  });
  test('licença paga tem prioridade sobre o teste vencido', async () => {
    const r = await computeStatus({ license: issue('2099-12-31'), trialStart: '2026-12-01', machineRaw: raw, now: new Date(2026, 11, 20), lastSeen: null, publicKey: publicRaw });
    expect(r).toMatchObject({ state: 'paga', blocked: false, alert: false });
  });
  test('licença paga com 3 dias ou menos alerta', async () => {
    const r = await computeStatus({ license: issue('2026-12-22'), trialStart: null, machineRaw: raw, now: new Date(2026, 11, 20), lastSeen: null, publicKey: publicRaw });
    expect(r).toMatchObject({ state: 'paga', daysLeft: 2, alert: true, blocked: false });
  });
  test('licença com chave pública errada é inválida e bloqueia', async () => {
    const r = await computeStatus({ license: issue('2099-12-31'), trialStart: '2026-12-01', machineRaw: raw, now: new Date(2026, 11, 3), lastSeen: null });
    expect(r).toMatchObject({ state: 'invalida', blocked: true });
  });
});

describe('startTrial', () => {
  function mockChrome(local: Record<string, unknown>, sync: Record<string, unknown>) {
    const area = (store: Record<string, unknown>) => ({
      get: async (k: string) => (k in store ? { [k]: store[k] } : {}),
      set: async (o: Record<string, unknown>) => { Object.assign(store, o); },
    });
    (globalThis as any).chrome = { storage: { local: area(local), sync: area(sync) } };
  }
  test('mantém a data mais antiga e grava nas três fontes', async () => {
    const local: Record<string, unknown> = {}, sync: Record<string, unknown> = { trialStart: '2020-01-02' };
    mockChrome(local, sync);
    let written = '';
    const d = await startTrial({ readFolder: async () => '2020-01-05', writeFolder: async (x) => { written = x; } });
    expect(d).toBe('2020-01-02');
    expect([local.trialStart, sync.trialStart, written]).toEqual(['2020-01-02', '2020-01-02', '2020-01-02']);
  });
  test('primeira vez grava hoje, sem pasta', async () => {
    const local: Record<string, unknown> = {}, sync: Record<string, unknown> = {};
    mockChrome(local, sync);
    const d = await startTrial();
    expect(d).toBe(todayLocal());
    expect(local.trialStart).toBe(d);
  });
});
