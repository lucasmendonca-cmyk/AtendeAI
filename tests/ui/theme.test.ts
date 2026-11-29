import { describe, expect, test } from 'vitest';
import { PALETTES, applyPalette } from '../../src/ui/theme';

describe('tema', () => {
  test('paletas com as cores do spec', () => {
    expect(PALETTES.brisa).toMatchObject({ primary: '#5B8DEF', accent: '#7FD1B9' });
    expect(PALETTES.salvia).toMatchObject({ primary: '#6B9080', accent: '#D9B98C' });
    expect(PALETTES.lavanda).toMatchObject({ primary: '#8B7FD4', accent: '#F4B8A0' });
  });

  test('applyPalette define as variáveis CSS', () => {
    applyPalette('salvia');
    const s = document.documentElement.style;
    expect(s.getPropertyValue('--aa-primary')).toBe('#6B9080');
    expect(s.getPropertyValue('--aa-accent')).toBe('#D9B98C');
    expect(s.getPropertyValue('--aa-bg')).toBe(PALETTES.salvia.bg);
    expect(s.getPropertyValue('--aa-text')).toBe(PALETTES.salvia.text);
  });
});
