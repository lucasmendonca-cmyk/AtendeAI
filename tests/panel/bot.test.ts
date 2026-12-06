// @vitest-environment node
import 'fake-indexeddb/auto';
import { beforeEach, expect, test, vi } from 'vitest';
import { db } from '../../src/crm/db';
import { EXAMPLE_FLOW } from '../../src/flow/schema';
import { distributeLocal, startBot } from '../../src/panel/bot';
import { sendReply } from '../../src/panel/sendReply';
import type { WaClient } from '../../src/panel/useWa';
import type { InboundMsg, WaCommandInput, WaEvent, WaResult } from '../../src/shared/messages';
import { createBotTracker, trackSend } from '../../src/wa/map';

const CHAT = '5531988887777@c.us';
const OPEN = { open: '00:00', close: '24:00' };
const m = (p: Partial<InboundMsg>): InboundMsg => ({
  id: 'x', chatId: CHAT, isGroup: false, isStatus: false, fromMe: false, body: 'oi', at: new Date().toISOString(), senderName: '', ...p,
});

/** WhatsApp simulado com o rastreador de verdade: cada envio gera o eco `wa:outgoing` como em injected.ts. */
function fakeWa() {
  const tracker = createBotTracker();
  const listeners = new Set<(e: WaEvent) => void>();
  const emit = (e: WaEvent) => listeners.forEach((fn) => fn(e));
  const sent: { origin: string; text?: string }[] = [];
  let n = 0;
  const wa: WaClient = {
    async send(cmd: WaCommandInput): Promise<WaResult> {
      if (cmd.t !== 'wa:send') return { t: 'wa:result', reqId: '', ok: true };
      const track = trackSend(tracker, { chatId: cmd.chatId, origin: cmd.origin, text: cmd.text });
      const id = `true_${cmd.chatId}_M${++n}`;
      sent.push({ origin: cmd.origin, text: cmd.text });
      emit({ t: 'wa:outgoing', chatId: cmd.chatId, msgId: id, fromBot: tracker.isBot(id, cmd.chatId, { body: cmd.text }) });
      track.done(id);
      return { t: 'wa:result', reqId: '', ok: true, msgId: id };
    },
    onEvent(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    dispose() { listeners.clear(); },
  };
  return { wa, emit, sent };
}

beforeEach(async () => {
  await db.delete();
  await db.open();
  await db.kv.put({ key: 'settings', value: { botEnabled: true, hours: { 0: OPEN, 1: OPEN, 2: OPEN, 3: OPEN, 4: OPEN, 5: OPEN, 6: OPEN } } });
  await db.kv.put({ key: 'flow:active', value: EXAMPLE_FLOW });
});

test('resposta rápida do painel numa conversa com o bot ativo: bot sai e não envia mais', async () => {
  const { wa, emit, sent } = fakeWa();
  const stop = startBot(wa, () => false, { delay: async () => {}, random: () => 0 });
  emit({ t: 'wa:message', msg: m({ id: 'a' }) });
  await vi.waitFor(async () => expect((await db.botSessions.get(CHAT))?.at).toBe('b2'));
  expect(sent).toEqual([{ origin: 'bot', text: 'Olá, !' }, { origin: 'bot', text: '1 Preços 2 Atendente' }]);

  expect(await sendReply(wa, CHAT, { text: 'Oi! Sou a Ana, vou te atender.', attachments: [] })).toEqual({ ok: true });
  await vi.waitFor(async () => expect((await db.leads.get(CHAT))!.history.at(-1)?.type).toBe('bot_saiu'));
  expect((await db.botSessions.get(CHAT))!.done).toBe(true);

  emit({ t: 'wa:message', msg: m({ id: 'b', body: '1' }) });
  await new Promise((r) => setTimeout(r, 50));
  expect(sent.filter((x) => x.origin === 'bot')).toHaveLength(2);
  stop();
});

test('sem pasta (um só PC): distributeLocal dá o lead ao gerente quando ele tem cadastro; nunca troca dono com onlyUnowned', async () => {
  const base = { id: CHAT, phone: '5531988887777', name: 'Ana', ownerId: null, provisional: false, stage: 'novo' as const, tags: [], botActive: false, noAutomation: false, followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [] };
  await db.leads.put(base);
  // Sem cadastro do gerente (nunca sincronizou com pasta): fica sem dono. settings.managerServes não conta.
  await db.kv.put({ key: 'settings', value: { sellerId: 'g1', managerServes: true } });
  await distributeLocal(CHAT, 'Pediu atendente');
  expect((await db.leads.get(CHAT))?.ownerId).toBeNull();
  const PC = '00000000-0000-4000-8000-000000000001';
  await db.kv.put({ key: 'group', value: { sellers: [{ id: 'g1', name: 'Lia', color: '#000', pcId: PC, absent: false, perms: {} }], pcs: { [PC]: { sellerId: 'g1', approved: true, role: 'gerente', joinedAt: 'x' } } } });
  await distributeLocal(CHAT, 'Contato novo', { onlyUnowned: true });
  expect(await db.leads.get(CHAT)).toMatchObject({ ownerId: 'g1', history: [expect.objectContaining({ type: 'atribuido', to: 'g1', reason: 'Contato novo' })] });
  await db.leads.update(CHAT, { ownerId: 's9' });
  await distributeLocal(CHAT, 'Contato novo', { onlyUnowned: true });
  expect((await db.leads.get(CHAT))!.ownerId).toBe('s9');
});
