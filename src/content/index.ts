import { createWaBridge } from '../wa/bridge';
import { createPanelRelay } from './relay';

const SEL = { host: 'atendeai-panel-host' } as const;
/** Gaveta aberta: largura cheia. Recolhida: só a faixa de ícones (o resto da tela volta para o WhatsApp). */
const PANEL_WIDTH = 360;
const RAIL_WIDTH = 48;
const Z = '2147483000';

function injectPage(nonce: string): void {
  const s = document.createElement('script');
  s.src = chrome.runtime.getURL('injected.js');
  s.setAttribute('data-nonce', nonce);
  s.onload = () => s.remove();
  (document.head ?? document.documentElement).appendChild(s);
}

function mountPanel(): { iframe: HTMLIFrameElement; setOpen(open: boolean): void } {
  const iframe = document.createElement('iframe');
  iframe.id = SEL.host;
  iframe.src = chrome.runtime.getURL('panel.html');
  iframe.title = 'AtendeAI';
  Object.assign(iframe.style, {
    position: 'fixed', top: '0', right: '0', width: `${PANEL_WIDTH}px`, height: '100vh',
    border: '0', borderLeft: '1px solid #e5e7eb', background: '#fff', zIndex: Z,
  });
  document.body.append(iframe);
  // A faixa de ícones fica sempre visível; o painel avisa (panel:layout) quando a gaveta abre ou recolhe.
  return { iframe, setOpen: (open) => { iframe.style.width = `${open ? PANEL_WIDTH : RAIL_WIDTH}px`; } };
}

function main(): void {
  if (window.top !== window || document.getElementById(SEL.host)) return;
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
  const bridge = createWaBridge(window, nonce);
  const { iframe, setOpen } = mountPanel();
  createPanelRelay({ win: window, iframe, extensionId: chrome.runtime.id, bridge, onLayout: setOpen });
  injectPage(nonce);
}

main();
