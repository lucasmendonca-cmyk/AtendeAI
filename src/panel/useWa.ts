import { useEffect, useState } from 'react';
import type { WaCommandInput, WaEvent, WaResult } from '../shared/messages';

export const WA_ORIGIN = 'https://web.whatsapp.com';
const DEFAULT_TIMEOUT_MS = 20_000;

export interface WaClient {
  send(cmd: WaCommandInput): Promise<WaResult>;
  onEvent(fn: (e: WaEvent) => void): () => void;
  dispose(): void;
}

interface Options {
  parent?: { postMessage(msg: unknown, targetOrigin: string): void };
  win?: Window;
  timeoutMs?: number;
}

const EVENT_TYPES = new Set(['wa:ready', 'wa:me', 'wa:message', 'wa:outgoing', 'wa:chats']);

/** Cliente do painel para a ponte (relay do content script). Só fala com a origem do WhatsApp Web. */
export function createWaClient({ parent = window.parent, win = window, timeoutMs = DEFAULT_TIMEOUT_MS }: Options = {}): WaClient {
  const pending = new Map<string, (r: WaResult) => void>();
  const listeners = new Set<(e: WaEvent) => void>();
  let seq = 0;

  const onMessage = (ev: MessageEvent) => {
    if (ev.origin !== WA_ORIGIN) return;
    const d = ev.data as { t?: unknown; reqId?: unknown } | null;
    if (!d || typeof d !== 'object' || typeof d.t !== 'string') return;
    if (d.t === 'wa:result') {
      if (typeof d.reqId !== 'string') return;
      const done = pending.get(d.reqId);
      if (done) done(d as WaResult);
    } else if (EVENT_TYPES.has(d.t)) {
      listeners.forEach((fn) => fn(d as WaEvent));
    }
  };
  win.addEventListener('message', onMessage);
  parent.postMessage({ t: 'panel:hello' }, WA_ORIGIN);

  return {
    send(cmd) {
      const reqId = `p${Date.now().toString(36)}-${++seq}`;
      return new Promise<WaResult>((resolve) => {
        const finish = (r: WaResult) => {
          clearTimeout(timer);
          pending.delete(reqId);
          resolve(r);
        };
        const timer = setTimeout(() => finish({ t: 'wa:result', reqId, ok: false, error: 'timeout' }), timeoutMs);
        pending.set(reqId, finish);
        parent.postMessage({ ...cmd, reqId }, WA_ORIGIN);
      });
    },
    onEvent(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    dispose() {
      win.removeEventListener('message', onMessage);
      listeners.clear();
      pending.clear();
    },
  };
}

/**
 * Um cliente por painel; encerra quando o componente sai.
 * Não use <StrictMode> no painel: ele desmonta e remonta o componente, e o cliente já encerrado seria reaproveitado.
 */
export function useWa(): WaClient {
  const [client] = useState(() => createWaClient());
  useEffect(() => () => client.dispose(), [client]);
  return client;
}
