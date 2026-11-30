import type { ChatSummary, InboundMsg } from '../shared/messages';

/** Formas mínimas do que o WA-JS devolve; só lemos o que usamos. */
interface WidLike { _serialized?: string; user?: string }

export function numberOf(wid: WidLike | string | undefined | null): string {
  if (!wid) return '';
  if (typeof wid === 'string') return wid.split('@')[0] ?? '';
  return wid.user ?? (wid._serialized ?? '').split('@')[0] ?? '';
}

const iso = (t: unknown) => new Date((typeof t === 'number' ? t : 0) * 1000).toISOString();

export function msgToInbound(m: any): InboundMsg {
  const fromMe = !!m.id?.fromMe;
  const chatId: string = m.id?.remote?._serialized ?? (fromMe ? m.to : m.from)?._serialized ?? '';
  return {
    id: m.id?._serialized ?? '',
    chatId,
    isGroup: !!m.isGroupMsg || chatId.endsWith('@g.us'),
    isStatus: !!m.isStatusV3 || chatId === 'status@broadcast',
    fromMe,
    body: typeof m.body === 'string' ? m.body : '',
    at: iso(m.t),
    senderName: typeof m.notifyName === 'string' ? m.notifyName : '',
  };
}

export function chatToSummary(c: any): ChatSummary {
  const chatId: string = c.id?._serialized ?? '';
  return {
    chatId,
    name: c.formattedTitle || c.name || numberOf(chatId),
    unread: typeof c.unreadCount === 'number' && c.unreadCount > 0 ? c.unreadCount : 0,
    lastAt: iso(c.t),
    isGroup: !!c.isGroup || chatId.endsWith('@g.us'),
  };
}

export const BOT_PENDING_TTL_MS = 15_000;
const MAX_IDS = 2000;

/** Parte do que identifica uma mensagem enviada (para casar com o envio pendente do bot). */
export interface SentSignature { body?: string; caption?: string; filename?: string }
export interface SendExpectation { text?: string; attachmentName?: string }

/**
 * Chave do id: `<fromMe>_<remote>_<ID>[_<participante>]` vira `<ID>`; um id simples fica como está.
 * (O participante de grupo nunca pode ser a chave: colidiria entre todas as mensagens do grupo.)
 */
const idKey = (id: string) => {
  const parts = id.split('_');
  return parts.length >= 3 && (parts[0] === 'true' || parts[0] === 'false') ? parts[2]! : id;
};
const norm = (s: string | undefined) => s?.trim();

/**
 * Distingue mensagens enviadas pelo bot das digitadas por uma pessoa.
 * O evento da mensagem pode chegar antes de o envio devolver o id. Por isso cada envio pendente
 * reserva UMA mensagem nossa daquela conversa com o mesmo conteúdo (texto ou nome do arquivo),
 * e a reserva expira após o TTL. Nada além disso é tratado como do bot.
 */
export type BotTracker = ReturnType<typeof createBotTracker>;

/**
 * Prepara o rastreio de um envio. Só `origin: 'bot'` reserva o eco como do bot; qualquer outro
 * (envio do painel feito por uma pessoa) fica como humano e tira o bot da conversa.
 */
export function trackSend(
  tracker: BotTracker,
  cmd: { chatId: string; origin?: unknown; text?: string; attachmentName?: string },
): { done(msgId: string | undefined): void; late(msgId: string | undefined): void } {
  if (cmd.origin !== 'bot') return { done: () => {}, late: () => {} };
  const done = tracker.begin(cmd.chatId, { text: cmd.text, attachmentName: cmd.attachmentName });
  return { done, late: (id) => tracker.record(id) };
}

export function createBotTracker(now: () => number = Date.now) {
  const ids = new Set<string>();
  const pending = new Set<{ chatId: string; expect: SendExpectation; expires: number }>();
  const remember = (id: string) => {
    ids.add(idKey(id));
    if (ids.size > MAX_IDS) ids.delete(ids.values().next().value as string);
  };
  const purge = () => {
    const t = now();
    for (const p of pending) if (p.expires <= t) pending.delete(p);
  };
  const matches = (e: SendExpectation, sig: SentSignature) =>
    e.attachmentName !== undefined
      ? sig.filename === e.attachmentName || (!!e.text && norm(sig.caption) === norm(e.text))
      : e.text !== undefined && norm(sig.body) === norm(e.text);
  return {
    begin(chatId: string, expect: SendExpectation): (msgId: string | undefined) => void {
      const entry = { chatId, expect, expires: now() + BOT_PENDING_TTL_MS };
      pending.add(entry);
      return (msgId) => {
        pending.delete(entry);
        if (msgId) remember(msgId);
      };
    },
    /** Registra o id de um envio que terminou depois de o tempo limite ter estourado. */
    record(msgId: string | undefined) {
      if (msgId) remember(msgId);
    },
    isBot(msgId: string, chatId: string, sig: SentSignature = {}): boolean {
      if (ids.has(idKey(msgId))) return true;
      purge();
      for (const p of pending) {
        if (p.chatId === chatId && matches(p.expect, sig)) {
          pending.delete(p);
          remember(msgId);
          return true;
        }
      }
      return false;
    },
  };
}
