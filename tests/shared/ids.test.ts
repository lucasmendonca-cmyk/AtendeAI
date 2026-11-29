import { describe, expect, test } from 'vitest';
import { isIndividualChat } from '../../src/shared/ids';

describe('isIndividualChat', () => {
  test('aceita só @c.us e @lid', () => {
    expect(isIndividualChat('5531999@c.us')).toBe(true);
    expect(isIndividualChat('123@lid')).toBe(true);
    expect(isIndividualChat('123@g.us')).toBe(false);
    expect(isIndividualChat('status@broadcast')).toBe(false);
    expect(isIndividualChat('123@broadcast')).toBe(false);
    expect(isIndividualChat('')).toBe(false);
    expect(isIndividualChat('@c.us')).toBe(false);
  });
});
