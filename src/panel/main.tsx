import { createRoot } from 'react-dom/client';
import '../ui/styles.css';
import { db } from '../crm/db';
import { collectHwRaw } from '../license/hwid';
import { machineKeyFromRaw } from '../license/core';
import { logger } from '../shared/logger';
import type { RuntimeMsg } from '../shared/messages';
import { getSettings } from '../shared/settings';
import type { Role } from '../shared/types';
import { createSyncClient, FolderPermissionError, syncInterval } from '../sync/client';
import { fsFolder, getSavedFolder, type FolderLike } from '../sync/folder';
import { acquireWriterLock, createReaderClient, runWriterCall, singleWriter, type WriterCall } from '../sync/writer';
import { Panel, readLicense, type PanelSync, type SyncView } from './Panel';


/** A cada tique adota a última pasta salva (o seletor e o pedido de permissão só funcionam na página do app). */
async function savedFolder(): Promise<FolderLike | null> {
  const saved = await getSavedFolder();
  if (!saved) return null;
  if (saved.permission !== 'granted') throw new FolderPermissionError();
  return fsFolder(saved.handle);
}

/** A licença muda devagar: calcula no máximo a cada 5 minutos (o tique da sincronização é de 3 s). */
let licCache: { at: number; value: { expires: string | null; state: string; blocked: boolean } } | null = null;
async function cachedLicense() {
  if (!licCache || Date.now() - licCache.at > 5 * 60_000) {
    const l = await readLicense();
    licCache = { at: Date.now(), value: { expires: l.expires, state: l.state, blocked: l.blocked } };
  }
  return licCache.value;
}

async function startSync(): Promise<PanelSync> {
  const got = await chrome.storage.local.get(['role', 'pcId']);
  const role = (got.role as Role | undefined) ?? null;
  const pcId = (got.pcId as string | undefined) ?? '';
  const settings = await getSettings();
  const sellerId = settings?.sellerId ?? null;

  let view: SyncView = { state: null, status: null, result: null };
  const listeners = new Set<() => void>();
  const set = (patch: Partial<SyncView>) => { view = { ...view, ...patch }; listeners.forEach((fn) => fn()); };

  const userName = async () => ((await chrome.storage.local.get('userName')).userName as string | undefined)?.trim() ?? null;
  const onState = (state: SyncView['state']) => set({ state });
  const onStatus = (status: SyncView['status']) => set({ status });
  const onResult = (result: NonNullable<SyncView['result']>) => { if (!result.ok) set({ result }); };
  const intervalMs = syncInterval(settings);
  const writer = role && pcId ? createSyncClient({
    folder: savedFolder, role, pcId, sellerId, intervalMs, now: () => new Date(),
    version: chrome.runtime.getManifest().version,
    license: cachedLicense,
    userName,
    identity: async () => {
      const name = await userName();
      return name ? { name, machineKey: await machineKeyFromRaw(await collectHwRaw()) } : null;
    },
    onState, onStatus, onResult,
  }) : null;
  // Uma aba do WhatsApp Web por vez sincroniza (trava do navegador); as outras só leem e repassam as ações a ela.
  const client = writer && role ? singleWriter({
    writer,
    reader: createReaderClient({
      role, intervalMs, now: () => new Date(), onState, onStatus, onResult,
      forward: (call: WriterCall) => chrome.runtime.sendMessage({ t: 'sync:call', call } satisfies RuntimeMsg),
    }),
    acquire: acquireWriterLock,
    onWriter: () => {
      chrome.runtime.onMessage.addListener((msg: RuntimeMsg, _sender, sendResponse) => {
        // Edições do gerente vindas da página do app: só o escritor responde (o único que grava o estado.json).
        if (msg?.t === 'group:op' && role === 'gerente') {
          writer.applyOp(msg.op).then(sendResponse, () => sendResponse({ ok: false, error: 'Não foi possível aplicar a alteração.' }));
          return true;
        }
        if (msg?.t === 'sync:call') {
          runWriterCall(client!, msg.call).then(sendResponse, () => sendResponse(undefined));
          return true;
        }
        return false;
      });
    },
  }) : null;
  client?.start();
  window.addEventListener('pagehide', () => client?.stop());

  return {
    role, pcId, sellerId, client, folder: savedFolder,
    get: () => view,
    subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    dismissResult: () => set({ result: null }),
  };
}

void startSync()
  .catch((e) => {
    logger.error('Falha ao iniciar a sincronização', { error: String(e) });
    const view: SyncView = { state: null, status: null, result: null };
    return { role: null, pcId: '', sellerId: null, client: null, get: () => view, subscribe: () => () => {}, dismissResult: () => {} } satisfies PanelSync;
  })
  .then((sync) => createRoot(document.getElementById('root')!).render(<Panel sync={sync} />));
