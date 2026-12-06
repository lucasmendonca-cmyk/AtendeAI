import type { GroupOp } from '../sync/manage';
import type { WriterCall } from '../sync/writer';

/** Única origem com quem o painel (iframe) conversa. */
export const WA_ORIGIN = 'https://web.whatsapp.com';

export type AppPage =
  | 'inicio' | 'licenca' | 'fluxos' | 'dashboard'
  | 'vendedores' | 'distribuicao' | 'config' | 'backup' | 'followup' | 'funil';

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
export type RuntimeMsg = { t: 'license:status' } | { t: 'app:open'; page: AppPage } | { t: 'group:op'; op: GroupOp }
  /** Painel sem a trava de escritor → painel escritor (outra aba). */
  | { t: 'sync:call'; call: WriterCall };

export type RuntimeReply<T extends RuntimeMsg> = T extends { t: 'group:op' }
  ? { ok: boolean; error?: string }
  : T extends { t: 'license:status' }
  ? { ok: boolean; status?: string; daysLeft?: number | null; error?: string }
  : { ok: boolean; error?: string };

export function sendRuntime<T extends RuntimeMsg>(m: T): Promise<RuntimeReply<T>> {
  return chrome.runtime.sendMessage(m) as Promise<RuntimeReply<T>>;
}

/** Eventos da página do WhatsApp Web (mundo MAIN) para o content script. */
export type WaEvent =
  | { t: 'wa:ready' }
  | { t: 'wa:me'; number: string }
  | { t: 'wa:message'; msg: InboundMsg }
  | { t: 'wa:outgoing'; chatId: string; msgId: string; fromBot: boolean }
  | { t: 'wa:chats'; chats: ChatSummary[] };

/** Comandos do content script para a página do WhatsApp Web. */
export type WaCommand =
  | {
      t: 'wa:send';
      reqId: string;
      chatId: string;
      /** Quem manda: 'bot' (runner) ou 'human' (painel). Só o do bot é marcado como do bot no eco. */
      origin: 'bot' | 'human';
      text?: string;
      attachment?: { name: string; mime: string; dataUrl: string };
    }
  | { t: 'wa:listChats'; reqId: string }
  | { t: 'wa:activeChat'; reqId: string }
  | { t: 'wa:typing'; chatId: string; on: boolean }
  | { t: 'wa:openChat'; chatId: string };

/** Resposta da página a um comando com `reqId`. */
export interface WaResult {
  t: 'wa:result';
  reqId: string;
  ok: boolean;
  msgId?: string;
  chatId?: string;
  error?: string;
}

/** Comando sem o `reqId` (a ponte coloca o seu). */
export type WaCommandInput = WaCommand extends infer C ? (C extends unknown ? Omit<C, 'reqId'> : never) : never;

/** Mensagem do painel (iframe) ao content script, sem resposta: pede o reenvio de wa:ready/wa:me. */
export type PanelHello = { t: 'panel:hello' };

/** Painel (iframe) ao content script, sem resposta: gaveta aberta (largura cheia) ou recolhida (só a faixa de ícones). */
export type PanelLayout = { t: 'panel:layout'; open: boolean };
