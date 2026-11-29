// @vitest-environment node
import { createRequire } from 'node:module';
import { describe, expect, test } from 'vitest';
import { machineKeyFromRaw, parseMachineKey, validateLicense, addDays, daysBetween, PRODUCT } from '../../src/license/core';
import { PUBLIC_KEY } from '../../src/license/publicKey';

const gen = createRequire(import.meta.url)('../fixtures/license-core.cjs');
const raw = { cpu: 'Intel i5-8250U|8', board: 'win|x86-64|8589934592', disk: 'ANGLE (Intel UHD 620)', guid: 'a1b2c3' };
const { privatePem, publicRaw } = gen.generateKeyPair();
const base = { publicKey: publicRaw, product: 'atendeai', machineRaw: raw };
const mk = () => gen.machineKeyFromRaw(raw);
const issue = (o: Record<string, unknown> = {}) =>
  gen.issueLicense({ privatePem, product: 'atendeai', name: 'Loja X', doc: '11144477735', machineKey: mk(), expires: '2099-12-31', ...o }).code as string;

describe('licença compatível com o gerador', () => {
  test('mesma chave do PC que o gerador', async () => {
    expect(await machineKeyFromRaw(raw)).toBe(gen.machineKeyFromRaw(raw));
    const ign = { cpu: 'None', board: 'To be filled by O.E.M.', disk: '', guid: 'x' };
    expect(await machineKeyFromRaw(ign)).toBe(gen.machineKeyFromRaw(ign));
  });
  test('parseMachineKey igual ao gerador', () => {
    expect(parseMachineKey(mk())).toEqual(gen.parseMachineKey(mk()));
    expect(() => parseMachineKey('xx')).toThrow();
  });
  test('aceita licença emitida pelo gerador', async () => {
    const r = await validateLicense(issue(), base);
    expect(r.ok && r.info.lifetime).toBe(true);
    expect(PRODUCT).toBe('atendeai');
    expect(PUBLIC_KEY).toBe('qKjJwe7UpV5JPEay0w-3cEP3Jlb_a_5DKlK2UqlfVfE');
  });
  test('reinstalação (guid novo) vale; 2 componentes mudando, não', async () => {
    const code = issue();
    expect((await validateLicense(code, { ...base, machineRaw: { ...raw, guid: 'zzz' } })).ok).toBe(true);
    const r = await validateLicense(code, { ...base, machineRaw: { ...raw, guid: 'zzz', disk: 'outra' } });
    expect(!r.ok && r.reason).toBe('pc');
  });
  test('produto errado, assinatura adulterada, vencida, relógio, formato', async () => {
    const reason = async (c: string, o: object = {}) => { const r = await validateLicense(c, { ...base, ...o }); return r.ok ? 'ok' : r.reason; };
    expect(await reason(issue({ product: 'imobdesk' }))).toBe('produto');
    const ok = issue({ expires: '2026-12-10' });
    expect(await reason(ok.slice(0, -2) + (ok.endsWith('AA') ? 'BB' : 'AA'))).toBe('assinatura');
    expect(await reason(ok, { now: new Date(2026, 11, 11) })).toBe('vencida');
    expect(await reason(ok, { now: new Date(2026, 11, 1), lastSeen: '2026-12-05' })).toBe('relogio');
    expect(await reason('lixo')).toBe('formato');
    expect(await reason('')).toBe('formato');
  });
  test('daysLeft, lastSeen e mensagens iguais ao gerador', async () => {
    const ok = issue({ expires: '2026-12-10' });
    const now = new Date(2026, 11, 1);
    const mine = await validateLicense(ok, { ...base, now, lastSeen: '2026-11-20' });
    const theirs = gen.validateLicense(ok, { ...base, now, lastSeen: '2026-11-20' });
    expect(mine).toEqual(theirs);
    expect(mine.ok && mine.info.daysLeft).toBe(9);
    const v = await validateLicense(ok, { ...base, now: new Date(2026, 11, 11) });
    expect(!v.ok && v.message).toBe('Licença vencida em 2026-12-10.');
  });
  test('addDays / daysBetween', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(daysBetween('2026-12-01', '2026-12-10')).toBe(9);
  });
});
