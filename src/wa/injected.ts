// Roda no mundo MAIN da página do WhatsApp Web. WA-JS vai empacotado (sem código remoto).
import './wpp-config';
import '@wppconnect/wa-js';
import type * as WppApi from '@wppconnect/wa-js';
import type { WaCommand, WaEvent, WaResult } from '../shared/messages';
import { chatToSummary, createBotTracker, msgToInbound, numberOf } from './map';

const WPP = (self as unknown as { WPP: typeof WppApi }).WPP;
const NONCE = document.currentScript?.getAttribute('data-nonce') ?? '';
const COMMANDS = new Set(['wa:send', 'wa:listChats', 'wa:activeChat', 'wa:typing', 'wa:openChat']);
const tracker = createBotTracker();

function emit(e: WaEvent | WaResult) {
  window.postMessage({ __atendeai: NONCE, ...e }, location.origin);
}

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 200);

async function run(cmd: WaCommand): Promise<void> {
  switch (cmd.t) {
    case 'wa:send': {
      const done = tracker.begin(cmd.chatId);
      let msgId: string | undefined;
      try {
        const r = cmd.attachment
          ? await WPP.chat.sendFileMessage(cmd.chatId, cmd.attachment.dataUrl, {
              type: 'auto-detect',
              filename: cmd.attachment.name,
              mimetype: cmd.attachment.mime,
              caption: cmd.text,
              createChat: true,
            })
          : await WPP.chat.sendTextMessage(cmd.chatId, cmd.text ?? '', { createChat: true });
        msgId = r.id;
      } finally {
        done(msgId);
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
    if (msg.fromMe) emit({ t: 'wa:outgoing', chatId: msg.chatId, msgId: msg.id, fromBot: tracker.isBot(msg.id, msg.chatId) });
    else emit({ t: 'wa:message', msg });
  });
  emit({ t: 'wa:ready' });
  WPP.loader.onLoggedIn(() => emit({ t: 'wa:me', number: numberOf(WPP.conn.getMyUserId()) }));
}

if (NONCE) {
  if (WPP.isReady) start();
  else WPP.loader.onReady(start);
}
