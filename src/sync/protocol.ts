// Protocolo de arquivos da pasta de trabalho. O gerente é o único que grava gerente/*; cada PC só grava em pcs/<seuPcId>/*.
import { newId, nowIso } from '../shared/ids';
import { DEFAULT_AUTOMATIONS, DEFAULT_FUNNEL, type FunnelAutomations } from '../crm/funnel';
import type { DistributionConfig, FunnelStage, Lead, Role, Seller, Stage } from '../shared/types';
import type { FolderLike } from './folder';

export const FORMAT = 1;
const GERENTE_RECENTE_MS = 2 * 60_000;

export const PATHS = {
  root: 'atendeai.json',
  estado: 'gerente/estado.json',
  licencaGerente: 'gerente/licenca.json',
  sugestao: (id: string) => `gerente/sugestoes/${id}.json`,
  sugestaoAnexo: (id: string, anexo: string) => `gerente/sugestoes/${id}/${anexo}`,
  pedidos: (pcId: string) => `pcs/${pcId}/pedidos.json`,
  presenca: (pcId: string) => `pcs/${pcId}/presenca.json`,
  entrada: (pcId: string) => `pcs/${pcId}/entrada.json`,
  respostas: (pcId: string) => `pcs/${pcId}/respostas.json`,
  licencaPc: (pcId: string) => `pcs/${pcId}/licenca.json`,
  backup: (pcId: string, dia: string) => `backup/${pcId}/${dia}.json`,
  trial: 'trial.json',
} as const;

export type SharedLead = Omit<Lead, 'botActive'>;
export type RequestResult = { ok: true } | { ok: false; reason: 'ja_atribuido' | 'sem_permissao' | 'invalido' };

/** Vaga do grupo: o gerente também ocupa uma (role 'gerente'). */
export interface PcEntry { sellerId: string | null; approved: boolean; role: Role; joinedAt: string }

export interface GroupState {
  format: 1;
  rev: number;
  updatedAt: string;
  sellers: Seller[];
  leads: Record<string, SharedLead>;
  tags: string[];
  distribution: DistributionConfig;
  /** Legado (não usado): quem recebe contatos é decidido pelos membros da distribuição. */
  managerServes: boolean;
  flowActiveId: string | null;
  acks: Record<string, { lastReqSeq: number; results: Record<string, RequestResult> }>;
  /** PCs do grupo (no máximo 4). */
  pcs: Record<string, PcEntry>;
  /** PCs removidos pelo gerente (pcId → quando): pedidos de entrada anteriores a isso não readmitem o PC. */
  removed?: Record<string, string>;
  /** Teto de envios de follow-up por hora em cada PC (gerente define; padrão 10, máximo 30). */
  followupMaxPerHour?: number;
  /** Etapas do funil, em ordem (só o gerente edita). Ausente em pastas antigas: vale o funil padrão (crm/funnel.ts). */
  funnel?: FunnelStage[];
  /** Etapas usadas pelas automações do follow-up (gerente). Ausente: os padrões. */
  automations?: FunnelAutomations;
  /** Últimas edições do gerente já aplicadas (GroupOp.opId): reaplicar uma delas não faz nada. */
  opIds?: string[];
}

export type SyncRequest = {
  reqId: string; seq: number; at: string;
  kind: 'pegar' | 'transferir' | 'etapa' | 'etiqueta' | 'nova_etiqueta' | 'ausente' | 'provisorio' | 'csv' | 'distribuir'
    | 'followup' | 'optout' | 'respondeu';
  leadId?: string; to?: string; stage?: Stage; tag?: string; add?: boolean; value?: boolean;
  rows?: Array<{ name: string; phone: string; tags: string[] }>;
  /**
   * followup: campanha, tentativa, quando saiu, se é comunicado e (última tentativa) quando concluir sem resposta.
   * `stage` (também do 'etapa'): no followup, a etapa da campanha; o gerente só conta a tentativa com o lead nela.
   */
  campaignId?: string; attempt?: number; sentAt?: string; comunicado?: boolean; concludeAt?: string;
  /** respondeu: quando o cliente escreveu (visto no PC do vendedor). */
  inboundAt?: string;
  /** respondeu: o lead do vendedor está na etapa-alvo de uma campanha de follow-up daquele PC (volta para a etapa configurada). */
  followupStage?: string;
};

/** `seq` = último número já emitido por este PC (não volta a zero quando pedidos confirmados são removidos). */
export interface PcRequests { pcId: string; seq: number; items: SyncRequest[] }

export interface Presence { sellerId: string | null; role: Role; online: boolean; absent: boolean; at: string; version: string; waNumber?: string | null }

async function readJson<T>(f: FolderLike, path: string): Promise<T | null> {
  const t = await f.readText(path);
  if (t === null) return null;
  try { return JSON.parse(t) as T; } catch { return null; }
}
const writeJson = (f: FolderLike, path: string, v: unknown) => f.writeText(path, JSON.stringify(v));

export async function readGroup(f: FolderLike): Promise<GroupState | null> {
  const g = await readJson<GroupState>(f, PATHS.estado);
  // Pasta criada antes das vagas do grupo não tem `pcs`.
  return g && (g.pcs && typeof g.pcs === 'object' ? g : { ...g, pcs: {} });
}
export const writeGroup = (f: FolderLike, s: GroupState) => writeJson(f, PATHS.estado, s);

export async function readRequests(f: FolderLike, pcId: string): Promise<PcRequests> {
  const r = await readJson<PcRequests>(f, PATHS.pedidos(pcId));
  return r && Array.isArray(r.items) ? r : { pcId, seq: 0, items: [] };
}

