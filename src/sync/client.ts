// Laço de sincronização pela pasta de trabalho: presença, pedidos (vendedor → gerente), estado (gerente → todos) e contingência.
import { db as appDb, type AtendeAIDb, type OutboxRow } from '../crm/db';
import { chooseOwner, eligibleMembers } from '../crm/distribution';
import { entryStage, funnelOf, hasStage } from '../crm/funnel';
import { isIndividualChat, newId } from '../shared/ids';
import { logger } from '../shared/logger';
import { saveSettings } from '../shared/settings';
import type { Lead, Perms, Role, Seller } from '../shared/types';
import { autoBackup } from '../backup/backup';
import { applyRequests } from './authority';
import { FolderOfflineError, type FolderLike } from './folder';
import { applyGroupOp, ensureManagerSeller, hasOp, takeOverGerente, type GroupOp } from './manage';
import { purgeSuggestions } from './suggestions';
import { admitJoins, checkAccess, readJoins, requestJoin, type Access } from './membership';
import {
  PATHS, appendRequest, emptyGroup, readCompanyNumber, readGroup, readPresences, readRequests, withManager, writeCompanyNumber, writeGroup, writePcLicense, writePresence,
  type GroupState, type PcRequests, type Presence, type RequestResult, type SharedLead, type SyncRequest,
} from './protocol';

/** A pasta salva existe, mas o navegador não deu permissão (precisa "Reconectar pasta" na página do app). */
export class FolderPermissionError extends Error {
  constructor(message = 'Sem permissão para usar a pasta de trabalho.') {
    super(message);
    this.name = 'FolderPermissionError';
  }
}

export type SyncStatus = {
  folder: 'ok' | 'sem_pasta' | 'sem_permissao' | 'offline'; managerOnline: boolean; pendingLocal: number; lastSyncAt: string | null;
  /** Número do WhatsApp da empresa (atendeai.json), quando já definido. */
  companyNumber?: string | null;
  /** Vaga no grupo e número da empresa; fora de `ok` o PC não lê leads nem envia pedidos. */
  access?: Access;
};
export type SyncResult = { reqId: string; ok: boolean; message: string };
/** kv: situação da sincronização que o escritor guarda para os painéis de outras abas (writer.ts). */
export const STATUS_KEY = 'syncStatus';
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
  /** Nome e chave deste PC para pedir entrada no grupo (vendedor). Sem isso o pedido não é feito. */
  identity?: () => Promise<{ name: string; machineKey: string } | null>;
  /**
   * Vencimento e situação da licença deste PC; o vendedor grava em pcs/<pcId>/licenca.json para o gerente ver (nunca o código).
   * `blocked`: licença vencida, inválida ou ausente — a presença sai como offline e o PC não recebe leads.
   */
  license?: () => Promise<{ expires: string | null; state: string; blocked?: boolean } | null>;
  /** Gerente: nome da pessoa (onboarding), usado ao criar o vendedor do próprio gerente. */
  userName?: () => Promise<string | null>;
  /** Banco local (padrão: o do app). */
  db?: AtendeAIDb;
  version?: string;
}

export interface SyncClient {
  start(): void;
  stop(): void;
  request(r: NewRequest): Promise<string>;
  /** `onlyUnowned`: só dá dono a lead que ainda não tem (contato novo); nunca troca o dono. */
  distribute(leadId: string, reason: string, opts?: { onlyUnowned?: boolean }): Promise<void>;
  /** Número do WhatsApp conectado neste PC (evento `wa:me`). */
  setWaNumber(n: string | null): void;
  /** Gerente: grava o número atual como o número da empresa (depois do aviso "Trocar o número da empresa?"). */
  confirmCompanyNumber(): Promise<void>;
  /** Vendedor removido pelo gerente: pede para entrar de novo (único jeito de voltar). */
  requestRejoin(): Promise<void>;
  /** Gerente: aplica uma edição vinda da página do app (vendedores, permissões, distribuição) pelo mesmo caminho das demais mudanças. */
  applyOp(op: GroupOp): Promise<{ ok: boolean; error?: string }>;
  tick(): Promise<void>;
}

/** Mesmo formato de `newId()` (crypto.randomUUID), usado no Onboarding para o pcId. */
const PC_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isPcId = (s: string) => PC_ID.test(s);

/** Guarda um pedido do vendedor no outbox local; o painel entrega ao gerente no próximo tique (serve também para a página do app). */
export async function enqueueRequest(d: AtendeAIDb, r: NewRequest, createdAt: string): Promise<string> {
  const id = newId();
  await d.transaction('rw', d.outbox, async () => {
    const last = (await d.outbox.toArray()).reduce((m, x) => Math.max(m, Number(x.order) || 0), 0);
    await d.outbox.add({ id, createdAt, order: last + 1, req: r });
  });
  return id;
}

/** Intervalo da sincronização: settings.syncIntervalMs (mínimo 1 s) ou o padrão de 3 s (rede local). */
export function syncInterval(settings: { syncIntervalMs?: unknown } | undefined): number {
  const v = settings?.syncIntervalMs;
  return typeof v === 'number' && Number.isFinite(v) && v >= 1000 ? v : 3000;
}

export const GERENTE_ATIVO = 'Já existe um gerente ativo nesta pasta.';

/** Gerente antigo só é dado como parado (para outro PC assumir a vaga) sem sinal por max(5 min, 6× o intervalo). */
export const gerenteGoneMs = (intervalMs: number) => Math.max(5 * 60_000, 6 * intervalMs);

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

