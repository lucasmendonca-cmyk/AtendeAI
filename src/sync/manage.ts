// Edições do gerente sobre o estado do grupo (vendedores, permissões, distribuição, PCs, funil). Funções puras + gravação na pasta.
// Usado pela página do app, que não tem client de sincronização próprio: lê o estado.json, aplica a mudança e grava com rev + 1.
import {
  addStage, automationsOf, funnelOf, hasStage, isClosedStage, moveStage, stageRules, updateStage, type FunnelAutomations,
} from '../crm/funnel';
import { newId, nowIso, shortId } from '../shared/ids';
import type { DistributionConfig, FunnelStage, Perms, Seller } from '../shared/types';
import { deleteSeller, deleteStage } from './authority';
import type { FolderLike } from './folder';
import { DEFAULT_PERMS, SELLER_COLORS, removePc } from './membership';
import { readGroup, withManager, writeGroup, type GroupState } from './protocol';

export const ALL_PERMS: Perms = {
  transferir: true, moverFunil: true, pegarFila: true, verOutros: true, etiquetas: true,
  importarCsv: true, dashProprio: true, dashGeral: true, distribuir: true,
};

/** Rótulos das 9 permissões, na ordem em que aparecem. */
export const PERM_LABELS: Record<keyof Perms, string> = {
  transferir: 'Transferir contatos para outros vendedores',
  moverFunil: 'Mudar a etapa do funil',
  pegarFila: 'Pegar contatos da fila',
  verOutros: 'Ver contatos de outros vendedores',
  etiquetas: 'Criar e editar etiquetas',
  importarCsv: 'Importar contatos por planilha (CSV)',
  dashProprio: 'Ver o próprio painel de resultados',
  dashGeral: 'Ver o painel de resultados geral',
  distribuir: 'Distribuir contatos entre vendedores',
};

/**
 * Edição do gerente sobre o estado do grupo, serializável: a página do app a envia ao painel do gerente (único escritor
 * do estado.json); sem painel aberto, a própria página aplica na pasta (nenhum outro escritor existe então).
 */
export type GroupOp =
  | { t: 'ensureManagerSeller'; pcId: string; name: string }
  | { t: 'addSeller'; name: string }
  | { t: 'updateSeller'; id: string; patch: Partial<Pick<Seller, 'name' | 'color' | 'absent' | 'perms'>> }
  | { t: 'linkPc'; sellerId: string; pcId: string | null }
  | { t: 'deleteSeller'; sellerId: string; destino: string | null }
  | { t: 'removePc'; pcId: string; destino: string | null }
  | { t: 'setDistribution'; mode: DistributionConfig['mode']; members: string[]; weights: Record<string, number>; managerServes: boolean }
  | { t: 'setFollowupCap'; perHour: number }
  | { t: 'addStage'; name: string; color: string; mark: FunnelStage['mark'] }
  | { t: 'updateStage'; id: string; patch: Partial<Pick<FunnelStage, 'name' | 'color' | 'mark'>> }
  | { t: 'moveStage'; id: string; dir: -1 | 1 }
  /** `targetId`: para onde vão os leads da etapa; null só para etapa sem leads. */
  | { t: 'deleteStage'; id: string; targetId: string | null }
  | { t: 'setAutomations'; automations: FunnelAutomations }
  | { t: 'replaceGroup'; state: GroupState }
  | { t: 'batch'; ops: GroupOp[] };

/** Pura. Pode lançar (ex.: remover o PC do gerente) com mensagem em português. */
export function applyGroupOp(state: GroupState, op: GroupOp): GroupState {
  switch (op.t) {
    case 'ensureManagerSeller': return ensureManagerSeller(state, op.pcId, op.name);
    case 'addSeller': return addSeller(state, op.name);
    case 'updateSeller': return updateSeller(state, op.id, op.patch);
    case 'linkPc': return linkPc(state, op.sellerId, op.pcId);
    case 'deleteSeller': return deleteSellerAndPc(state, op.sellerId, op.destino);
    case 'removePc': return removePc(state, op.pcId, op.destino);
    case 'setDistribution': return setDistribution(state, op);
    case 'setFollowupCap': return setFollowupCap(state, op.perHour);
    case 'addStage': return withFunnel(state, addStage(funnelOf(state), { id: freshStageId(state), name: op.name, color: op.color, mark: op.mark }));
    case 'updateStage': return withFunnel(state, updateStage(funnelOf(state), op.id, op.patch));
    case 'moveStage': return withFunnel(state, moveStage(funnelOf(state), op.id, op.dir));
    case 'deleteStage': return deleteStage(state, op.id, op.targetId);
    case 'setAutomations': return setAutomations(state, op.automations);
    case 'replaceGroup': return { ...structuredClone(op.state), rev: state.rev + 1 };
    case 'batch': return op.ops.reduce(applyGroupOp, state);
    default: throw new Error('Alteração desconhecida.');
  }
}

