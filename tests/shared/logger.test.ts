import { describe, expect, test, vi, afterEach } from 'vitest';
import { logger, redact } from '../../src/shared/logger';

afterEach(() => vi.restoreAllMocks());

describe('logger', () => {
  test('redact esconde telefone, texto e chaves', () => {
    const r = redact({ phone: '5531997980757', body: 'oi tudo bem', apiKey: 'sk-abc', chatId: '5531997980757@c.us', n: 3 }) as any;
    expect(r.phone).toBe('*********0757');
    expect(r.body).toBe('[texto oculto]');
    expect(r.apiKey).toBe('[oculto]');
    expect(r.chatId).toBe('*********0757@c.us');
    expect(r.n).toBe(3);
  });

  test('redact percorre objetos aninhados e listas', () => {
    const r = redact({ items: [{ text: 'segredo', token: 'x' }], deep: { from: '5531997980757' } }) as any;
    expect(r.items[0].text).toBe('[texto oculto]');
    expect(r.items[0].token).toBe('[oculto]');
    expect(r.deep.from).toBe('*********0757');
  });

  test('redact devolve primitivos sem mudar', () => {
    expect(redact(null)).toBeNull();
    expect(redact(5)).toBe(5);
    expect(redact('ok')).toBe('ok');
  });

  test('logger aplica redação antes de imprimir', () => {
    const spy = vi.spyOn(console, 'info').mockImplementation(() => {});
    logger.info('envio', { body: 'oi', phone: '5531997980757' });
    const printed = JSON.stringify(spy.mock.calls);
    expect(printed).not.toContain('5531997980757');
    expect(printed).not.toContain('"oi"');
    expect(printed).toContain('0757');
  });

  test('warn e error usam o console correspondente', () => {
    const w = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const e = vi.spyOn(console, 'error').mockImplementation(() => {});
    logger.warn('a');
    logger.error('b', { secret: 'x' });
    expect(w).toHaveBeenCalledOnce();
    expect(e).toHaveBeenCalledOnce();
  });
});
