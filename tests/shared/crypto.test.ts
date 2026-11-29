import { describe, expect, test } from 'vitest';
import { encryptWithPin, decryptWithPin } from '../../src/shared/crypto';
import { newId, nowIso, todayLocal } from '../../src/shared/ids';
import { SUPPORT, supportMessage } from '../../src/shared/contacts';

describe('crypto', () => {
  test('cifra por PIN ida e volta', async () => {
    const e = await encryptWithPin('sk-segredo', '4321');
    expect(e).not.toContain('sk-segredo');
    expect(await decryptWithPin(e, '4321')).toBe('sk-segredo');
    await expect(decryptWithPin(e, '0000')).rejects.toThrow('PIN incorreto');
  });

  test('cada cifra usa salt e iv novos', async () => {
    expect(await encryptWithPin('x', '1111')).not.toBe(await encryptWithPin('x', '1111'));
  });

  test('entrada corrompida lança PIN incorreto', async () => {
    await expect(decryptWithPin('lixo', '1111')).rejects.toThrow('PIN incorreto');
  });
});

describe('ids', () => {
  test('newId é único', () => {
    expect(newId()).not.toBe(newId());
    expect(newId().length).toBeGreaterThan(8);
  });
  test('nowIso é ISO válido', () => {
    expect(new Date(nowIso()).toISOString()).toBeTruthy();
    expect(nowIso()).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
  test('todayLocal usa a data local', () => {
    expect(todayLocal(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(todayLocal(new Date(2026, 10, 9, 0, 1))).toBe('2026-11-09');
    expect(todayLocal()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('contacts', () => {
  test('SUPPORT', () => {
    expect(SUPPORT.whatsapp).toBe('5531997980757');
    expect(SUPPORT.whatsappDisplay).toBe('(31) 99798-0757');
    expect(SUPPORT.email).toBe('lucasmendonca@gmail.com');
    expect(SUPPORT.site).toBe('lucasmendonca.ia.br');
  });
  test('supportMessage inclui a chave do PC', () => {
    expect(supportMessage('comprar', 'PC1-ABC')).toBe('Olá! Quero comprar a licença do AtendeAI. Chave do PC: PC1-ABC');
    expect(supportMessage('renovar', 'PC1-ABC')).toBe('Olá! Quero renovar a licença do AtendeAI. Chave do PC: PC1-ABC');
  });
});