export class GroupMissingError extends Error {
  constructor() { super('A pasta ainda não foi preparada pelo gerente.'); this.name = 'GroupMissingError'; }
}

/**
 * Lê o estado da pasta, aplica `mutator` e grava com rev + 1.
 * Se o painel do gerente (outro documento, mesmo PC) gravar entre a leitura e a escrita, o painel adota o estado mais novo
 * no tique seguinte (baseRev) e preserva os leads sujos do banco local; a janela é de milissegundos.
 */
export async function updateGroupInFolder(f: FolderLike, mutator: (s: GroupState) => GroupState, now: string = nowIso()): Promise<GroupState> {
  const cur = await readGroup(f);
  if (!cur) throw new GroupMissingError();
  const next = mutator(structuredClone(cur));
  const written: GroupState = { ...next, rev: cur.rev + 1, updatedAt: now };
  await writeGroup(f, written);
  return written;
}

/** Vendedor ligado ao PC do gerente (a vaga com role 'gerente'). */
export function managerSeller(s: GroupState): Seller | undefined {
  const pc = Object.values(s.pcs).find((p) => p.role === 'gerente');
  return pc?.sellerId ? s.sellers.find((x) => x.id === pc.sellerId) : undefined;
}

export const nextColor = (s: GroupState): string => {
  const used = new Set(s.sellers.map((x) => x.color));
  return SELLER_COLORS.find((c) => !used.has(c)) ?? SELLER_COLORS[s.sellers.length % SELLER_COLORS.length];
};

/** O gerente também é um vendedor (pode atender e entrar na distribuição). Cria o cadastro dele na primeira vez. */
export function ensureManagerSeller(state: GroupState, pcId: string, name: string): GroupState {
  const pc = state.pcs[pcId];
  const existing = state.sellers.find((x) => x.pcId === pcId);
  if (existing && pc?.sellerId === existing.id) return state;
  const s = structuredClone(state);
  const seller = existing ?? {
    id: newId(), name: name.trim() || 'Gerente', color: nextColor(s), pcId, absent: false, perms: { ...ALL_PERMS },
  } satisfies Seller;
  if (!existing) s.sellers.push(seller);
  return withManager(s, pcId, seller.id);
}

export function addSeller(state: GroupState, name: string): GroupState {
  const s = structuredClone(state);
  s.sellers.push({ id: newId(), name: name.trim().slice(0, 60) || 'Vendedor', color: nextColor(s), pcId: null, absent: false, perms: { ...DEFAULT_PERMS } });
  return s;
}

export function updateSeller(state: GroupState, id: string, patch: Partial<Pick<Seller, 'name' | 'color' | 'absent' | 'perms'>>): GroupState {
  const s = structuredClone(state);
  const x = s.sellers.find((y) => y.id === id);
  if (!x) return state;
  if (patch.name !== undefined) x.name = patch.name.trim().slice(0, 60) || x.name;
  if (patch.color !== undefined) x.color = patch.color;
  if (patch.absent !== undefined) x.absent = patch.absent;
  if (patch.perms !== undefined && !isManager(s, id)) x.perms = { ...patch.perms };
  return s;
}

const isManager = (s: GroupState, sellerId: string) => Object.values(s.pcs).some((p) => p.role === 'gerente' && p.sellerId === sellerId);

