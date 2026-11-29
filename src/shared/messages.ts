export type AppPage =
  | 'inicio' | 'licenca' | 'fluxos' | 'dashboard'
  | 'vendedores' | 'config' | 'backup' | 'followup';

export interface InboundMsg {
  id: string;
  chatId: string;
  isGroup: boolean;
  isStatus: boolean;
  fromMe: boolean;
  body: string;
  at: string;
  senderName: string;
}

export interface ChatSummary {
  chatId: string;
  name: string;
  unread: number;
  lastAt: string;
  isGroup: boolean;
}

/** Mensagens da extensão para o service worker. */
export type RuntimeMsg = { t: 'license:status' } | { t: 'app:open'; page: AppPage };

export type RuntimeReply<T extends RuntimeMsg> = T extends { t: 'license:status' }
  ? { ok: boolean; status?: string; daysLeft?: number | null; error?: string }
  : { ok: boolean; error?: string };

export function sendRuntime<T extends RuntimeMsg>(m: T): Promise<RuntimeReply<T>> {
  return chrome.runtime.sendMessage(m) as Promise<RuntimeReply<T>>;
}

/** Eventos da página do WhatsApp Web (mundo MAIN) para o content script. */
export type WaEvent =
  | { t: 'wa:ready' }
  | { t: 'wa:message'; msg: InboundMsg }
  | { t: 'wa:outgoing'; chatId: string; msgId: string; fromBot: boolean }
  | { t: 'wa:chats'; chats: ChatSummary[] };

/** Comandos do content script para a página do WhatsApp Web. */
export type WaCommand =
  | {
      t: 'wa:send';
      reqId: string;
      chatId: string;
      text?: string;
      attachment?: { name: string; mime: string; dataUrl: string };
    }
  | { t: 'wa:listChats'; reqId: string }
  | { t: 'wa:typing'; chatId: string; on: boolean }
  | { t: 'wa:openChat'; chatId: string };
