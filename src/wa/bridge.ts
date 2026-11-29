import type { WaCommand, WaCommandInput, WaEvent, WaResult } from '../shared/messages';

export interface WaSendResult { ok: boolean; msgId?: string; chatId?: string; error?: string }

export interface WaBridge {
  send(cmd: WaCommandInput): Promise<WaSendResult>;
  onEvent(cb: (e: WaEvent) => void): () => void;
  dispose(): void;
}

export const BRIDGE_TIMEOUT_MS = 30_000;
const NO_REPLY = new Set(['wa:typing', 'wa:openChat']);
const COMMANDS = new Set(['wa:send', 'wa:listChats', 'wa:activeChat', 'wa:typing', 'wa:openChat']);

/** Ponte entre o content script (mundo isolado) e o injected.js (mundo MAIN), via window.postMessage com nonce. */
export function createWaBridge(win: Window, nonce: string): WaBridge {
  const waiting = new Map<string, (r: WaSendResult) => void>();
  const subs = new Set<(e: WaEvent) => void>();
  let seq = 0;

  const onMessage = (ev: MessageEvent) => {
    if (ev.origin !== win.location.origin) return;
    if (ev.source && ev.source !== win) return;
    const d = ev.data as { __atendeai?: string; t?: string } | null;
    if (!d || typeof d !== 'object' || d.__atendeai !== nonce || typeof d.t !== 'string') return;
    if (COMMANDS.has(d.t)) return; // nossos próprios comandos
    const { __atendeai: _n, ...payload } = d as Record<string, unknown>;
    if (d.t === 'wa:result') {
      const r = payload as unknown as WaResult;
      const done = waiting.get(r.reqId);
      if (!done) return;
      waiting.delete(r.reqId);
      const out: WaSendResult = { ok: !!r.ok };
      if (r.msgId !== undefined) out.msgId = r.msgId;
      if (r.chatId !== undefined) out.chatId = r.chatId;
      if (r.error !== undefined) out.error = r.error;
      done(out);
      return;
    }
    for (const cb of [...subs]) cb(payload as unknown as WaEvent);
  };
  win.addEventListener('message', onMessage);

  const post = (payload: object) => win.postMessage({ __atendeai: nonce, ...payload }, win.location.origin);

  return {
    send(cmd) {
      if (NO_REPLY.has(cmd.t)) {
        post(cmd);
        return Promise.resolve({ ok: true });
      }
      const reqId = `${Date.now().toString(36)}-${++seq}`;
      return new Promise<WaSendResult>((resolve) => {
        const timer = setTimeout(() => {
          waiting.delete(reqId);
          resolve({ ok: false, error: 'timeout' });
        }, BRIDGE_TIMEOUT_MS);
        waiting.set(reqId, (r) => {
          clearTimeout(timer);
          resolve(r);
        });
        post({ ...cmd, reqId } as WaCommand);
      });
    },
    onEvent(cb) {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    dispose() {
      win.removeEventListener('message', onMessage);
      subs.clear();
      waiting.clear();
    },
  };
}
