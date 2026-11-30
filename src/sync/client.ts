// Laço de sincronização pela pasta de trabalho: presença, pedidos (vendedor → gerente), estado (gerente → todos) e contingência.
import { db as appDb, type AtendeAIDb, type OutboxRow } from '../crm/db';
import { chooseOwner, eligibleMembers } from '../crm/distribution';
import { isIndividualChat, newId } from '../shared/ids';
import { logger } from '../shared/logger';
import type { Lead, Perms, Role, Seller } from '../shared/types';
import { applyRequests } from './authority';
import { FolderOfflineError, type FolderLike } from './folder';
import {
  appendRequest, emptyGroup, readGroup, readPresences, readRequests, writeGroup, writePresence,
  type GroupState, type PcRequests, type RequestResult, type SharedLead, type SyncRequest,
} from './protocol';

/** A pasta salva existe, mas o navegador não deu permissão (precisa "Reconectar pasta" na página do app). */
export class FolderPermissionError extends Error {
  constructor(message = 'Sem permissão para usar a pasta de trabalho.') {
    super(message);
    this.name = 'FolderPermissionError';
  }
}

export type SyncStatus = { folder: 'ok' | 'sem_pasta' | 'sem_permissao' | 'offline'; managerOnline: boolean; pendingLocal: number; lastSyncAt: string | null };
export type SyncResult = { reqId: string; ok: boolean; message: string };
export type NewRequest = Omit<SyncRequest, 'reqId' | 'seq' | 'at'>;

export interface SyncDeps {
  /** null = sem pasta (um só PC). Lança FolderPermissionError quando falta permissão. */
  folder: () => Promise<FolderLike | null>;
  role: Role;
  pcId: string;
  sellerId: string | null;
  intervalMs: number;
  now(): Date;
  onState(s: GroupState): void;
  onStatus(st: SyncStatus): void;
  /** Resposta do gerente a cada pedido deste PC ("Lead já atribuído a Fulano"). */
  onResult?(r: SyncResult): void;
  /** Banco local (padrão: o do app). */
  db?: AtendeAIDb;
  version?: string;
}

export interface SyncClient {
  start(): void;
  stop(): void;
  request(r: NewRequest): Promise<string>;
  distribute(leadId: string, reason: string): Promise<void>;
  tick(): Promise<void>;
}

/** Mesmo formato de `newId()` (crypto.randomUUID), usado no Onboarding para o pcId. */
const PC_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isPcId = (s: string) => PC_ID.test(s);

/** Presença mais velha que isso = PC parado. */
export const presenceTimeoutMs = (intervalMs: number) => 3 * intervalMs + 10_000;

const ALL_PERMS: Perms = {
  transferir: true, moverFunil: true, pegarFila: true, verOutros: true, etiquetas: true,
  importarCsv: true, dashProprio: true, dashGeral: true, distribuir: true,
};

const SHARED_KEYS = Object.keys({
  id: 1, phone: 1, name: 1, ownerId: 1, provisional: 1, stage: 1, tags: 1, noAutomation: 1, followupAttempts: 1,
  followupLastAt: 1, lastInboundAt: 1, lastOutboundAt: 1, firstResponseMs: 1, history: 1,
} satisfies Record<keyof SharedLead, 1>) as (keyof SharedLead)[];

const toShared = (l: Lead): SharedLead => Object.fromEntries(SHARED_KEYS.map((k) => [k, l[k]])) as SharedLead;
const sameShared = (a: SharedLead, b: SharedLead) => SHARED_KEYS.every((k) => JSON.stringify(a[k]) === JSON.stringify(b[k]));

const blankLead = (id: string): SharedLead => {
  const phone = id.split('@')[0];
  return {
    id, phone, name: phone, ownerId: null, provisional: false, stage: 'novo', tags: [], noAutomation: false,
    followupAttempts: 0, followupLastAt: null, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null, history: [],
  };
};

