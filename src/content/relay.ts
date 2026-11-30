import type { WaBridge } from '../wa/bridge';
import type { PanelLayout, WaCommandInput, WaEvent } from '../shared/messages';

const ALLOWED = new Set(['wa:send', 'wa:listChats', 'wa:activeChat', 'wa:typing', 'wa:openChat']);

export interface PanelRelayOptions {
  win: Window;
  iframe: HTMLIFrameElement;
  extensionId: string;
  bridge: Pick<WaBridge, 'send' | 'onEvent'>;
  /** Painel pediu largura cheia (`true`) ou só a faixa de ícones (`false`). */
  onLayout?: (open: boolean) => void;
}

/**
 * Liga o iframe do painel à ponte: eventos da página vão para o iframe e comandos do iframe
 * (somente da origem da extensão e da janela do próprio iframe) vão para a página.
 */
export function createPanelRelay({ win, iframe, extensionId, bridge, onLayout }: PanelRelayOptions): { dispose(): void } {
  const origin = `chrome-extension://${extensionId}`;
  const toPanel = (payload: object) => iframe.contentWindow?.postMessage(payload, origin);

  // wa:ready e wa:me só acontecem uma vez; guardamos para o iframe que carregar depois (ou recarregar).
  let ready: WaEvent | null = null;
  let me: WaEvent | null = null;
  const replay = () => {
    if (ready) toPanel(ready);
    if (me) toPanel(me);
  };
  const offEvents = bridge.onEvent((e: WaEvent) => {
    if (e.t === 'wa:ready') ready = e;
    else if (e.t === 'wa:me') me = e;
    toPanel(e);
  });
  iframe.addEventListener('load', replay);

  const onMessage = (ev: MessageEvent) => {
    if (ev.origin !== origin) return;
    if (!iframe.contentWindow || ev.source !== iframe.contentWindow) return;
    const d = ev.data as { t?: unknown; reqId?: unknown } | null;
    if (!d || typeof d !== 'object' || typeof d.t !== 'string') return;
    if (d.t === 'panel:hello') return replay();
    if (d.t === 'panel:layout') {
      const open = (d as Partial<PanelLayout>).open;
      if (typeof open === 'boolean') onLayout?.(open);
      return;
    }
    if (!ALLOWED.has(d.t)) return;
    const { reqId, ...cmd } = d as { reqId?: string } & Record<string, unknown>;
    void bridge.send(cmd as unknown as WaCommandInput).then((res) => {
      if (typeof reqId === 'string') toPanel({ t: 'wa:result', reqId, ...res });
    });
  };
  win.addEventListener('message', onMessage);

  return {
    dispose() {
      offEvents();
      iframe.removeEventListener('load', replay);
      win.removeEventListener('message', onMessage);
    },
  };
}
