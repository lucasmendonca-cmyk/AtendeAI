import { describe, expect, test } from 'vitest';
import { isWithinHours, leadAccess, nextOpeningDate, shouldBotStart } from '../../src/crm/ownership';
import type { InboundMsg } from '../../src/shared/messages';
import type { Lead, Perms, Seller, Settings, WeekHours } from '../../src/shared/types';

const CHAT = '5531988887777@c.us';
const now = new Date(2026, 10, 30, 10, 0); // segunda-feira, 10:00 (hora local)
const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString();
const week = (v: { open: string; close: string } | null): WeekHours => ({ 0: v, 1: v, 2: v, 3: v, 4: v, 5: v, 6: v });

function defaults(): Settings {
  return {
    role: 'gerente', pcId: 'pc1', sellerId: null, palette: 'brisa', botEnabled: false, retornoDias: 30,
    hours: week({ open: '00:00', close: '24:00' }), awayMessage: 'Fechado', storeContent: false,
    distribution: { mode: 'manual', members: [], weights: {}, cursor: 0, assigned: {} },
    managerServes: true, ai: { provider: null, keyEnc: null },
  };
}
const m = (p: Partial<InboundMsg> = {}): InboundMsg => ({
  id: 'x', chatId: CHAT, isGroup: false, isStatus: false, fromMe: false, body: 'oi', at: now.toISOString(), senderName: '', ...p,
});
const lead = (p: Partial<Lead> = {}): Lead => ({
  id: CHAT, phone: '5531988887777', name: '', ownerId: null, provisional: false, stage: 'novo', tags: [],
  botActive: false, noAutomation: false, followupAttempts: 0, followupLastAt: null,
  lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [], ...p,
});

describe('shouldBotStart', () => {
  test('bot desligado por padrão não age', () => expect(shouldBotStart({ lead: null, msg: m(), settings: defaults(), now, hasActiveSession: false })).toBe(false));
  test('contato novo inicia; conversa em andamento não; volta após 30 dias inicia', () => {
    const s = { ...defaults(), botEnabled: true };
    expect(shouldBotStart({ lead: null, msg: m(), settings: s, now, hasActiveSession: false })).toBe(true);
    expect(shouldBotStart({ lead: lead({ lastInboundAt: daysAgo(2) }), msg: m(), settings: s, now, hasActiveSession: false })).toBe(false);
    expect(shouldBotStart({ lead: lead({ lastInboundAt: daysAgo(31), lastOutboundAt: daysAgo(31) }), msg: m(), settings: s, now, hasActiveSession: false })).toBe(true);
    expect(shouldBotStart({ lead: null, msg: m({ isGroup: true }), settings: s, now, hasActiveSession: false })).toBe(false);
  });
  test('conversa recente por mensagem nossa também bloqueia; retornoDias configurável', () => {
    const s = { ...defaults(), botEnabled: true };
    expect(shouldBotStart({ lead: lead({ lastInboundAt: daysAgo(40), lastOutboundAt: daysAgo(1) }), msg: m(), settings: s, now, hasActiveSession: false })).toBe(false);
    expect(shouldBotStart({ lead: lead({ lastInboundAt: daysAgo(8) }), msg: m(), settings: { ...s, retornoDias: 7 }, now, hasActiveSession: false })).toBe(true);
    expect(shouldBotStart({ lead: lead(), msg: m(), settings: s, now, hasActiveSession: false })).toBe(true);
  });
  test('status, fromMe, não automatizar, sessão ativa e chat que não é contato: não inicia', () => {
    const s = { ...defaults(), botEnabled: true };
    const base = { lead: null, settings: s, now, hasActiveSession: false };
    expect(shouldBotStart({ ...base, msg: m({ isStatus: true }) })).toBe(false);
    expect(shouldBotStart({ ...base, msg: m({ fromMe: true }) })).toBe(false);
    expect(shouldBotStart({ ...base, msg: m({ chatId: '123-456@g.us' }) })).toBe(false);
    expect(shouldBotStart({ ...base, hasActiveSession: true, msg: m() })).toBe(false);
    expect(shouldBotStart({ ...base, lead: lead({ noAutomation: true }), msg: m() })).toBe(false);
  });
});

describe('horário', () => {
  const h: WeekHours = { ...week({ open: '09:00', close: '17:00' }), 0: null, 6: null };
  test('abertura inclusiva, fechamento exclusivo, dia fechado', () => {
    expect(isWithinHours(h, new Date(2026, 10, 30, 9, 0))).toBe(true);
    expect(isWithinHours(h, new Date(2026, 10, 30, 16, 59))).toBe(true);
    expect(isWithinHours(h, new Date(2026, 10, 30, 17, 0))).toBe(false);
    expect(isWithinHours(h, new Date(2026, 10, 30, 8, 59))).toBe(false);
    expect(isWithinHours(h, new Date(2026, 10, 29, 12, 0))).toBe(false); // domingo
  });
  test('próxima abertura', () => {
    expect(nextOpeningDate(h, new Date(2026, 10, 30, 8, 0))).toBe('2026-11-30'); // segunda antes de abrir
    expect(nextOpeningDate(h, new Date(2026, 10, 30, 18, 0))).toBe('2026-12-01'); // segunda depois de fechar
    expect(nextOpeningDate(h, new Date(2026, 11, 4, 18, 0))).toBe('2026-12-07'); // sexta → segunda
    expect(nextOpeningDate(week(null), now)).toBe('nunca');
  });
});

describe('leadAccess', () => {
  const perms = (p: Partial<Perms>): Perms => ({ transferir: false, moverFunil: true, pegarFila: false, verOutros: false, etiquetas: true, importarCsv: false, dashProprio: true, dashGeral: false, distribuir: false, ...p });
  const me = (p: Partial<Perms> = {}): Seller => ({ id: 's2', name: 'Ana', color: '#000', pcId: 'pc2', absent: false, perms: perms(p) });
  test('gerente edita tudo', () => expect(leadAccess({ ownerId: 's9' }, 'gerente', null)).toBe('editar'));
  test('vendedor: próprios editáveis; sem dono só com pegarFila; outros só com verOutros', () => {
    expect(leadAccess({ ownerId: 's2' }, 'vendedor', me())).toBe('editar');
    expect(leadAccess({ ownerId: null }, 'vendedor', me())).toBeNull();
    expect(leadAccess(null, 'vendedor', me({ pegarFila: true }))).toBe('pegar');
    expect(leadAccess({ ownerId: 's9' }, 'vendedor', me({ pegarFila: true }))).toBeNull();
    expect(leadAccess({ ownerId: 's9' }, 'vendedor', me({ verOutros: true }))).toBe('ler');
    expect(leadAccess({ ownerId: null }, 'vendedor', me({ verOutros: true }))).toBe('ler');
    expect(leadAccess({ ownerId: 's2' }, 'vendedor', null)).toBeNull();
  });
});
