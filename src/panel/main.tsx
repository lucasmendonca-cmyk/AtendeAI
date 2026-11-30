import { createRoot } from 'react-dom/client';
import '../ui/styles.css';
import { db } from '../crm/db';
import { logger } from '../shared/logger';
import type { Role, Settings } from '../shared/types';
import { createSyncClient, FolderPermissionError } from '../sync/client';
import { fsFolder, getSavedFolder, type FolderLike } from '../sync/folder';
import { Panel, type PanelSync, type SyncView } from './Panel';

/** Intervalo da sincronização pela pasta (rede local). */
const SYNC_INTERVAL_MS = 3000;

/** A cada tique adota a última pasta salva (o seletor e o pedido de permissão só funcionam na página do app). */
async function savedFolder(): Promise<FolderLike | null> {
  const saved = await getSavedFolder();
  if (!saved) return null;
  if (saved.permission !== 'granted') throw new FolderPermissionError();
  return fsFolder(saved.handle);
}

async function startSync(): Promise<PanelSync> {
  const got = await chrome.storage.local.get(['role', 'pcId']);
  const role = (got.role as Role | undefined) ?? null;
  const pcId = (got.pcId as string | undefined) ?? '';
  const sellerId = ((await db.kv.get('settings'))?.value as Partial<Settings> | undefined)?.sellerId ?? null;

  let view: SyncView = { state: null, status: null, result: null };
  const listeners = new Set<() => void>();
  const set = (patch: Partial<SyncView>) => { view = { ...view, ...patch }; listeners.forEach((fn) => fn()); };

  const client = role && pcId ? createSyncClient({
    folder: savedFolder, role, pcId, sellerId, intervalMs: SYNC_INTERVAL_MS, now: () => new Date(),
    version: chrome.runtime.getManifest().version,
    onState: (state) => set({ state }),
    onStatus: (status) => set({ status }),
    onResult: (result) => { if (!result.ok) set({ result }); },
  }) : null;
  client?.start();
  window.addEventListener('pagehide', () => client?.stop());

  return {
    role, pcId, sellerId, client,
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