/** Só o próprio PC chama. Descarta pedidos já confirmados pelo gerente (acks.lastReqSeq) para o arquivo não crescer. */
export async function appendRequest(
  f: FolderLike, pcId: string,
  r: Omit<SyncRequest, 'reqId' | 'seq' | 'at'> & Partial<Pick<SyncRequest, 'reqId' | 'at'>>,
): Promise<SyncRequest> {
  const cur = await readRequests(f, pcId);
  const acked = (await readGroup(f))?.acks[pcId]?.lastReqSeq ?? 0;
  const seq = Math.max(cur.seq, acked, ...cur.items.map((i) => i.seq)) + 1;
  const item = { ...r, reqId: r.reqId ?? newId(), at: r.at ?? nowIso(), seq } as SyncRequest;
  await writeJson(f, PATHS.pedidos(pcId), { pcId, seq, items: [...cur.items.filter((i) => i.seq > acked), item] } satisfies PcRequests);
  return item;
}

/** Licença deste PC para o gerente enxergar: só vencimento e situação, nunca o código. */
export interface PcLicense { expires: string | null; state: string }
export const writePcLicense = (f: FolderLike, pcId: string, l: PcLicense) => writeJson(f, PATHS.licencaPc(pcId), { expires: l.expires, state: l.state });
export async function readPcLicense(f: FolderLike, pcId: string): Promise<PcLicense | null> {
  const l = await readJson<Partial<PcLicense>>(f, PATHS.licencaPc(pcId));
  return l && typeof l.state === 'string' ? { expires: typeof l.expires === 'string' ? l.expires : null, state: l.state } : null;
}

export const writePresence = (f: FolderLike, pcId: string, p: Presence) => writeJson(f, PATHS.presenca(pcId), p);

export async function readPresences(f: FolderLike): Promise<Record<string, Presence>> {
  const out: Record<string, Presence> = {};
  for (const pcId of await f.list('pcs')) {
    const p = await readJson<Presence>(f, PATHS.presenca(pcId));
    if (p) out[pcId] = p;
  }
  return out;
}

/** Fica em trial.json (a raiz atendeai.json pode ainda não existir quando o teste começa). */
export const writeTrialStart = (f: FolderLike, date: string) => writeJson(f, PATHS.trial, { date });
export async function readTrialStart(f: FolderLike): Promise<string | null> {
  const t = await readJson<{ date?: unknown }>(f, PATHS.trial);
  return typeof t?.date === 'string' ? t.date : null;
}

export const emptyGroup = (): GroupState => ({
  format: 1, rev: 0, updatedAt: nowIso(), sellers: [], leads: {}, tags: [],
  distribution: { mode: 'manual', members: [], weights: {}, cursor: 0, assigned: {} },
  managerServes: false, flowActiveId: null, acks: {}, pcs: {},
  funnel: DEFAULT_FUNNEL.map((x) => ({ ...x })), automations: { ...DEFAULT_AUTOMATIONS },
});

/** O PC do gerente ocupa uma das vagas do grupo desde o início. */
export function withManager(s: GroupState, pcId: string, sellerId: string | null = null): GroupState {
  return { ...s, pcs: { ...s.pcs, [pcId]: { sellerId, approved: true, role: 'gerente', joinedAt: s.pcs[pcId]?.joinedAt ?? nowIso() } } };
}

/** Prepara a pasta (gerente). Recusa se outro PC é gerente ativo (presença de gerente nos últimos 2 min). */
export async function initFolder(
  f: FolderLike, company: string, pcId: string, companyNumber: string | null = null,
): Promise<'novo' | 'existente'> {
  const now = Date.now();
  for (const [id, p] of Object.entries(await readPresences(f))) {
    if (id !== pcId && p.role === 'gerente' && now - Date.parse(p.at) <= GERENTE_RECENTE_MS) {
      throw new Error('Esta pasta já tem um gerente ativo em outro computador.');
    }
  }
  if (await f.readText(PATHS.root) !== null) {
    if (await f.readText(PATHS.estado) === null) await writeGroup(f, withManager(emptyGroup(), pcId));
    if (companyNumber && await readCompanyNumber(f) === null) await writeCompanyNumber(f, companyNumber);
    return 'existente';
  }
  // Estado primeiro: se cair no meio, atendeai.json ausente faz o próximo initFolder refazer tudo.
  await writeGroup(f, withManager(emptyGroup(), pcId));
  await writeJson(f, PATHS.root, { format: FORMAT, company, companyNumber, groupId: newId(), createdAt: nowIso() });
  return 'novo';
}

export async function readCompany(f: FolderLike): Promise<string | null> {
  const r = await readJson<{ company?: unknown }>(f, PATHS.root);
  return typeof r?.company === 'string' ? r.company : null;
}

/** Número do WhatsApp da empresa (só dígitos), ou null se ainda não foi definido. */
export async function readCompanyNumber(f: FolderLike): Promise<string | null> {
  const r = await readJson<{ companyNumber?: unknown }>(f, PATHS.root);
  return typeof r?.companyNumber === 'string' && r.companyNumber ? r.companyNumber : null;
}

/** Só o gerente chama. Sem atendeai.json (pasta ainda não preparada) não grava e devolve false. */
export async function writeCompanyNumber(f: FolderLike, number: string): Promise<boolean> {
  const r = await readJson<Record<string, unknown>>(f, PATHS.root);
  if (!r) return false;
  await writeJson(f, PATHS.root, { ...r, companyNumber: number });
  return true;
}
