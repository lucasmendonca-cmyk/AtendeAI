// Um só escritor por PC. Cada aba do WhatsApp Web abre um painel; só o painel com a trava (navigator.locks) sincroniza com a
// pasta e responde às edições da página do app. Os outros leem o banco local (que o escritor mantém em dia) e repassam
// as ações ao escritor. Quando a aba do escritor fecha, outra aba pega a trava e passa a escrever.
import { db as appDb, type AtendeAIDb } from '../crm/db';
import { emptyGroup, type GroupState } from './protocol';
import { STATUS_KEY, enqueueRequest, type NewRequest, type SyncClient, type SyncResult, type SyncStatus } from './client';
import type { Role } from '../shared/types';

export const WRITER_LOCK = 'atendeai-sync-writer';
export const OTHER_TAB = 'O AtendeAI está ativo em outra aba do WhatsApp Web. Use aquela aba ou feche-a.';

/** Ação de um painel sem a trava, feita pelo escritor (chrome.runtime: { t: 'sync:call', call }). */
export type WriterCall =
  | { m: 'request'; r: NewRequest }
  | { m: 'distribute'; leadId: string; reason: string; onlyUnowned?: boolean }
  | { m: 'confirmCompanyNumber' }
  | { m: 'requestRejoin' }
  | { m: 'tick' };

/** No escritor: executa a ação repassada. `request` devolve o reqId. */
export async function runWriterCall(client: SyncClient, call: WriterCall): Promise<string | null> {
  switch (call.m) {
    case 'request': return client.request(call.r);
    case 'distribute': await client.distribute(call.leadId, call.reason, { onlyUnowned: call.onlyUnowned === true }); return null;
    case 'confirmCompanyNumber': await client.confirmCompanyNumber(); return null;
    case 'requestRejoin': await client.requestRejoin(); return null;
    case 'tick': await client.tick(); return null;
    default: return null;
  }
}

export interface ReaderDeps {
  role: Role;
  intervalMs: number;
  now(): Date;
  onState(s: GroupState): void;
  onStatus(st: SyncStatus): void;
  onResult?(r: SyncResult): void;
  /** Repassa ao escritor; undefined = ninguém respondeu. */
  forward(call: WriterCall): Promise<unknown>;
  db?: AtendeAIDb;
}

/** Painel sem a trava: nunca grava na pasta; mostra o que o escritor espelhou no banco local. */
export function createReaderClient(deps: ReaderDeps): SyncClient {
  const d = deps.db ?? appDb;
  let timer: ReturnType<typeof setInterval> | undefined;
  let lastState = '';
  let lastStatus = '';

  async function refresh() {
    const { sync: _sync, ...meta } = ((await d.kv.get('group'))?.value ?? {}) as Partial<GroupState> & { sync?: unknown };
    const leads = Object.fromEntries((await d.leads.toArray()).map(({ botActive: _b, ...l }) => [l.id, l]));
    const state: GroupState = { ...emptyGroup(), ...meta, leads };
    const sk = JSON.stringify({ ...state, updatedAt: '' });
    if (sk !== lastState) { lastState = sk; deps.onState(state); }
    const st = (await d.kv.get(STATUS_KEY))?.value as SyncStatus | undefined;
    const k = JSON.stringify(st ?? null);
    if (st && k !== lastStatus) { lastStatus = k; deps.onStatus({ ...st }); }
  }
  const safeRefresh = () => refresh().catch(() => {});
  const forward = (call: WriterCall) => deps.forward(call).catch(() => undefined);

  return {
    start() {
      if (timer) return;
      void safeRefresh();
      timer = setInterval(() => void safeRefresh(), deps.intervalMs);
    },
    stop() {
      if (timer) clearInterval(timer);
      timer = undefined;
    },
    async request(r) {
      // Vendedor: o pedido fica no outbox (banco local) e o escritor o entrega no próximo tique.
      if (deps.role === 'vendedor') return enqueueRequest(d, r, deps.now().toISOString());
      const id = await forward({ m: 'request', r });
      if (typeof id === 'string') return id;
      deps.onResult?.({ reqId: '', ok: false, message: OTHER_TAB });
      return '';
    },
    async distribute(leadId, reason, opts) {
      if (deps.role === 'gerente') await forward({ m: 'distribute', leadId, reason, onlyUnowned: opts?.onlyUnowned === true });
    },
    setWaNumber() {},
    async confirmCompanyNumber() { await forward({ m: 'confirmCompanyNumber' }); },
    async requestRejoin() { await forward({ m: 'requestRejoin' }); },
    async applyOp() { return { ok: false, error: OTHER_TAB }; },
    async tick() { await forward({ m: 'tick' }); await safeRefresh(); },
  };
}

/**
 * Painel que escreve só com a trava: começa como leitor e, quando `acquire` concede a trava (agora ou quando a aba
 * que a tinha fechar), para o leitor e liga o escritor. `onWriter` registra o que só o escritor responde.
 */
export function singleWriter(o: {
  writer: SyncClient; reader: SyncClient;
  acquire(granted: () => void): void;
  onWriter?(): void;
}): SyncClient & { isWriter(): boolean } {
  let cur: SyncClient = o.reader;
  let started = false;
  let promoted = false;
  let waNumber: string | null | undefined;
  return {
    isWriter: () => promoted,
    start() {
      if (started) return;
      started = true;
      o.reader.start();
      o.acquire(() => {
        if (promoted || !started) return;
        promoted = true;
        o.reader.stop();
        cur = o.writer;
        if (waNumber !== undefined) o.writer.setWaNumber(waNumber);
        o.writer.start();
        o.onWriter?.();
      });
    },
    stop() { started = false; cur.stop(); },
    request: (r) => cur.request(r),
    distribute: (leadId, reason, opts) => cur.distribute(leadId, reason, opts),
    setWaNumber(n) { waNumber = n; if (promoted) o.writer.setWaNumber(n); },
    confirmCompanyNumber: () => cur.confirmCompanyNumber(),
    requestRejoin: () => cur.requestRejoin(),
    applyOp: (op) => cur.applyOp(op),
    tick: () => cur.tick(),
  };
}

/** navigator.locks: a trava fica com a aba até ela fechar (a promessa nunca termina). Sem a API, a aba escreve. */
export function acquireWriterLock(granted: () => void): void {
  const locks = (globalThis.navigator as Navigator | undefined)?.locks;
  if (!locks?.request) { granted(); return; }
  void locks.request(WRITER_LOCK, () => { granted(); return new Promise<void>(() => {}); });
}
