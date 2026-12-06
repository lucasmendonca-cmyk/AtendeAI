// Edições do gerente sobre o estado do grupo (vendedores, permissões, distribuição, PCs, funil). Funções puras.
// A página do app monta a edição (com ids e opId) e a envia ao painel do gerente, o único que grava o estado.json.
import {
  addStage, automationsOf, funnelOf, hasStage, isClosedStage, moveStage, stageRules, updateStage, type FunnelAutomations,
} from '../crm/funnel';
import { newId, nowIso, shortId } from '../shared/ids';
import type { DistributionConfig, FunnelStage, Perms, Seller } from '../shared/types';
import { deleteSeller, deleteStage } from './authority';
import { DEFAULT_PERMS, SELLER_COLORS, removePc } from './membership';
import { withManager, type GroupState } from './protocol';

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
 * do estado.json). Sem painel aberto a edição não é salva (a página pede para abrir o WhatsApp Web).
 * `opId`: identificador da edição; a mesma edição aplicada de novo não faz nada (ver `applyGroupOp`).
 * `id` de addSeller/addStage: gerado na página, para que reaplicar nunca crie dois.
 */
export type GroupOp = GroupOpBody & { opId?: string };
type GroupOpBody =
  | { t: 'ensureManagerSeller'; pcId: string; name: string }
  | { t: 'addSeller'; name: string; id?: string }
  | { t: 'updateSeller'; id: string; patch: Partial<Pick<Seller, 'name' | 'color' | 'absent' | 'perms'>> }
  | { t: 'linkPc'; sellerId: string; pcId: string | null }
  | { t: 'deleteSeller'; sellerId: string; destino: string | null }
  | { t: 'removePc'; pcId: string; destino: string | null }
  | { t: 'setDistribution'; mode: DistributionConfig['mode']; members: string[]; weights: Record<string, number> }
  | { t: 'setFollowupCap'; perHour: number }
  | { t: 'addStage'; name: string; color: string; mark: FunnelStage['mark']; id?: string }
  | { t: 'updateStage'; id: string; patch: Partial<Pick<FunnelStage, 'name' | 'color' | 'mark'>> }
  | { t: 'moveStage'; id: string; dir: -1 | 1 }
  /** `targetId`: para onde vão os leads da etapa; null só para etapa sem leads. */
  | { t: 'deleteStage'; id: string; targetId: string | null }
  | { t: 'setAutomations'; automations: FunnelAutomations }
  | { t: 'replaceGroup'; state: GroupState }
  | { t: 'batch'; ops: GroupOp[] };

/** Quantos opIds recentes o estado guarda (edições repetidas chegam em segundos, não depois de dezenas de outras). */
export const OP_IDS_MAX = 50;

/** Completa a edição na página: ids das entidades novas e o opId. Edição já carimbada fica como está. */
export function stampOp(op: GroupOp): GroupOp {
  const ids = (o: GroupOp): GroupOp => {
    if (o.t === 'addSeller' && !o.id) return { ...o, id: newId() };
    if (o.t === 'addStage' && !o.id) return { ...o, id: shortId() };
    if (o.t === 'batch') return { ...o, ops: o.ops.map(ids) };
    return o;
  };
  return { ...ids(op), opId: op.opId ?? newId() };
}

/** A edição `opId` já está no estado. */
export const hasOp = (s: GroupState, opId: string | undefined) => !!opId && (s.opIds ?? []).includes(opId);

/**
 * Pura. Pode lançar (ex.: remover o PC do gerente) com mensagem em português.
 * Com `opId`: edição já aplicada devolve o estado como está; senão aplica e guarda o opId (só os últimos OP_IDS_MAX).
 */
export function applyGroupOp(state: GroupState, op: GroupOp): GroupState {
  if (hasOp(state, op.opId)) return state;
  const next = applyBody(state, op);
  return op.opId ? { ...next, opIds: [...(next.opIds ?? []), op.opId].slice(-OP_IDS_MAX) } : next;
}

function applyBody(state: GroupState, op: GroupOp): GroupState {
  switch (op.t) {
    case 'ensureManagerSeller': return ensureManagerSeller(state, op.pcId, op.name);
    case 'addSeller': return addSeller(state, op.name, op.id);
    case 'updateSeller': return updateSeller(state, op.id, op.patch);
    case 'linkPc': return linkPc(state, op.sellerId, op.pcId);
    case 'deleteSeller': return deleteSellerAndPc(state, op.sellerId, op.destino);
    case 'removePc': return removePc(state, op.pcId, op.destino);
    case 'setDistribution': return setDistribution(state, op);
    case 'setFollowupCap': return setFollowupCap(state, op.perHour);
    case 'addStage':
      if (op.id && hasStage(funnelOf(state), op.id)) return state;
      return withFunnel(state, addStage(funnelOf(state), { id: op.id ?? freshStageId(state), name: op.name, color: op.color, mark: op.mark }));
    case 'updateStage': return withFunnel(state, updateStage(funnelOf(state), op.id, op.patch));
    case 'moveStage': return withFunnel(state, moveStage(funnelOf(state), op.id, op.dir));
    case 'deleteStage': return deleteStage(state, op.id, op.targetId);
    case 'setAutomations': return setAutomations(state, op.automations);
    case 'replaceGroup': return restoreGroup(state, op.state);
    case 'batch': return op.ops.reduce(applyGroupOp, state);
    default: throw new Error('Alteração desconhecida.');
  }
}