/** Resumo curto (FNV-1a) dos campos compartilhados: detecta edição local feita antes de recarregar o painel. */
const leadHash = (l: SharedLead): string => {
  const t = JSON.stringify(SHARED_KEYS.map((k) => l[k]));
  let h = 0x811c9dc5;
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
};

const maxIso = (a: string | null, b: string | null) => (!a ? b : !b ? a : a >= b ? a : b);

/**
 * PC que nunca sincronizou com esta pasta: o lead da pasta manda (dono, etapa, etiquetas, nome, provisório);
 * daqui só vem atividade (última mensagem, follow-up, "não automatizar") e o histórico.
 */
const mergeActivity = (r: SharedLead, l: SharedLead, history: SharedLead['history']): SharedLead => ({
  ...r,
  lastInboundAt: maxIso(r.lastInboundAt, l.lastInboundAt),
  lastOutboundAt: maxIso(r.lastOutboundAt, l.lastOutboundAt),
  firstResponseMs: r.firstResponseMs ?? l.firstResponseMs,
  followupAttempts: Math.max(r.followupAttempts, l.followupAttempts),
  followupLastAt: maxIso(r.followupLastAt, l.followupLastAt),
  noAutomation: r.noAutomation || l.noAutomation,
  history,
});

/** Lead em branco; entra na primeira etapa do funil do grupo (`g`). */
const blankLead = (id: string, g: { funnel?: unknown } | null | undefined): SharedLead => {
  const phone = id.split('@')[0];
  return {
    id, phone, name: phone, ownerId: null, provisional: false, stage: entryStage(funnelOf(g)), tags: [], noAutomation: false,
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

/**
 * Contingência (gerente offline): contato novo, ou ainda sem dono, que escreveu neste PC fica marcado como
 * provisório para a fila poder pegar. Não mexe em lead que já tem dono.
 */
export async function markProvisional(chatId: string, name: string, d: AtendeAIDb = appDb): Promise<void> {
  if (!isIndividualChat(chatId)) return;
  const group = (await d.kv.get('group'))?.value as { funnel?: unknown } | undefined;
  await d.transaction('rw', d.leads, async () => {
    const cur = await d.leads.get(chatId);
    if (cur && (cur.ownerId || cur.provisional)) return;
    const base: Lead = cur ?? { ...blankLead(chatId, group), name: name || chatId.split('@')[0], botActive: false };
    await d.leads.put({ ...base, provisional: true });
  });
}

export function createSyncClient(deps: SyncDeps): SyncClient {
  const d = deps.db ?? appDb;
  const gerente = deps.role === 'gerente';
  const version = deps.version ?? '1.0.0';
  const iso = () => deps.now().toISOString();

  let state: GroupState | null = null;
  let sellerId = deps.sellerId;
  let waNumber: string | null = null;
  let companyNumber: string | null = null;
  let hasFolder = false;
  let access: Access = { ok: true };
  /** Número com que este PC já pediu entrada (o pedido é feito uma vez; de novo só se o número mudar). */
  let joinedFor: string | null = null;
  /** O atendeai.json já foi lido neste PC: companyNumber null passa a significar "a pasta ainda não tem número". */
  let companyRead = false;
  /** Último número gravado em kv('company'). */
  let companyCached: string | null = null;
  /**
   * Gerente — guardado em kv('group').sync (sobrevive a recarregar o painel):
   * groupId da pasta com que este PC já sincronizou ('' = pasta sem atendeai.json); baseRev = último rev lido ou
   * gravado na pasta (edição offline não mexe); dirtyLeads = leads alterados aqui desde a última gravação do
   * estado.json; metaDirty = outra mudança (distribuição, pedidos aplicados) ainda não gravada.
   */
  let sync: { groupId: string | null; baseRev: number | null; metaDirty: boolean } = { groupId: null, baseRev: null, metaDirty: false };
  const dirtyLeads = new Set<string>();
  /** Gerente: leadId → resumo do último valor sincronizado com a pasta (kv('group').sync.snap). */
  const snap = new Map<string, string>();
  /** Vendedor: rev já espelhado no banco local. */
  let mirroredRev = -1;
  /** Presença por sellerId (última leitura). */
  let presences: Record<string, { online: boolean; absent: boolean }> = {};
  /** Presença por pcId (última leitura, como está na pasta); null = ainda não lida. */
  let rawPresences: Record<string, Presence> | null = null;
  /** Gerente: a pasta tem outra vaga de gerente ainda ativa (ou que este PC não pode assumir); nada é gravado. */
  let otherGerente = false;
  const status: SyncStatus = { folder: 'sem_pasta', managerOnline: gerente, pendingLocal: 0, lastSyncAt: null, companyNumber: null, access };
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
    status.pendingLocal = gerente ? dirtyLeads.size + (sync.metaDirty ? 1 : 0) : await unsentCount();
    const key = JSON.stringify(status);
    if (key !== lastEmitted) {
      lastEmitted = key;
      deps.onStatus({ ...status });
      await d.kv.put({ key: STATUS_KEY, value: { ...status } }).catch(() => {});
    }
  };
  const emitState = () => { if (state) deps.onState(state); };

  /** Serializa e nunca lança: erro inesperado vai para o log; a pasta caída já vira status. */
  const guarded = (fn: () => Promise<unknown>) => serial(async () => {
    try { await fn(); } catch (e) { logger.error('Falha na sincronização', { error: String(e) }); }
    await emitStatus();
  });

  const mySellerId = () => sellerId ?? state?.sellers.find((x) => x.pcId === deps.pcId)?.id ?? null;
  const mySeller = (): Seller | undefined => { const id = mySellerId(); return state?.sellers.find((x) => x.id === id); };

  /** Sem pasta (um só PC) não há grupo nem número da empresa a conferir. */
  function recomputeAccess(s: GroupState | null = state) {
    access = hasFolder ? checkAccess({ state: gerente ? null : s, pcId: deps.pcId, waNumber, companyNumber }) : { ok: true };
    // Gerente com pasta cujo número da empresa ainda não é conhecido (nem em cache, nem lido): bot parado até saber.
    if (access.ok && gerente && hasFolder && companyNumber === null && !companyRead) {
      access = { ok: false, reason: 'aguardando_aprovacao', message: 'Conectando ao grupo… aguarde alguns segundos.' };
    }
    if (access.ok && gerente && otherGerente) access = { ok: false, reason: 'gerente_ativo', message: GERENTE_ATIVO };
    status.access = access;
    status.companyNumber = companyNumber;
  }

  /**
   * Outras vagas de gerente na pasta (gerente reinstalado, PC novo ou backup restaurado em outro PC). Este PC só as
   * assume com o WhatsApp da empresa e se nenhuma delas deu sinal (presença) há mais de max(5 min, 6× o intervalo).
   * Sem leitura de presença ainda, nenhuma conta como parada.
   */
  const otherGerenteIds = (s: GroupState) => Object.entries(s.pcs).filter(([id, p]) => p.role === 'gerente' && id !== deps.pcId).map(([id]) => id);
  function otherGerentes(s: GroupState): { ids: string[]; canTakeOver: boolean } {
    const ids = otherGerenteIds(s);
    const now = deps.now().getTime();
    const snap = rawPresences;
    const gone = (id: string) => {
      if (!snap) return false;
      const at = Date.parse(String(Object.hasOwn(snap, id) ? snap[id]?.at : ''));
      return !Number.isFinite(at) || now - at > gerenteGoneMs(deps.intervalMs);
    };
    const sameNumber = !!companyNumber && !!waNumber && digits(companyNumber) === digits(waNumber);
    return { ids, canTakeOver: sameNumber && ids.every(gone) };
  }

  async function openFolder(): Promise<FolderLike | null> {
    try {
      const f = await deps.folder();
      hasFolder = !!f;
      if (!f) status.folder = 'sem_pasta';
      return f;
    } catch (e) {
      hasFolder = true;
      status.folder = e instanceof FolderPermissionError ? 'sem_permissao' : 'offline';
      return null;
    }
  }

  /** Executa contra a pasta; pasta caída vira status `offline` (nunca lança por isso). */
  async function withFolder(fn: (f: FolderLike) => Promise<void>): Promise<boolean> {
    const f = await openFolder();
    if (!f) return false;
    try {
      await fn(f);
      status.folder = 'ok';
      status.lastSyncAt = iso();
      return true;
    } catch (e) {
      if (!(e instanceof FolderOfflineError)) throw e;
      status.folder = 'offline';
      return false;
    }
  }

  type StoredSync = { groupId?: unknown; baseRev?: unknown; dirtyLeads?: unknown; metaDirty?: unknown; snap?: unknown };
  async function loadLocal(): Promise<GroupState> {
    const { sync: saved, ...meta } = ((await d.kv.get('group'))?.value ?? {}) as Partial<GroupState> & { sync?: StoredSync };
    if (gerente && saved) {
      sync = {
        groupId: typeof saved.groupId === 'string' ? saved.groupId : null,
        baseRev: typeof saved.baseRev === 'number' ? saved.baseRev : null,
        metaDirty: saved.metaDirty === true,
      };
      if (Array.isArray(saved.dirtyLeads)) saved.dirtyLeads.forEach((id) => { if (typeof id === 'string') dirtyLeads.add(id); });
      if (saved.snap && typeof saved.snap === 'object') {
        for (const [id, h] of Object.entries(saved.snap as Record<string, unknown>)) if (typeof h === 'string') snap.set(id, h);
      }
    }
    const leads = Object.fromEntries((await d.leads.toArray()).map((l) => [l.id, toShared(l)]));
    if (gerente) {
      // Edição feita aqui logo antes de recarregar (sem tique): difere do último valor sincronizado.
      const never = sync.groupId === null || sync.baseRev === null;
      for (const [id, l] of Object.entries(leads)) {
        if (!isIndividualChat(id)) continue;
        if (never || snap.get(id) !== leadHash(l)) dirtyLeads.add(id);
      }
    }
    return { ...emptyGroup(), ...meta, leads };
  }

  /** Último valor sincronizado de cada lead que não está sujo. */
  function snapshotSynced() {
    for (const [id, l] of Object.entries(state!.leads)) if (!dirtyLeads.has(id)) snap.set(id, leadHash(l));
  }
  const ensureState = async () => {
    if (!state) {
      state = await loadLocal();
      // Último número da empresa conhecido: vale mesmo com a pasta fora do ar na abertura.
      const cached = (await d.kv.get('company'))?.value as { number?: unknown } | undefined;
      if (typeof cached?.number === 'string' && cached.number) { companyNumber = cached.number; companyCached = cached.number; }
    }
    return state;
  };

  /** Lê o número da empresa na pasta e guarda uma cópia local. */
  async function loadCompany(f: FolderLike) {
    companyNumber = await readCompanyNumber(f);
    companyRead = true;
    await cacheCompany();
  }
  async function cacheCompany() {
    if (companyNumber && companyCached !== companyNumber) {
      await d.kv.put({ key: 'company', value: { number: companyNumber } });
      companyCached = companyNumber;
    }
  }
  const digits = (n: string) => n.replace(/\D/g, '');

  async function mirrorMeta(s: GroupState) {
    const { leads: _leads, ...meta } = s;
    const value = gerente ? { ...meta, sync: { ...sync, dirtyLeads: [...dirtyLeads], snap: Object.fromEntries(snap) } } : meta;
    await d.kv.put({ key: 'group', value });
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
      // PC com WhatsApp de outro número não recebe leads.
      if (companyNumber && typeof p.waNumber === 'string' && digits(p.waNumber) !== digits(companyNumber)) continue;
      if (typeof p.sellerId === 'string' && !bySeller[p.sellerId]?.online) bySeller[p.sellerId] = { online, absent: p.absent === true };
    }
    return { bySeller, managerOnline };
  }

  /** Licença deste PC bloqueada (última leitura): o PC não aparece como online e não entra na distribuição. */
  let licBlocked = false;
  type Lic = Awaited<ReturnType<NonNullable<SyncDeps['license']>>>;
  async function readLicense(): Promise<Lic> {
    let lic: Lic = null;
    try { lic = (await deps.license?.()) ?? null; } catch { return null; }
    licBlocked = lic?.blocked === true;
    return lic;
  }

  const writeMyPresence = async (f: FolderLike, online: boolean) => writePresence(f, deps.pcId, {
    sellerId: mySellerId(), role: deps.role, online: online && !licBlocked, absent: mySeller()?.absent ?? false, at: iso(), version, waNumber,
  });

  // ---------- Gerente ----------

  const histKey = (e: { at: string; type: string }) => `${e.at}|${e.type}`;
  /** União do histórico por at+type, em ordem de data. */
  const unionHistory = (a: SharedLead['history'], b: SharedLead['history']) => {
    const seen = new Set(a.map(histKey));
    return [...a, ...b.filter((e) => !seen.has(histKey(e)))].sort((x, y) => x.at.localeCompare(y.at));
  };

  /** Leva para o estado (em memória) as alterações feitas neste PC (bot, painel do gerente) e marca os leads como sujos. */
  async function absorbLocal() {
    const s = await ensureState();
    const changed: Record<string, SharedLead> = {};
    // Etapa que não existe mais no funil (excluída enquanto o lead era editado aqui): o lead vai para a primeira etapa,
    // no banco também (senão a mescla com a pasta traria a etapa órfã de volta).
    const funnel = funnelOf(s);
    await d.transaction('rw', d.leads, async () => {
      const orphans = (await d.leads.toArray()).filter((l) => isIndividualChat(l.id) && !hasStage(funnel, l.stage));
      if (orphans.length) await d.leads.bulkPut(orphans.map((l) => ({ ...l, stage: entryStage(funnel) })));
    });
    for (const l of await d.leads.toArray()) {
      if (!isIndividualChat(l.id)) continue;
      const sh = toShared(l);
      const cur = Object.hasOwn(s.leads, l.id) ? s.leads[l.id] : undefined;
      if (!cur || !sameShared(cur, sh)) changed[l.id] = sh;
    }
    const ids = Object.keys(changed);
    if (!ids.length) return;
    ids.forEach((id) => dirtyLeads.add(id));
    state = { ...s, leads: { ...s.leads, ...changed } };
    await mirrorMeta(state);
  }

  /**
   * Grava no banco local só os leads que `next` mudou em relação a `base` (o estado logo após absorbLocal).
   * Se o lead local mudou desde `base` (bot ou painel durante a leitura da pasta), mescla campo a campo:
   * o que o pedido mudou vence; o resto fica como está aqui. O que sobrar diferente entra no próximo absorbLocal.
   */
  async function mirrorChanged(base: GroupState, next: GroupState) {
    const baseOf = (id: string) => (Object.hasOwn(base.leads, id) ? base.leads[id] : undefined);
    const ids = Object.keys(next.leads).filter((id) => { const b = baseOf(id); return !b || !sameShared(b, next.leads[id]); });
    if (ids.length) {
      await d.transaction('rw', d.leads, async () => {
        const cur = await d.leads.bulkGet(ids);
        const puts: Lead[] = [];
        ids.forEach((id, i) => {
          const n = next.leads[id];
          const c = cur[i];
          if (!c) { puts.push({ ...n, botActive: false }); return; }
          const b = baseOf(id) ?? blankLead(id, next);
          const merged = { ...c } as Record<string, unknown>;
          for (const k of SHARED_KEYS) {
            const j = (v: unknown) => JSON.stringify(v);
            const reqChanged = j(n[k]) !== j(b[k]);
            const localChanged = j(c[k]) !== j(b[k]);
            if (k === 'history' && reqChanged && localChanged) merged.history = unionHistory(n.history, c.history);
            else if (reqChanged || !localChanged) merged[k] = n[k];
          }
          if (!sameShared(toShared(c), toShared(merged as unknown as Lead))) puts.push(merged as unknown as Lead);
        });
        if (puts.length) await d.leads.bulkPut(puts);
      });
    }
  }

  /**
   * Junta o banco local com `base`, numa transação. Lead sujo (marcado, diferente do que o estado em memória
   * tinha = editado agora há pouco, ou ausente da base) vai do banco para o estado, com o histórico unido; os demais vão de `base`
   * para o banco (preservando botActive). `neverSynced`: a base é a pasta porque este PC nunca sincronizou com ela.
   */
  async function mergeLocal(base: GroupState, neverSynced: boolean): Promise<GroupState> {
    const mem = state!;
    const leads = { ...base.leads };
    await d.transaction('rw', d.leads, async () => {
      const rows = await d.leads.toArray();
      const local = new Set<string>();
      const puts: Lead[] = [];
      for (const row of rows) {
        if (!isIndividualChat(row.id)) continue;
        local.add(row.id);
        const sh = toShared(row);
        const m = Object.hasOwn(mem.leads, row.id) ? mem.leads[row.id] : undefined;
        const b = Object.hasOwn(leads, row.id) ? leads[row.id] : undefined;
        // Também é sujo o lead que só existe aqui (a base nunca o viu).
        if (dirtyLeads.has(row.id) || !m || !b || !sameShared(m, sh)) {
          dirtyLeads.add(row.id);
          const history = unionHistory(b?.history ?? [], sh.history);
          // Nunca sincronizou: a linha local pode ser um lead em branco criado offline para um cliente que a pasta já tem.
          const merged: SharedLead = b && neverSynced ? mergeActivity(b, sh, history) : { ...sh, history };
          leads[row.id] = merged;
          if (!sameShared(merged, sh)) puts.push({ ...row, ...merged });
        } else if (b && !sameShared(b, sh)) {
          puts.push({ ...row, ...b });
        }
      }
      for (const [id, b] of Object.entries(leads)) if (!local.has(id)) puts.push({ ...b, botActive: false });
      if (puts.length) await d.leads.bulkPut(puts);
    });
    return { ...base, leads };
  }

  async function readGroupId(f: FolderLike): Promise<string> {
    const t = await f.readText(PATHS.root);
    try { const id = t ? (JSON.parse(t) as { groupId?: unknown }).groupId : null; return typeof id === 'string' ? id : ''; } catch { return ''; }
  }

  /**
   * Sincroniza com a pasta (gerente). Base = estado da pasta se este PC nunca sincronizou com ela (groupId) ou se ela
   * está à frente do último rev visto; senão, o estado local. Sobre a base entram os leads sujos do banco local e,
   * com `withRequests`, os pedidos dos vendedores. Grava se houver algo novo.
   */
  async function syncFolder(f: FolderLike, withRequests: boolean, attempt = 0): Promise<void> {
    await absorbLocal();
    const prevRev = state!.rev;
    const remote = await readGroup(f);
    const gid = await readGroupId(f);
    const fresh = sync.groupId !== gid || sync.baseRev === null;
    const useRemote = !!remote && (fresh || remote.rev > (sync.baseRev ?? -1));
    let base = await mergeLocal(useRemote ? remote! : state!, useRemote && fresh);
    // Outra vaga de gerente: ativa (ou outro número) bloqueia este PC sem gravar nada; parada há bastante tempo, este PC assume.
    // A presença é lida agora (nunca a de um tique anterior).
    if (otherGerenteIds(base).length) rawPresences = await readPresences(f);
    const others = otherGerentes(base);
    otherGerente = others.ids.length > 0 && !others.canTakeOver;
    if (otherGerente) {
      state = base;
      if (useRemote) sync = { ...sync, groupId: gid, baseRev: remote!.rev };
      await mirrorMeta(state);
      recomputeAccess();
      return;
    }
    if (others.ids.length) {
      base = takeOverGerente(base, others.ids, deps.pcId, iso());
      sync.metaDirty = true;
    }
    // O PC do gerente ocupa uma das vagas do grupo.
    const mine = base.pcs[deps.pcId];
    if (!mine?.approved || (mySellerId() && mine.sellerId !== mySellerId())) {
      base = withManager(base, deps.pcId, mySellerId() ?? mine?.sellerId ?? null);
      sync.metaDirty = true;
    }
    // O gerente também é vendedor: o cadastro dele é conferido a cada sincronização até existir e estar na vaga dele.
    const linked = base.pcs[deps.pcId]?.sellerId;
    const linkedSeller = linked ? base.sellers.find((x) => x.id === linked) : undefined;
    if (linkedSeller && linkedSeller.pcId !== deps.pcId) {
      // Vaga aponta para um vendedor que existe, mas que não aponta para este PC: só religa (nunca cria outro).
      base = { ...base, sellers: base.sellers.map((x) => (x.id === linked ? { ...x, pcId: deps.pcId } : x.pcId === deps.pcId ? { ...x, pcId: null } : x)) };
      sync.metaDirty = true;
    } else if (!linkedSeller) {
      let name = '';
      try { name = (await deps.userName?.())?.trim() ?? ''; } catch { /* sem nome: "Gerente" */ }
      const next = ensureManagerSeller(base, deps.pcId, name);
      if (next !== base) { base = next; sync.metaDirty = true; }
    }
    state = base;
    const inSync = !!remote && (useRemote || remote.rev === sync.baseRev);
    if (useRemote) sync = { ...sync, groupId: gid, baseRev: remote!.rev };
    await mirrorMeta(state);
    if (withRequests) {
      const batches: PcRequests[] = [];
      for (const pcId of await f.list('pcs')) {
        // O pcId vem do nome da pasta, nunca do conteúdo do arquivo.
        if (isPcId(pcId) && pcId !== deps.pcId) batches.push({ ...(await readRequests(f, pcId)), pcId });
      }
      const sellerByPc = Object.fromEntries(base.sellers.filter((x) => x.pcId).map((x) => [x.pcId!, x]));
      const next = applyRequests(base, batches, { sellerByPc, now: iso(), managerOnline: true });
      if (next !== base) {
        // Edições locais feitas durante as leituras acima são preservadas pela mescla do mirrorChanged.
        await mirrorChanged(base, next);
        sync.metaDirty = true;
        state = base = next;
        await mirrorMeta(state);
      }
      // PCs novos entram sozinhos enquanto houver vaga; os que sobram ficam pendentes.
      // Só entram PCs com o WhatsApp do número da empresa (sem número definido, entram todos).
      const joins = (await readJoins(f, (id) => isPcId(id) && id !== deps.pcId && !base.pcs[id]))
        .filter((j) => !companyNumber || digits(j.waNumber) === digits(companyNumber));
      const admitted = admitJoins(base, joins, iso());
      if (admitted !== base) {
        sync.metaDirty = true;
        state = base = admitted;
        await mirrorMeta(state);
      }
    }
    // A pasta só fica para trás do local se foi restaurada de uma cópia antiga: aí regrava.
    if (inSync && !dirtyLeads.size && !sync.metaDirty) {
      snapshotSynced();
      await mirrorMeta(state!);
      return;
    }
    // Alguém gravou o estado.json depois da nossa leitura (ex.: a página do app sem resposta do painel): refaz a mescla sobre o novo.
    // Pedidos, entradas e leads sujos são reaplicados; `metaDirty` garante a gravação.
    if (attempt < 2) {
      const latest = await readGroup(f);
      if (latest && latest.rev > (remote?.rev ?? 0)) return syncFolder(f, withRequests, attempt + 1);
    }
    const written = { ...base, rev: Math.max(remote?.rev ?? 0, prevRev, base.rev) + 1, updatedAt: iso() };
    await writeGroup(f, written);
    state = written;
    sync = { groupId: gid, baseRev: written.rev, metaDirty: false };
    dirtyLeads.clear();
    snapshotSynced();
    await mirrorMeta(state);
  }

  async function tickGerente() {
    await ensureState();
    await readLicense();
    const reached = await withFolder(async (f) => {
      await writeMyPresence(f, true);
      await loadCompany(f);
      // Primeiro número visto num grupo sem número da empresa: vira o número da empresa (sem perguntar).
      if (companyNumber === null && waNumber && await writeCompanyNumber(f, waNumber)) { companyNumber = waNumber; await cacheCompany(); }
      rawPresences = await readPresences(f);
      presences = readOnline(rawPresences).bySeller;
      // Outro gerente: conferido de novo a cada tique (no syncFolder), que volta a bloquear se ainda for o caso.
      otherGerente = false;
      recomputeAccess();
      // Número diferente: o gerente não admite PCs nem grava leads até confirmar a troca.
      if (access.ok) { await syncFolder(f, true); if (!otherGerente) await purgeOld(f); }
    });
    // Pasta indisponível: o local segue valendo (marcado como sujo) até ela voltar.
    if (!reached) await absorbLocal();
    recomputeAccess();
    emitState();
  }

  /** Mudança do próprio gerente sobre o estado (em memória e no banco local), marcada para gravar. */
  async function commitLocal(base: GroupState, next: GroupState) {
    await mirrorChanged(base, next);
    for (const [id, l] of Object.entries(next.leads)) {
      const b = Object.hasOwn(base.leads, id) ? base.leads[id] : undefined;
      if (!b || !sameShared(b, l)) dirtyLeads.add(id);
    }
    sync.metaDirty = true;
    state = next;
    await mirrorMeta(state);
  }

  /** Mudança do próprio gerente sobre o estado: espelha, marca como suja e tenta gravar. */
  async function commitGerente(base: GroupState, next: GroupState) {
    await commitLocal(base, next);
    await withFolder((f) => syncFolder(f, false));
  }

  /** Restauração de backup: o estado inteiro é substituído; leads sujos e resumos do estado antigo não podem sobrescrevê-lo. */
  async function replaceLocal(op: Extract<GroupOp, { t: 'replaceGroup' }>) {
    const next = applyGroupOp(state!, op);
    if (next === state) return;
    dirtyLeads.clear();
    snap.clear();
    // Os leads restaurados são o novo "local": todos seguem para a pasta e o banco passa a espelhar exatamente o estado.
    await d.transaction('rw', d.leads, async () => {
      const cur = new Map((await d.leads.toArray()).map((l) => [l.id, l]));
      await d.leads.clear();
      await d.leads.bulkPut(Object.values(next.leads).map((l) => ({ ...l, botActive: cur.get(l.id)?.botActive ?? false })));
    });
    Object.keys(next.leads).forEach((id) => dirtyLeads.add(id));
    sync.metaDirty = true;
    state = next;
    await mirrorMeta(state);
  }

  /** Aplica a edição sobre o estado local (sem gravar). Devolve a mensagem de erro, se a edição for recusada. */
  async function applyLocal(op: GroupOp): Promise<string | null> {
    if (op.t === 'replaceGroup') { await replaceLocal(op); return null; }
    await absorbLocal();
    const s = state!;
    let next: GroupState;
    try { next = applyGroupOp(s, op); } catch (e) { return (e as Error).message || 'Não foi possível aplicar a alteração.'; }
    if (next !== s) await commitLocal(s, next);
    return null;
  }

  const FOLDER_UNREACHABLE = 'A pasta de trabalho está fora do alcance. Tente de novo em instantes.';

  /**
   * Edição vinda da página do app. Só responde ok depois de gravar na pasta um estado que contém a edição (opId);
   * se a gravação adotou um estado mais novo da pasta sem ela, aplica de novo (até 3 vezes). Sem pasta (um só PC),
   * o estado local é o oficial.
   */
  async function applyOpGerente(op0: GroupOp): Promise<{ ok: boolean; error?: string }> {
    await ensureState();
    const op: GroupOp = op0.opId ? op0 : { ...op0, opId: newId() };
    for (let attempt = 0; attempt < 3; attempt++) {
      const f = await openFolder();
      if (!f) {
        if (hasFolder) return { ok: false, error: FOLDER_UNREACHABLE };
        const error = await applyLocal(op);
        emitState();
        return error ? { ok: false, error } : { ok: true };
      }
      let error: string | null = null;
      try {
        // Estado mais novo da pasta primeiro; depois a edição; depois a gravação.
        await syncFolder(f, false);
        if (otherGerente) return { ok: false, error: GERENTE_ATIVO };
        error = await applyLocal(op);
        if (!error) await syncFolder(f, false);
        status.folder = 'ok';
        status.lastSyncAt = iso();
      } catch (e) {
        if (!(e instanceof FolderOfflineError)) throw e;
        status.folder = 'offline';
        return { ok: false, error: FOLDER_UNREACHABLE };
      }
      emitState();
      if (error) return { ok: false, error };
      if (hasOp(state!, op.opId) && sync.baseRev === state!.rev && !sync.metaDirty) return { ok: true };
    }
    return { ok: false, error: 'Não foi possível salvar a alteração. Tente de novo.' };
  }

  let lastPurge = 0;
  async function purgeOld(f: FolderLike) {
    const t = deps.now().getTime();
    if (t - lastPurge < 3_600_000) return;
    lastPurge = t;
    await purgeSuggestions(f, deps.now(), (state?.sellers ?? []).map((x) => x.id));
  }

  async function distributeGerente(leadId: string, reason: string, onlyUnowned = false) {
    if (!access.ok) return;
    // Estado e presença do momento; com a pasta fora do ar vale a última lida.
    await withFolder(async (f) => { await syncFolder(f, false); rawPresences = await readPresences(f); presences = readOnline(rawPresences).bySeller; });
    if (otherGerente) return;
    await absorbLocal();
    const s = state!;
    const existing = Object.hasOwn(s.leads, leadId) ? s.leads[leadId] : undefined;
    if (!existing && !isIndividualChat(leadId)) return;
    const lead = existing ?? blankLead(leadId, s);
    // Contato novo: só dá dono a quem ainda não tem (outra distribuição ou um "pegar" já resolveu).
    if (onlyUnowned && lead.ownerId) return;
    const managerId = mySellerId() ?? '';
    const pres = managerId ? { ...presences, [managerId]: { online: !licBlocked, absent: mySeller()?.absent ?? false } } : presences;
    // Grupo só com o PC do gerente: não há para quem distribuir; o contato é do gerente.
    const alone = !!managerId && !Object.entries(s.pcs).some(([id, p]) => id !== deps.pcId && p.approved);
    const { ownerId, cfg } = alone
      ? { ownerId: managerId, cfg: s.distribution }
      : chooseOwner(s.distribution, eligibleMembers(s, pres), lead.ownerId);
    const from = lead.ownerId;
    const assigned = !!ownerId && ownerId !== from;
    if (!assigned && existing && cfg === s.distribution) return;
    const nl: SharedLead = assigned
      ? { ...lead, ownerId, history: [...lead.history, { at: iso(), type: from ? 'transferido' : 'atribuido', from, to: ownerId, reason }] }
      : lead;
    await commitGerente(s, { ...s, leads: { ...s.leads, [leadId]: nl }, distribution: cfg, updatedAt: iso() });
  }

  /** Bloqueado pelo grupo ou pelo número da empresa: nada de pedido; o painel já mostra o motivo. */
  function refused(): boolean {
    if (access.ok) return false;
    deps.onResult?.({ reqId: '', ok: false, message: access.message });
    return true;
  }

  async function requestGerente(r: NewRequest): Promise<string> {
    if (refused()) return '';
    await withFolder((f) => syncFolder(f, false));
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
    await commitGerente(s, next);
    deps.onResult?.({ reqId, ok: res.ok, message: resultMessage(res, next, r.leadId) });
    emitState();
    return reqId;
  }

  // ---------- Vendedor ----------

  /** Linha do outbox. `sent`: já está na pasta; a linha só sai quando o gerente responde (sobrevive a recarregar o painel). */
  type Row = OutboxRow & { order: number; req: NewRequest; sent?: boolean };
  const outboxRows = async () => ((await d.outbox.toArray()) as Row[])
    .sort((a, b) => Number(a.order) - Number(b.order) || a.createdAt.localeCompare(b.createdAt));
  const unsentCount = async () => (await d.outbox.toArray()).filter((r) => !r.sent).length;

  /**
   * Entrega o outbox em ordem. Pedido já presente na pasta (queda no meio da entrega) não é repetido;
   * pedido marcado como entregue que sumiu da pasta sem resposta é entregue de novo.
   */
  async function flush(f: FolderLike) {
    const rows = await outboxRows();
    if (!rows.length) return;
    const acks = (await readGroup(f))?.acks[deps.pcId]?.results ?? {};
    const there = new Set((await readRequests(f, deps.pcId)).items.map((i) => i.reqId));
    for (const row of rows) {
      if (Object.hasOwn(acks, row.id) || there.has(row.id)) {
        if (!row.sent) await d.outbox.update(row.id, { sent: true });
        continue;
      }
      await appendRequest(f, deps.pcId, { ...row.req, reqId: row.id, at: row.createdAt });
      await d.outbox.update(row.id, { sent: true });
    }
  }

  /** Aplica o estado do gerente. Retorna true se algo mudou para o painel (rev novo ou pedido respondido). */
  async function adopt(remote: GroupState): Promise<boolean> {
    const results = remote.acks[deps.pcId]?.results ?? {};
    let resolved = false;
    for (const row of await outboxRows()) {
      if (!row.sent || !Object.hasOwn(results, row.id)) continue;
      await d.outbox.delete(row.id);
      resolved = true;
      const r = results[row.id];
      deps.onResult?.({ reqId: row.id, ok: r.ok, message: resultMessage(r, remote, row.req.leadId) });
    }
    const changed = remote.rev !== mirroredRev || resolved;
    if (changed) {
      // Mudança otimista com pedido ainda sem resposta fica como está até o gerente decidir.
      const skip = new Set<string>();
      for (const row of await outboxRows()) if (row.req.leadId) skip.add(row.req.leadId);
      await mirrorLeads(remote, skip);
      mirroredRev = remote.rev;
    }
    state = remote;
    return changed;
  }

  /** O gerente informa o vendedor deste PC em pcs[pcId]; guarda para as próximas aberturas. */
  async function learnSeller(remote: GroupState) {
    const sid = remote.pcs[deps.pcId]?.sellerId;
    if (!sid || sid === sellerId) return;
    sellerId = sid;
    await saveSettings({ sellerId: sid }, d);
  }

  /** Pede entrada no grupo uma vez (com nome, chave e número); de novo só se o número mudar. PC removido só volta por requestRejoin. */
  async function maybeJoin(f: FolderLike, remote: GroupState | null) {
    if (!waNumber || joinedFor === waNumber || remote?.removed?.[deps.pcId]) return;
    const who = await deps.identity?.();
    if (!who?.name) return;
    await requestJoin(f, { pcId: deps.pcId, name: who.name, machineKey: who.machineKey, waNumber });
    joinedFor = waNumber;
  }

  /** Última licença gravada (só regrava quando muda). */
  let licenseSent = '';
  async function publishLicense(f: FolderLike, lic: Lic) {
    if (!lic) return;
    const key = JSON.stringify([lic.expires, lic.state, iso().slice(0, 13)]); // regrava a cada hora, caso o arquivo some da pasta
    if (key === licenseSent) return;
    await writePcLicense(f, deps.pcId, lic);
    licenseSent = key;
  }

  let emittedOnce = false;
  async function tickVendedor() {
    await ensureState();
    let changed = false;
    const lic = await readLicense();
    await withFolder(async (f) => {
      await writeMyPresence(f, true);
      await publishLicense(f, lic);
      await loadCompany(f);
      const remote = await readGroup(f);
      await maybeJoin(f, remote);
      if (remote) await learnSeller(remote);
      recomputeAccess(remote ?? state);
      status.managerOnline = readOnline(await readPresences(f)).managerOnline;
      if (access.ok) {
        await flush(f);
        if (remote) changed = await adopt(remote);
      } else if (remote) {
        // Sem vaga ou com outro número: só o necessário para saber quando liberar; nenhum lead é lido.
        const prev = state;
        state = { ...remote, leads: {} };
        changed = !prev || prev.rev !== remote.rev || JSON.stringify([prev.pcs, prev.removed]) !== JSON.stringify([remote.pcs, remote.removed]) || Object.keys(prev.leads).length > 0;
      }
    });
    recomputeAccess();
    // Só avisa o painel quando há novidade (o primeiro estado, local ou da pasta, sempre vai).
    if (changed || !emittedOnce) { emittedOnce = true; emitState(); }
  }

  async function requestVendedor(r: NewRequest): Promise<string> {
    if (refused()) return '';
    const reqId = await enqueueRequest(d, r, iso());
    // Já está guardado no outbox: falha na entrega só adia para o próximo tique.
    await guarded(() => withFolder(flush));
    return reqId;
  }

  // ---------- API ----------

  /** Backup automático: uma vez por dia local, só com a pasta alcançada neste tique. Falha vira log (retenta em 10 min). */
  let backupDay = '';
  let backupRetryAt = 0;
  async function dailyBackup() {
    if (status.folder !== 'ok') return;
    const t = deps.now();
    const today = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    if (backupDay === today || t.getTime() < backupRetryAt) return;
    try {
      const f = await deps.folder();
      if (!f) return;
      await autoBackup(f, deps.pcId, deps.role, today, d);
      backupDay = today;
    } catch (e) {
      backupRetryAt = t.getTime() + 600_000;
      logger.error('Falha no backup automático', { error: String(e) });
    }
  }

  const tick = () => guarded(async () => { await (gerente ? tickGerente : tickVendedor)(); await dailyBackup(); });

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
    distribute: (leadId, reason, opts) => (gerente
      ? guarded(async () => { await ensureState(); await distributeGerente(leadId, reason, opts?.onlyUnowned === true); emitState(); })
      : Promise.resolve()),
    setWaNumber(n) {
      if (n === waNumber) return;
      waNumber = n;
      void tick();
    },
    confirmCompanyNumber: () => guarded(async () => {
      if (!gerente || !waNumber) return;
      const n = waNumber;
      let saved = false;
      await withFolder(async (f) => { saved = await writeCompanyNumber(f, n); });
      if (saved) { companyNumber = n; companyRead = true; await cacheCompany(); }
    }).then(() => tick()),
    requestRejoin: () => guarded(async () => {
      if (gerente || !waNumber) return;
      const who = await deps.identity?.();
      if (!who?.name) return;
      const n = waNumber;
      await withFolder((f) => requestJoin(f, { pcId: deps.pcId, name: who.name, machineKey: who.machineKey, waNumber: n, rejoin: true }));
    }).then(() => tick()),
    applyOp: (op) => {
      if (!gerente) return Promise.resolve({ ok: false, error: 'Só o gerente pode alterar o grupo.' });
      // Fila própria (serial): nunca deixa uma falha inesperada derrubar a fila dos próximos tiques.
      return serial(async () => {
        try { const r = await applyOpGerente(op); await emitStatus(); return r; }
        catch (e) { logger.error('Falha ao aplicar alteração do gerente', { error: String(e) }); return { ok: false, error: 'Não foi possível aplicar a alteração.' }; }
      });
    },
    tick,
  };
}
