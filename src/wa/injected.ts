// Roda no mundo MAIN da página do WhatsApp Web. WA-JS vai empacotado (sem código remoto).
import './wpp-config';
import '@wppconnect/wa-js';
import type * as WppApi from '@wppconnect/wa-js';
import type { WaCommand, WaEvent, WaResult } from '../shared/messages';
import { chatToSummary, createBotTracker, msgToInbound, numberOf, trackSend } from './map';

const WPP = (self as unknown as { WPP: typeof WppApi }).WPP;
const NONCE = document.currentScript?.getAttribute('data-nonce') ?? '';
const COMMANDS = new Set(['wa:send', 'wa:listChats', 'wa:activeChat', 'wa:typing', 'wa:openChat']);
const tracker = createBotTracker();

function emit(e: WaEvent | WaResult) {
  window.postMessage({ __atendeai: NONCE, ...e }, location.origin);
}

const SEND_TIMEOUT_MS = 30_000;
function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const t = new Promise<never>((_, rej) => (timer = setTimeout(() => rej(new Error('timeout')), ms)));
  return Promise.race([p, t]).finally(() => clearTimeout(timer));
}

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 200);

async function run(cmd: WaCommand): Promise<void> {
  switch (cmd.t) {
    case 'wa:send': {
      const text = cmd.text?.trim() ? cmd.text : undefined;
      if (!text && !cmd.attachment) {
        emit({ t: 'wa:result', reqId: cmd.reqId, ok: false, error: 'nada para enviar' });
        return;
      }
      // Sem conexão: recusa antes de enviar (o runner sabe que nada saiu e pode tentar de novo).
      if (!WPP.conn.isMainReady() || !WPP.conn.isOnline()) {
        emit({ t: 'wa:result', reqId: cmd.reqId, ok: false, error: 'offline' });
        return;
      }
      const track = trackSend(tracker, { chatId: cmd.chatId, origin: cmd.origin, text, attachmentName: cmd.attachment?.name });
      let msgId: string | undefined;
      try {
        const sending = cmd.attachment
          ? WPP.chat.sendFileMessage(cmd.chatId, cmd.attachment.dataUrl, {
              type: 'auto-detect',
              filename: cmd.attachment.name,
              mimetype: cmd.attachment.mime,
              caption: cmd.text,
              createChat: true,
            })
          : WPP.chat.sendTextMessage(cmd.chatId, text ?? '', { createChat: true });
        // Se estourar o tempo mas o envio terminar depois, o id ainda é registrado como do bot.
        sending.then((x) => track.late(x.id), () => {});
        const r = await withTimeout(sending, SEND_TIMEOUT_MS);
        msgId = r.id;
      } finally {
        track.done(msgId);
      }
      emit({ t: 'wa:result', reqId: cmd.reqId, ok: true, msgId });
      return;
    }
    case 'wa:listChats': {
      const chats = await WPP.chat.list();
      emit({ t: 'wa:chats', chats: chats.map(chatToSummary) });
      emit({ t: 'wa:result', reqId: cmd.reqId, ok: true });
      return;
    }
    case 'wa:activeChat': {
      const chatId = WPP.chat.getActiveChat()?.id?._serialized;
      emit({ t: 'wa:result', reqId: cmd.reqId, ok: !!chatId, chatId, error: chatId ? undefined : 'nenhuma conversa aberta' });
      return;
    }
    case 'wa:typing':
      await (cmd.on ? WPP.chat.markIsComposing(cmd.chatId) : WPP.chat.markIsPaused(cmd.chatId));
      return;
    case 'wa:openChat':
      await WPP.chat.openChatBottom(cmd.chatId);
      return;
  }
}

window.addEventListener('message', (ev) => {
  if (ev.source !== window || ev.origin !== location.origin) return;
  const d = ev.data as (WaCommand & { __atendeai?: string }) | null;
  if (!NONCE || !d || typeof d !== 'object' || d.__atendeai !== NONCE || !COMMANDS.has(d.t)) return;
  run(d).catch((e) => {
    if ('reqId' in d && d.reqId) emit({ t: 'wa:result', reqId: d.reqId, ok: false, error: errText(e) });
  });
});

function start() {
  WPP.on('chat.new_message', (m) => {
    const msg = msgToInbound(m);
    if (!msg.id || msg.isStatus) return;
    if (msg.fromMe) emit({ t: 'wa:outgoing', chatId: msg.chatId, msgId: msg.id, fromBot: tracker.isBot(msg.id, msg.chatId, { body: msg.body, caption: (m as any).caption, filename: (m as any).filename }) });
    else emit({ t: 'wa:message', msg });
  });
  emit({ t: 'wa:ready' });
  WPP.loader.onLoggedIn(() => emit({ t: 'wa:me', number: numberOf(WPP.conn.getMyUserId()) }));
}

if (NONCE) {
  if (WPP.isReady) start();
  else WPP.loader.onReady(start);
}
