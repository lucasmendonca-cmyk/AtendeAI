// Vagas do grupo (gerente + 3 PCs) e conferência do número de WhatsApp da empresa. Funções puras, exceto requestJoin/readJoins.
import { newId, nowIso } from '../shared/ids';
import type { Perms, Seller } from '../shared/types';
import { deleteSeller } from './authority';
import type { FolderLike } from './folder';
import { PATHS, type GroupState } from './protocol';

export const MAX_PCS = 4;

/** Oito cores suaves para os vendedores (o painel usa a primeira que ninguém está usando). */
export const SELLER_COLORS = ['#7FB5E6', '#8FD1A8', '#F2C078', '#E8A0B4', '#B7A1E3', '#8ED1D1', '#E6B38F', '#B5C77E'] as const;

/** `rejoin`: pedido feito por um PC removido (clique em "Pedir para entrar de novo"). */
export interface JoinRequest { pcId: string; name: string; machineKey: string; waNumber: string; at: string; rejoin?: boolean }

export type AccessReason = 'aguardando_aprovacao' | 'grupo_cheio' | 'numero_diferente' | 'sem_whatsapp' | 'removido' | 'gerente_ativo';
export type Access = { ok: true } | { ok: false; reason: AccessReason; message: string };

export const last4 = (n: string) => n.replace(/\D/g, '').slice(-4);

export const DEFAULT_PERMS: Perms = {
  transferir: false, moverFunil: false, pegarFila: true, verOutros: false, etiquetas: false,
  importarCsv: false, dashProprio: true, dashGeral: false, distribuir: false,
};

const approvedCount = (s: GroupState) => Object.values(s.pcs).filter((p) => p.approved).length;
const bump = (s: GroupState, now: string) => { s.rev += 1; s.updatedAt = now; };

/** Grava o pedido de entrada deste PC (só o próprio arquivo). */
export async function requestJoin(f: FolderLike, p: { pcId: string; name: string; machineKey: string; waNumber: string; rejoin?: boolean }): Promise<void> {
  const body: JoinRequest = { ...p, at: nowIso() };
  await f.writeText(PATHS.entrada(p.pcId), JSON.stringify(body));
}

/** Pedidos de entrada válidos na pasta. `valid` filtra os nomes de pasta aceitos como pcId. */
export async function readJoins(f: FolderLike, valid: (pcId: string) => boolean): Promise<JoinRequest[]> {
  const out: JoinRequest[] = [];
  for (const pcId of await f.list('pcs')) {
    if (!valid(pcId)) continue;
    const t = await f.readText(PATHS.entrada(pcId));
    if (t === null) continue;
    try {
      const j = JSON.parse(t) as Partial<JoinRequest>;
      if (j && typeof j.at === 'string' && typeof j.name === 'string' && typeof j.waNumber === 'string') {
        // O pcId vem do nome da pasta, nunca do conteúdo do arquivo.
        out.push({ pcId, name: j.name, machineKey: typeof j.machineKey === 'string' ? j.machineKey : '', waNumber: j.waNumber, at: j.at, ...(j.rejoin === true ? { rejoin: true } : {}) });
      }
    } catch { /* arquivo ilegível: ignora */ }
  }
  return out;
}

/** Aprova (ou recusa) um PC. Aprovar sem vaga lança. Não cria o vendedor: `sellerId` já deve existir. */
export function decideJoin(state: GroupState, pcId: string, approve: boolean, sellerId: string | null, now: string = nowIso()): GroupState {
  const s = structuredClone(state);
  if (!approve) { delete s.pcs[pcId]; bump(s, now); return s; }
  if (!s.pcs[pcId]?.approved && approvedCount(s) >= MAX_PCS) throw new Error(`Grupo completo (${MAX_PCS} de ${MAX_PCS})`);
  s.pcs[pcId] = { sellerId, approved: true, role: s.pcs[pcId]?.role ?? 'vendedor', joinedAt: s.pcs[pcId]?.joinedAt ?? now };
  bump(s, now);
  return s;
}

/** Gerente, a cada tique: admite os pedidos por ordem de `at` enquanto houver vaga; os que sobram ficam pendentes. */
export function admitJoins(state: GroupState, joins: JoinRequest[], now: string = nowIso()): GroupState {
  const queue = joins
    .filter((j) => !state.pcs[j.pcId] && (!state.removed?.[j.pcId] || (j.rejoin === true && j.at > state.removed[j.pcId])))
    .sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : a.pcId < b.pcId ? -1 : 1));
  if (!queue.length || approvedCount(state) >= MAX_PCS) return state;
  let s = state;
  for (const j of queue) {
    if (approvedCount(s) >= MAX_PCS) break;
    const used = new Set(s.sellers.map((x) => x.color));
    const color = SELLER_COLORS.find((c) => !used.has(c)) ?? SELLER_COLORS[s.sellers.length % SELLER_COLORS.length];
    const seller: Seller = {
      id: newId(), name: j.name.trim().slice(0, 60) || 'Vendedor', color, pcId: j.pcId, absent: false, perms: { ...DEFAULT_PERMS },
    };
    s = decideJoin({ ...s, sellers: [...s.sellers, seller] }, j.pcId, true, seller.id, now);
    if (s.removed?.[j.pcId]) { const { [j.pcId]: _t, ...rest } = s.removed; s.removed = rest; }
  }
  return s;
}

/** Libera a vaga. Se o PC tinha vendedor, ele é excluído e os leads abertos vão para `destinoLeads`. */
export function removePc(state: GroupState, pcId: string, destinoLeads: string | null, now: string = nowIso()): GroupState {
  const pc = state.pcs[pcId];
  if (!pc) return state;
  if (pc.role === 'gerente') throw new Error('O PC do gerente não pode ser removido.');
  let s = pc.sellerId ? deleteSeller(state, pc.sellerId, destinoLeads, now) : structuredClone(state);
  delete s.pcs[pcId];
  s.removed = { ...s.removed, [pcId]: now };
  bump(s, now);
  return s;
}

/** Ordem: número primeiro, depois aprovação, depois vaga. `state` null = sem pasta (um só PC): nada a conferir. */
export function checkAccess(i: { state: GroupState | null; pcId: string; waNumber: string | null; companyNumber: string | null }): Access {
  const { state, pcId, waNumber, companyNumber } = i;
  if (companyNumber) {
    if (!waNumber) return { ok: false, reason: 'sem_whatsapp', message: 'Entre no WhatsApp Web com o número da empresa para usar o AtendeAI.' };
    if (waNumber.replace(/\D/g, '') !== companyNumber.replace(/\D/g, '')) {
      return {
        ok: false, reason: 'numero_diferente',
        message: `Este WhatsApp (…${last4(waNumber)}) não é o número da empresa (…${last4(companyNumber)}). Entre com o número da empresa para usar o AtendeAI.`,
      };
    }
  }
  if (!state || state.pcs[pcId]?.approved) return { ok: true };
  if (state.removed?.[pcId]) return { ok: false, reason: 'removido', message: 'Este computador foi removido do grupo pelo gerente.' };
  if (approvedCount(state) >= MAX_PCS) return { ok: false, reason: 'grupo_cheio', message: `Grupo completo (${MAX_PCS} de ${MAX_PCS}). Peça ao gerente para liberar uma vaga.` };
  return { ok: false, reason: 'aguardando_aprovacao', message: 'Conectando ao grupo… aguarde alguns segundos.' };
}
