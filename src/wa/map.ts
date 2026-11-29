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

/**
 * Distingue mensagens enviadas pelo bot das digitadas por uma pessoa.
 * O evento da mensagem pode chegar antes de o envio devolver o id; por isso, enquanto
 * há envio pendente naquela conversa, uma mensagem nossa nova é tratada como do bot.
 */
export function createBotTracker() {
  const ids = new Set<string>();
  const pending = new Map<string, number>();
  return {
    begin(chatId: string): (msgId: string | undefined) => void {
      pending.set(chatId, (pending.get(chatId) ?? 0) + 1);
      return (msgId) => {
        if (msgId) ids.add(msgId);
        const n = (pending.get(chatId) ?? 1) - 1;
        if (n > 0) pending.set(chatId, n);
        else pending.delete(chatId);
      };
    },
    isBot(msgId: string, chatId: string): boolean {
      if (ids.has(msgId)) return true;
      if ((pending.get(chatId) ?? 0) > 0) {
        ids.add(msgId);
        return true;
      }
      return false;
    },
  };
}
