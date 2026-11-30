// Distribuição de leads entre vendedores. Funções puras: quem chama grava o resultado.
import type { DistributionConfig } from '../shared/types';
import type { GroupState } from '../sync/protocol';

/** Membros da fila que podem receber leads agora (presença online e não ausente; sem presença = PC desligado). `presences` é indexado por sellerId. O gerente só entra se `managerServes`. */
export function eligibleMembers(
  s: GroupState, presences: Record<string, { online: boolean; absent: boolean }>, managerId: string,
): string[] {
  const bySeller = new Map(s.sellers.map((x) => [x.id, x]));
  return s.distribution.members.filter((id) => {
    if (id === managerId && !s.managerServes) return false;
    if (bySeller.get(id)?.absent) return false;
    const p = Object.hasOwn(presences, id) ? presences[id] : undefined;
    return !!p && p.online && !p.absent;
  });
}

const EPS = 1e-9;

export function chooseOwner(
  cfg: DistributionConfig, eligible: string[], previousOwner: string | null,
): { ownerId: string | null; cfg: DistributionConfig } {
  if (previousOwner && eligible.includes(previousOwner)) return { ownerId: previousOwner, cfg };
  const { members } = cfg;
  if (cfg.mode === 'roleta') {
    for (let i = 0; i < members.length; i++) {
      const idx = (cfg.cursor + i) % members.length;
      if (eligible.includes(members[idx])) {
        return { ownerId: members[idx], cfg: { ...cfg, cursor: (idx + 1) % members.length } };
      }
    }
    return { ownerId: null, cfg };
  }
  if (cfg.mode === 'porcentagem') {
    const elig = members.filter((m) => eligible.includes(m));
    if (!elig.length) return { ownerId: null, cfg };
    const sumW = elig.reduce((a, m) => a + (cfg.weights[m] ?? 0), 0);
    const total = elig.reduce((a, m) => a + (cfg.assigned[m] ?? 0), 0);
    let best = elig[0];
    let bestScore = -Infinity;
    for (const m of elig) {
      const w = cfg.weights[m] ?? 0;
      const score = total === 0 ? w : (sumW > 0 ? w / sumW : 0) - (cfg.assigned[m] ?? 0) / total;
      if (score > bestScore + EPS) { best = m; bestScore = score; }
    }
    return { ownerId: best, cfg: { ...cfg, assigned: { ...cfg.assigned, [best]: (cfg.assigned[best] ?? 0) + 1 } } };
  }
  return { ownerId: null, cfg };
}