/** Liga o vendedor a um PC aprovado (ou desliga com null). Cada PC e cada vendedor ficam com um só par. */
export function linkPc(state: GroupState, sellerId: string, pcId: string | null): GroupState {
  const s = structuredClone(state);
  const seller = s.sellers.find((x) => x.id === sellerId);
  if (!seller || isManager(s, sellerId)) return state;
  if (pcId !== null && (!s.pcs[pcId]?.approved || s.pcs[pcId].role === 'gerente')) return state;
  if (seller.pcId && s.pcs[seller.pcId]) s.pcs[seller.pcId].sellerId = null;
  if (pcId !== null) {
    const other = s.sellers.find((x) => x.pcId === pcId && x.id !== sellerId);
    if (other) other.pcId = null;
    s.pcs[pcId].sellerId = sellerId;
  }
  seller.pcId = pcId;
  return s;
}

/** Exclui o vendedor: com PC libera a vaga (removePc); sem PC só apaga. Leads abertos vão para `destino` (null = fila sem dono). */
export function deleteSellerAndPc(state: GroupState, sellerId: string, destino: string | null): GroupState {
  if (isManager(state, sellerId)) throw new Error('O gerente não pode ser excluído.');
  const seller = state.sellers.find((x) => x.id === sellerId);
  return seller?.pcId && state.pcs[seller.pcId] ? removePc(state, seller.pcId, destino) : deleteSeller(state, sellerId, destino);
}

/** Salva modo, membros, pesos e "gerente também atende". Mantém o contador da roleta dentro dos membros. */
export function setDistribution(
  state: GroupState, d: { mode: DistributionConfig['mode']; members: string[]; weights: Record<string, number>; managerServes: boolean },
): GroupState {
  const s = structuredClone(state);
  const members = d.members.filter((m) => s.sellers.some((x) => x.id === m));
  s.distribution = {
    ...s.distribution, mode: d.mode, members,
    weights: Object.fromEntries(members.map((m) => [m, d.weights[m] ?? 0])),
    cursor: members.length ? s.distribution.cursor % members.length : 0,
  };
  s.managerServes = d.managerServes;
  return s;
}

/** Leads abertos (não encerrados: nem ganho, nem sem retorno) de um vendedor. */
export function openLeadCount(s: GroupState, sellerId: string): number {
  const rules = stageRules(s);
  return Object.values(s.leads).filter((l) => l.ownerId === sellerId && !isClosedStage(rules, l.stage)).length;
}

const withFunnel = (state: GroupState, funnel: FunnelStage[]): GroupState => ({ ...structuredClone(state), funnel });

/** Id curto novo (não usado por nenhuma etapa). */
function freshStageId(s: GroupState): string {
  const used = new Set(funnelOf(s).map((x) => x.id));
  let id = shortId();
  while (used.has(id)) id = shortId();
  return id;
}

/** Etapas das automações do follow-up. Cada uma precisa existir no funil ("sem resposta" pode ficar desligada com null). */
export function setAutomations(state: GroupState, a: FunnelAutomations): GroupState {
  const funnel = funnelOf(state);
  const ok = (id: unknown) => typeof id === 'string' && hasStage(funnel, id);
  if ((a.lostStageId !== null && !ok(a.lostStageId)) || !ok(a.exhaustedStageId) || !ok(a.replyStageId)) {
    throw new Error('Escolha etapas que existam no funil.');
  }
  const next: FunnelAutomations = { lostStageId: a.lostStageId, exhaustedStageId: a.exhaustedStageId, replyStageId: a.replyStageId };
  const cur = automationsOf(state);
  if (state.automations && JSON.stringify(cur) === JSON.stringify(next)) return state;
  return { ...structuredClone(state), automations: next };
}

export const FOLLOWUP_CAP_DEFAULT = 10;
export const FOLLOWUP_CAP_MAX = 30;

/** Teto de follow-ups por hora para todos os PCs (1 a 30). */
export function setFollowupCap(state: GroupState, perHour: number): GroupState {
  const n = Math.round(Number(perHour));
  const v = Number.isFinite(n) ? Math.min(FOLLOWUP_CAP_MAX, Math.max(1, n)) : FOLLOWUP_CAP_DEFAULT;
  return state.followupMaxPerHour === v ? state : { ...structuredClone(state), followupMaxPerHour: v };
}
