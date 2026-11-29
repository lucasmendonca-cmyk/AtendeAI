import { describe, expect, test } from 'vitest';
import { decodeCsvBytes, normalizePhone, parseCsv } from '../../src/crm/csv';

describe('csv', () => {
  test('CSV do Excel BR: ponto e vírgula, Latin-1, máscara', () => {
    const bytes = new Uint8Array(
      [...'Nome;Telefone;Etiquetas\nJo'].map(c => c.charCodeAt(0)).concat([0xe3, 0x6f], [...';(31) 99798-0757;vip,quente\nX;123\n'].map(c => c.charCodeAt(0))),
    );
    const { rows, errors } = parseCsv(decodeCsvBytes(bytes));
    expect(rows).toEqual([{ name: 'João', phone: '5531997980757', tags: ['vip', 'quente'] }]);
    expect(errors).toEqual([{ line: 3, reason: 'Telefone inválido' }]);
  });
  test('CSV com vírgula e aspas', () => {
    expect(parseCsv('name,phone\n"Silva, Ana",31997980757\n').rows[0]).toEqual({ name: 'Silva, Ana', phone: '5531997980757', tags: [] });
  });
  test('UTF-8 com BOM e cabeçalhos com acento/maiúsculas, etiquetas por |', () => {
    const bytes = new TextEncoder().encode('﻿NOME,Celular,Etiquetas\nAna,5531997980757,a|b\n');
    const { rows } = parseCsv(decodeCsvBytes(bytes));
    expect(rows).toEqual([{ name: 'Ana', phone: '5531997980757', tags: ['a', 'b'] }]);
  });
  test('aspas escapadas e quebra de linha dentro de aspas', () => {
    const { rows } = parseCsv('name,phone\n"A ""B""\nC",3133334444\n');
    expect(rows[0].name).toBe('A "B"\nC');
    expect(rows[0].phone).toBe('553133334444');
  });
  test('sem coluna de telefone gera erro', () => {
    const r = parseCsv('foo,bar\n1,2\n');
    expect(r.rows).toEqual([]);
    expect(r.errors.length).toBe(1);
  });
  test('normalizePhone', () => {
    expect(normalizePhone('(31) 99798-0757')).toBe('5531997980757');
    expect(normalizePhone('3133334444')).toBe('553133334444');
    expect(normalizePhone('5531997980757')).toBe('5531997980757');
    expect(normalizePhone('553133334444')).toBe('553133334444');
    expect(normalizePhone('123')).toBeNull();
    expect(normalizePhone('12345678901234')).toBeNull();
    expect(normalizePhone('')).toBeNull();
  });
});