const resultMessage = (r: RequestResult, s: GroupState, leadId: string | undefined): string => {
  if (r.ok) return 'Pedido confirmado.';
  if (r.reason === 'ja_atribuido') {
    const ownerId = leadId && Object.hasOwn(s.leads, leadId) ? s.leads[leadId].ownerId : null;
    const name = s.sellers.find((x) => x.id === ownerId)?.name;
    return name ? `Lead já atribuído a ${name}` : 'Lead já atribuído a outro vendedor';
  }
  if (r.reason === 'sem_permissao') return 'Você não tem permissão para fazer isso.';
  return 'Não foi possível concluir o pedido.';
};

/** Sem pasta (um só PC): o lead fica com o próprio gerente se ele atende; senão, sem dono. */
export function distributeWithoutFolder(o: { sellerId: string | null; managerServes: boolean }): string | null {
  return o.managerServes && o.sellerId ? o.sellerId : null;
}

/**
 * Contingência (gerente offline): contato novo, ou ainda sem dono, que escreveu neste PC fica marcado como
 * provisório para a fila poder pegar. Não mexe em lead que já tem dono.
 */
export async function markProvisional(chatId: string, name: string, d: AtendeAIDb = appDb): Promise<void> {
  if (!isIndividualChat(chatId)) return;
  await d.transaction('rw', d.leads, async () => {
    const cur = await d.leads.get(chatId);
    if (cur && (cur.ownerId || cur.provisional)) return;
    const base: Lead = cur ?? { ...blankLead(chatId), name: name || chatId.split('@')[0], botActive: false };
    await d.leads.put({ ...base, provisional: true });
  });
}

