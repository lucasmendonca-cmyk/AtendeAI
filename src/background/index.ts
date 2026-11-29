// Service worker: abre o app na instalação, responde ao status da licença e abre páginas do app.
import { collectHwRaw } from '../license/hwid';
import { computeStatus } from '../license/status';
import type { AppPage, RuntimeMsg } from '../shared/messages';

async function openApp(page: AppPage): Promise<void> {
  const url = chrome.runtime.getURL('app.html#' + page);
  const base = chrome.runtime.getURL('app.html');
  const [tab] = await chrome.tabs.query({ url: base + '*' });
  if (tab?.id !== undefined) {
    await chrome.tabs.update(tab.id, { url, active: true });
    if (tab.windowId !== undefined) await chrome.windows.update(tab.windowId, { focused: true });
  } else {
    await chrome.tabs.create({ url });
  }
}

async function licenseStatus() {
  const s = await chrome.storage.local.get(['license', 'trialStart', 'lastSeen']);
  const st = await computeStatus({ license: (s.license as string | undefined) ?? null, trialStart: (s.trialStart as string | undefined) ?? null, machineRaw: await collectHwRaw(), now: new Date(), lastSeen: (s.lastSeen as string | undefined) ?? null });
  await chrome.storage.local.set({ lastSeen: st.lastSeen });
  return { ok: true, status: st.state, daysLeft: st.daysLeft };
}

chrome.runtime.onInstalled.addListener(async () => {
  const { role } = await chrome.storage.local.get('role');
  if (!role) await openApp('inicio');
});

chrome.action.onClicked.addListener(() => { void openApp('inicio'); });

chrome.runtime.onMessage.addListener((msg: RuntimeMsg, _sender, sendResponse) => {
  if (msg?.t === 'license:status') {
    licenseStatus().then(sendResponse, (e) => sendResponse({ ok: false, error: String(e?.message ?? e) }));
    return true;
  }
  if (msg?.t === 'app:open') {
    openApp(msg.page).then(() => sendResponse({ ok: true }), (e) => sendResponse({ ok: false, error: String(e?.message ?? e) }));
    return true;
  }
  return false;
});