export class GroupMissingError extends Error {
  constructor() { super('A pasta ainda não foi preparada pelo gerente.'); this.name = 'GroupMissingError'; }
}

/**
 * Restauração de backup: configuração e leads vêm do backup; as vagas (`pcs`), os PCs removidos, as respostas aos
 * pedidos (`acks`) e os opIds continuam os atuais (voltar com eles reaplicaria pedidos já respondidos e traria PCs antigos).
 * Vendedores ligados a PCs atuais que o backup não conhece são mantidos; o vendedor do gerente no backup passa a ser
 * o do gerente atual quando o atual não está no backup (restaurar em PC novo).
 */
export function restoreGroup(current: GroupState, snapshot: GroupState): GroupState {
  const s = structuredClone(snapshot);
  s.pcs = structuredClone(current.pcs);
  s.acks = structuredClone(current.acks);
  if (current.removed) s.removed = { ...current.removed }; else delete s.removed;
  if (current.opIds) s.opIds = [...current.opIds]; else delete s.opIds;
  s.rev = current.rev + 1;
  const known = (id: string | null) => !!id && s.sellers.some((x) => x.id === id);
  const snapMgr = managerSeller(snapshot)?.id ?? null;
  const linked = (id: string) => Object.values(s.pcs).some((p) => p.sellerId === id);
  for (const pc of Object.values(s.pcs)) {
    if (known(pc.sellerId)) continue;
    const cur = pc.sellerId ? current.sellers.find((x) => x.id === pc.sellerId) : undefined;
    if (pc.role === 'gerente' && snapMgr && known(snapMgr) && !linked(snapMgr)) pc.sellerId = snapMgr;
    else if (cur) s.sellers.push(structuredClone(cur));
    else pc.sellerId = null;
  }
  // Cada vendedor aponta para o PC que o tem na vaga (ou para nenhum).
  for (const x of s.sellers) x.pcId = Object.entries(s.pcs).find(([, p]) => p.sellerId === x.id)?.[0] ?? null;
  return s;
}

/**
 * PC novo do gerente (reinstalação, troca de PC) assume a vaga do gerente antigo: as vagas antigas saem e o vendedor do
 * gerente (o do PC antigo; senão o deste PC) passa a ser deste PC. Vendedores que estavam nos PCs antigos ficam sem PC.
 */
export function takeOverGerente(state: GroupState, oldPcIds: string[], pcId: string, now: string = nowIso()): GroupState {
  const s = structuredClone(state);
  const valid = (id: string | null | undefined): id is string => !!id && s.sellers.some((x) => x.id === id);
  const sellerId = oldPcIds.map((id) => s.pcs[id]?.sellerId).find(valid) ?? (valid(s.pcs[pcId]?.sellerId) ? s.pcs[pcId].sellerId : null);
  for (const id of oldPcIds) delete s.pcs[id];
  s.pcs[pcId] = { sellerId, approved: true, role: 'gerente', joinedAt: s.pcs[pcId]?.joinedAt ?? now };
  for (const x of s.sellers) {
    if (x.id === sellerId) x.pcId = pcId;
    else if (x.pcId === pcId || (x.pcId && oldPcIds.includes(x.pcId))) x.pcId = null;
  }
  return s;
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

export function addSeller(state: GroupState, name: string, id: string = newId()): GroupState {
  if (state.sellers.some((x) => x.id === id)) return state;
  const s = structuredClone(state);
  s.sellers.push({ id, name: name.trim().slice(0, 60) || 'Vendedor', color: nextColor(s), pcId: null, absent: false, perms: { ...DEFAULT_PERMS } });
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

/** Salva modo, membros (o gerente recebe contatos se for membro) e pesos. Mantém o contador da roleta dentro dos membros. */
export function setDistribution(
  state: GroupState, d: { mode: DistributionConfig['mode']; members: string[]; weights: Record<string, number> },
): GroupState {
  const s = structuredClone(state);
  const members = d.members.filter((m) => s.sellers.some((x) => x.id === m));
  s.distribution = {
    ...s.distribution, mode: d.mode, members,
    weights: Object.fromEntries(members.map((m) => [m, d.weights[m] ?? 0])),
    cursor: members.length ? s.distribution.cursor % members.length : 0,
  };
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