export function createSyncClient(deps: SyncDeps): SyncClient {
  const d = deps.db ?? appDb;
  const gerente = deps.role === 'gerente';
  const version = deps.version ?? '1.0.0';
  const iso = () => deps.now().toISOString();

  let state: GroupState | null = null;
  /** Gerente: estado ainda não gravado na pasta. */
  let dirty = false;
  /** Gerente: já comparou o estado local com o da pasta. */
  let checkedFolder = false;
  /** Vendedor: rev já espelhado no banco local. */
  let mirroredRev = -1;
  /** Presença por sellerId (última leitura). */
  let presences: Record<string, { online: boolean; absent: boolean }> = {};
  /** Vendedor: pedidos já entregues na pasta, aguardando o gerente (reqId → leadId). */
  const pending = new Map<string, string | undefined>();
  const status: SyncStatus = { folder: 'sem_pasta', managerOnline: gerente, pendingLocal: 0, lastSyncAt: null };
  let lastEmitted = '';
  let timer: ReturnType<typeof setInterval> | undefined;
  let ticking = false;

  let chain: Promise<unknown> = Promise.resolve();
  const serial = <T>(fn: () => Promise<T>): Promise<T> => {
    const p = chain.then(fn);
    chain = p.catch(() => {});
    return p;
  };

  const emitStatus = async () => {
    status.pendingLocal = gerente ? (dirty ? 1 : 0) : await d.outbox.count();
    const key = JSON.stringify(status);
    if (key !== lastEmitted) { lastEmitted = key; deps.onStatus({ ...status }); }
  };
  const emitState = () => { if (state) deps.onState(state); };

  /** Serializa e nunca lança: erro inesperado vai para o log; a pasta caída já vira status. */
  const guarded = (fn: () => Promise<void>) => serial(async () => {
    try { await fn(); } catch (e) { logger.error('Falha na sincronização', { error: String(e) }); }
    await emitStatus();
  });

  const mySellerId = () => deps.sellerId ?? state?.sellers.find((x) => x.pcId === deps.pcId)?.id ?? null;
  const mySeller = (): Seller | undefined => { const id = mySellerId(); return state?.sellers.find((x) => x.id === id); };

  async function openFolder(): Promise<FolderLike | null> {
    try {
      const f = await deps.folder();
      if (!f) status.folder = 'sem_pasta';
      return f;
    } catch (e) {
      status.folder = e instanceof FolderPermissionError ? 'sem_permissao' : 'offline';
      return null;
    }
  }

  /** Executa contra a pasta; pasta caída vira status `offline` (nunca lança por isso). */
  async function withFolder(fn: (f: FolderLike) => Promise<void>): Promise<void> {
    const f = await openFolder();
    if (!f) return;
    try {
      await fn(f);
      status.folder = 'ok';
      status.lastSyncAt = iso();
    } catch (e) {
      if (!(e instanceof FolderOfflineError)) throw e;
      status.folder = 'offline';
    }
  }

  async function loadLocal(): Promise<GroupState> {
    const meta = (await d.kv.get('group'))?.value as Partial<GroupState> | undefined;
    const leads = Object.fromEntries((await d.leads.toArray()).map((l) => [l.id, toShared(l)]));
    // Sem estado salvo: rev -1 para a pasta (se houver) vencer no primeiro contato.
    return { ...emptyGroup(), rev: -1, ...(meta ?? {}), leads };
  }
  const ensureState = async () => { if (!state) state = await loadLocal(); return state; };

  async function mirrorMeta(s: GroupState) {
    const { leads: _leads, ...meta } = s;
    await d.kv.put({ key: 'group', value: meta });
  }

  /** Grava no banco local os leads do estado, preservando campos só locais (botActive). `skip`: leads com pedido pendente. */
  async function mirrorLeads(s: GroupState, skip: Set<string> = new Set()) {
    const list = Object.values(s.leads).filter((l) => !skip.has(l.id));
    await d.transaction('rw', d.leads, async () => {
      const cur = await d.leads.bulkGet(list.map((l) => l.id));
      const puts: Lead[] = [];
      list.forEach((l, i) => {
        const c = cur[i];
        if (c && sameShared(toShared(c), l)) return;
        // O gerente cria leads por pedido só com o telefone; mantém o nome que este PC já conhecia.
        const name = c?.name && (!l.name || l.name === l.phone) ? c.name : l.name;
        puts.push({ ...(c ?? { botActive: false }), ...l, name } as Lead);
      });
      if (puts.length) await d.leads.bulkPut(puts);
    });
    await mirrorMeta(s);
  }

  function readOnline(all: Awaited<ReturnType<typeof readPresences>>) {
    const now = deps.now().getTime();
    const limit = presenceTimeoutMs(deps.intervalMs);
    const bySeller: Record<string, { online: boolean; absent: boolean }> = {};
    let managerOnline = false;
    for (const [pcId, p] of Object.entries(all)) {
      if (!isPcId(pcId) || !p || typeof p !== 'object') continue;
      const at = Date.parse(String(p.at));
      const online = p.online === true && Number.isFinite(at) && now - at <= limit;
      if (p.role === 'gerente' && pcId !== deps.pcId && online) managerOnline = true;
      if (typeof p.sellerId === 'string' && !bySeller[p.sellerId]?.online) bySeller[p.sellerId] = { online, absent: p.absent === true };
    }
    return { bySeller, managerOnline };
  }

  const writeMyPresence = (f: FolderLike, online: boolean) => writePresence(f, deps.pcId, {
    sellerId: mySellerId(), role: deps.role, online, absent: mySeller()?.absent ?? false, at: iso(), version,
  });

  // ---------- Gerente ----------

  const bump = (s: GroupState, patch: Partial<GroupState>): GroupState => ({ ...s, ...patch, rev: s.rev + 1, updatedAt: iso() });

  /** Leva para o estado as alterações feitas neste PC (bot, painel do gerente): aqui o local é a autoridade. */
  async function absorbLocal() {
    const s = await ensureState();
    const changed: Record<string, SharedLead> = {};
    for (const l of await d.leads.toArray()) {
      if (!isIndividualChat(l.id)) continue;
      const sh = toShared(l);
      const cur = Object.hasOwn(s.leads, l.id) ? s.leads[l.id] : undefined;
      if (!cur || !sameShared(cur, sh)) changed[l.id] = sh;
    }
    if (!Object.keys(changed).length) return;
    state = bump(s, { leads: { ...s.leads, ...changed } });
    dirty = true;
    await mirrorMeta(state);
  }

  async function saveGerente() {
    const s = state!;
    await mirrorLeads(s);
    await withFolder(async (f) => { await writeGroup(f, s); if (state === s) dirty = false; });
  }

  /** Primeiro contato com a pasta: só o gerente grava o estado, então a pasta vence se não estiver atrás do local (ex.: banco local apagado). */
  async function checkFolderOnce(f: FolderLike) {
    if (checkedFolder) return;
    const remote = await readGroup(f);
    if (remote && remote.rev >= state!.rev) { state = remote; await mirrorLeads(remote); }
    if (!remote) dirty = true;
    checkedFolder = true;
  }

  async function tickGerente() {
    await ensureState();
    await withFolder(async (f) => {
      await checkFolderOnce(f);
      await writeMyPresence(f, true);
      presences = readOnline(await readPresences(f)).bySeller;
      await absorbLocal();
      const batches: PcRequests[] = [];
      for (const pcId of await f.list('pcs')) {
        // O pcId vem do nome da pasta, nunca do conteúdo do arquivo.
        if (isPcId(pcId) && pcId !== deps.pcId) batches.push({ ...(await readRequests(f, pcId)), pcId });
      }
      const s = state!;
      const sellerByPc = Object.fromEntries(s.sellers.filter((x) => x.pcId).map((x) => [x.pcId!, x]));
      const next = applyRequests(s, batches, { sellerByPc, now: iso(), managerOnline: true });
      if (next !== s) { state = next; dirty = true; await mirrorLeads(next); }
      if (dirty) { await writeGroup(f, state!); dirty = false; }
    });
    if (dirty) await mirrorLeads(state!); // pasta indisponível: o local segue valendo até ela voltar
    emitState();
  }

  async function distributeGerente(leadId: string, reason: string) {
    // Presença do momento; com a pasta fora do ar vale a última lida.
    await withFolder(async (f) => { await checkFolderOnce(f); presences = readOnline(await readPresences(f)).bySeller; });
    await absorbLocal();
    const s = state!;
    const existing = Object.hasOwn(s.leads, leadId) ? s.leads[leadId] : undefined;
    if (!existing && !isIndividualChat(leadId)) return;
    const lead = existing ?? blankLead(leadId);
    const managerId = mySellerId() ?? '';
    const pres = managerId ? { ...presences, [managerId]: { online: true, absent: mySeller()?.absent ?? false } } : presences;
    const { ownerId, cfg } = chooseOwner(s.distribution, eligibleMembers(s, pres, managerId), lead.ownerId);
    const from = lead.ownerId;
    const assigned = !!ownerId && ownerId !== from;
    if (!assigned && existing && cfg === s.distribution) return;
    const nl: SharedLead = assigned
      ? { ...lead, ownerId, history: [...lead.history, { at: iso(), type: from ? 'transferido' : 'atribuido', from, to: ownerId, reason }] }
      : lead;
    state = bump(s, { leads: { ...s.leads, [leadId]: nl }, distribution: cfg });
    dirty = true;
    await saveGerente();
  }

  async function requestGerente(r: NewRequest): Promise<string> {
    await withFolder(checkFolderOnce);
    await absorbLocal();
    const s = state!;
    const reqId = newId();
    const seq = (s.acks[deps.pcId]?.lastReqSeq ?? 0) + 1;
    const me: Seller = {
      ...(mySeller() ?? { id: mySellerId() ?? 'gerente', name: 'Gerente', color: '#000', pcId: deps.pcId, absent: false }),
      perms: ALL_PERMS,
    };
    const next = applyRequests(s, [{ pcId: deps.pcId, seq, items: [{ ...r, reqId, seq, at: iso() } as SyncRequest]}],
      { sellerByPc: { [deps.pcId]: me }, now: iso(), managerOnline: true });
    const res = next.acks[deps.pcId].results[reqId];
    delete next.acks[deps.pcId].results[reqId]; // o gerente recebe o resultado na hora; não guarda
    state = next;
    dirty = true;
    await saveGerente();
    deps.onResult?.({ reqId, ok: res.ok, message: resultMessage(res, next, r.leadId) });
    emitState();
    return reqId;
  }

  // ---------- Vendedor ----------

  const outboxRows = async () => (await d.outbox.toArray())
    .sort((a, b) => Number(a.order) - Number(b.order) || a.createdAt.localeCompare(b.createdAt));

  /** Entrega o outbox em ordem. Pedido já presente na pasta (queda no meio da entrega) não é repetido. */
  async function flush(f: FolderLike) {
    const rows = await outboxRows();
    if (!rows.length) return;
    const acks = (await readGroup(f))?.acks[deps.pcId]?.results ?? {};
    const there = new Set((await readRequests(f, deps.pcId)).items.map((i) => i.reqId));
    for (const row of rows) {
      const req = row.req as NewRequest;
      if (!there.has(row.id) && !Object.hasOwn(acks, row.id)) {
        await appendRequest(f, deps.pcId, { ...req, reqId: row.id, at: row.createdAt });
      }
      await d.outbox.delete(row.id);
      pending.set(row.id, req.leadId);
    }
  }

  async function adopt(remote: GroupState) {
    const results = remote.acks[deps.pcId]?.results ?? {};
    let resolved = false;
    for (const [reqId, leadId] of [...pending]) {
      if (!Object.hasOwn(results, reqId)) continue;
      pending.delete(reqId);
      resolved = true;
      const r = results[reqId];
      deps.onResult?.({ reqId, ok: r.ok, message: resultMessage(r, remote, leadId) });
    }
    if (remote.rev !== mirroredRev || resolved) {
      // Mudança otimista com pedido ainda sem resposta fica como está até o gerente decidir.
      const skip = new Set<string>();
      for (const id of pending.values()) if (id) skip.add(id);
      for (const row of await d.outbox.toArray()) { const id = (row.req as NewRequest | undefined)?.leadId; if (id) skip.add(id); }
      await mirrorLeads(remote, skip);
      mirroredRev = remote.rev;
    }
    state = remote;
  }

  async function tickVendedor() {
    await ensureState();
    await withFolder(async (f) => {
      await writeMyPresence(f, true);
      await flush(f);
      status.managerOnline = readOnline(await readPresences(f)).managerOnline;
      const remote = await readGroup(f);
      if (remote) await adopt(remote);
    });
    emitState();
  }

  async function requestVendedor(r: NewRequest): Promise<string> {
    const reqId = newId();
    await d.transaction('rw', d.outbox, async () => {
      const last = (await d.outbox.toArray()).reduce((m, x) => Math.max(m, Number(x.order) || 0), 0);
      await d.outbox.add({ id: reqId, createdAt: iso(), order: last + 1, req: r } satisfies OutboxRow);
    });
    // Já está guardado no outbox: falha na entrega só adia para o próximo tique.
    await guarded(() => withFolder(flush));
    return reqId;
  }

  // ---------- API ----------

  const tick = () => guarded(gerente ? tickGerente : tickVendedor);

  return {
    start() {
      if (timer) return;
      const run = async () => {
        if (ticking) return;
        ticking = true;
        try { await tick(); } finally { ticking = false; }
      };
      void run();
      timer = setInterval(() => void run(), deps.intervalMs);
    },
    stop() {
      if (timer) clearInterval(timer);
      timer = undefined;
      void guarded(() => withFolder((f) => writeMyPresence(f, false)));
    },
    request: (r) => gerente
      ? serial(async () => { await ensureState(); const id = await requestGerente(r); await emitStatus(); return id; })
      : requestVendedor(r),
    // No vendedor não há bot, então não há distribuição.
    distribute: (leadId, reason) => (gerente ? guarded(async () => { await ensureState(); await distributeGerente(leadId, reason); emitState(); }) : Promise.resolve()),
    tick,
  };
}
