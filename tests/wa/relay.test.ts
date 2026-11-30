import { afterEach, describe, expect, test, vi } from 'vitest';
import { createPanelRelay } from '../../src/content/relay';

const EXT = 'abcdefgh';
const ORIGIN = `chrome-extension://${EXT}`;
const tick = () => new Promise((r) => setTimeout(r, 0));

function setup(onLayout?: (open: boolean) => void) {
  const iframe = document.createElement('iframe');
  document.body.appendChild(iframe);
  const iframeWin = iframe.contentWindow!;
  const postToPanel = vi.spyOn(iframeWin, 'postMessage').mockImplementation((() => {}) as any);
  let listener: ((e: any) => void) | null = null;
  const bridge = {
    send: vi.fn(async () => ({ ok: true, msgId: 'm1' })),
    onEvent: vi.fn((cb: (e: any) => void) => {
      listener = cb;
      return () => (listener = null);
    }),
  };
  const relay = createPanelRelay({ win: window, iframe, extensionId: EXT, bridge, onLayout });
  const fromPanel = (data: any, opts: { origin?: string; source?: any } = {}) =>
    window.dispatchEvent(new MessageEvent('message', { data, origin: opts.origin ?? ORIGIN, source: opts.source === undefined ? iframeWin : opts.source }));
  return { iframe, iframeWin, postToPanel, bridge, relay, fromPanel, emit: (e: any) => listener?.(e) };
}

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('createPanelRelay', () => {
  test('encaminha eventos da página ao iframe com alvo exato', () => {
    const t = setup();
    t.emit({ t: 'wa:ready' });
    expect(t.postToPanel).toHaveBeenCalledWith({ t: 'wa:ready' }, ORIGIN);
    t.relay.dispose();
  });

  test('aceita comando do iframe com origem e fonte corretas e devolve o resultado com o reqId do painel', async () => {
    const t = setup();
    t.fromPanel({ t: 'wa:send', reqId: 'p1', origin: 'human', chatId: 'a@c.us', text: 'oi' });
    await tick();
    expect(t.bridge.send).toHaveBeenCalledWith({ t: 'wa:send', origin: 'human', chatId: 'a@c.us', text: 'oi' });
    expect(t.postToPanel).toHaveBeenCalledWith({ t: 'wa:result', reqId: 'p1', ok: true, msgId: 'm1' }, ORIGIN);
    t.relay.dispose();
  });

  test('rejeita origem errada, fonte errada e comando desconhecido', async () => {
    const t = setup();
    t.fromPanel({ t: 'wa:send', reqId: 'p1', chatId: 'a' }, { origin: 'https://web.whatsapp.com' });
    t.fromPanel({ t: 'wa:send', reqId: 'p1', chatId: 'a' }, { source: window });
    t.fromPanel({ t: 'wa:send', reqId: 'p1', chatId: 'a' }, { source: null });
    t.fromPanel({ t: 'wa:ready' });
    t.fromPanel({ t: 'qualquer', reqId: 'p1' });
    t.fromPanel('texto');
    await tick();
    expect(t.bridge.send).not.toHaveBeenCalled();
    t.relay.dispose();
  });

  test('reenvia wa:ready e wa:me quando o iframe carrega e quando o painel diz olá', () => {
    const t = setup();
    t.emit({ t: 'wa:ready' });
    t.emit({ t: 'wa:me', number: '5531' });
    t.postToPanel.mockClear();
    t.iframe.dispatchEvent(new Event('load'));
    expect(t.postToPanel.mock.calls).toEqual([[{ t: 'wa:ready' }, ORIGIN], [{ t: 'wa:me', number: '5531' }, ORIGIN]]);
    t.postToPanel.mockClear();
    t.fromPanel({ t: 'panel:hello' });
    expect(t.postToPanel).toHaveBeenCalledTimes(2);
    t.postToPanel.mockClear();
    t.fromPanel({ t: 'panel:hello' }, { origin: 'https://evil.example' });
    expect(t.postToPanel).not.toHaveBeenCalled();
    t.relay.dispose();
  });

  test('panel:layout do próprio iframe abre ou estreita o painel; o resto é ignorado', async () => {
    const onLayout = vi.fn();
    const t = setup(onLayout);
    t.fromPanel({ t: 'panel:layout', open: false });
    t.fromPanel({ t: 'panel:layout', open: true });
    t.fromPanel({ t: 'panel:layout', open: false }, { origin: 'https://evil.example' });
    t.fromPanel({ t: 'panel:layout', open: false }, { source: window });
    t.fromPanel({ t: 'panel:layout', open: 'nao' });
    t.fromPanel({ t: 'panel:layout' });
    await tick();
    expect(onLayout.mock.calls).toEqual([[false], [true]]);
    expect(t.bridge.send).not.toHaveBeenCalled();
    t.relay.dispose();
  });

  test('dispose para de ouvir', async () => {
    const t = setup();
    t.relay.dispose();
    t.fromPanel({ t: 'wa:listChats', reqId: 'p2' });
    await tick();
    expect(t.bridge.send).not.toHaveBeenCalled();
  });
});
