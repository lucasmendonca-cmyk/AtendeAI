import { createWaBridge } from '../wa/bridge';
import { createPanelRelay } from './relay';

const SEL = {
  host: 'atendeai-panel-host',
  toggle: 'atendeai-panel-toggle',
} as const;
const PANEL_WIDTH = 360;
const Z = '2147483000';

function injectPage(nonce: string): void {
  const s = document.createElement('script');
  s.src = chrome.runtime.getURL('injected.js');
  s.setAttribute('data-nonce', nonce);
  s.onload = () => s.remove();
  (document.head ?? document.documentElement).appendChild(s);
}

function mountPanel(): HTMLIFrameElement {
  const iframe = document.createElement('iframe');
  iframe.id = SEL.host;
  iframe.src = chrome.runtime.getURL('panel.html');
  iframe.title = 'AtendeAI';
  Object.assign(iframe.style, {
    position: 'fixed', top: '0', right: '0', width: `${PANEL_WIDTH}px`, height: '100vh',
    border: '0', borderLeft: '1px solid #e5e7eb', background: '#fff', zIndex: Z,
  });

  const toggle = document.createElement('button');
  toggle.id = SEL.toggle;
  toggle.type = 'button';
  Object.assign(toggle.style, {
    position: 'fixed', top: '50%', width: '20px', height: '56px', padding: '0', border: '0',
    borderRadius: '8px 0 0 8px', background: '#5B8DEF', color: '#fff', cursor: 'pointer',
    font: '14px sans-serif', zIndex: Z,
  });
  let open = true;
  const apply = () => {
    iframe.style.display = open ? 'block' : 'none';
    toggle.style.right = open ? `${PANEL_WIDTH}px` : '0';
    toggle.textContent = open ? '»' : '«';
    toggle.title = open ? 'Recolher o AtendeAI' : 'Abrir o AtendeAI';
    toggle.setAttribute('aria-label', toggle.title);
  };
  toggle.addEventListener('click', () => {
    open = !open;
    apply();
  });
  apply();
  document.body.append(iframe, toggle);
  return iframe;
}

function main(): void {
  if (window.top !== window || document.getElementById(SEL.host)) return;
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
  const bridge = createWaBridge(window, nonce);
  const iframe = mountPanel();
  createPanelRelay({ win: window, iframe, extensionId: chrome.runtime.id, bridge });
  injectPage(nonce);
}

main();
