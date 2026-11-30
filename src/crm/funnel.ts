// Funil livre: etapas que o gerente cria, renomeia, recolore, reordena e exclui. Regras puras (sem banco, sem pasta).
// O funil e as automações ficam no estado do grupo (gerente/estado.json); sem funil gravado vale o padrão.
import type { FunnelStage, Lead, LeadEvent, StageMark } from '../shared/types';

/** Funil inicial. Ids iguais aos das etapas fixas antigas (leads e fluxos antigos continuam valendo). */
export const DEFAULT_FUNNEL: readonly FunnelStage[] = Object.freeze([
  { id: 'novo', name: 'Novo', color: '#5B8DEF', mark: 'aberto' },
  { id: 'atendimento', name: 'Em atendimento', color: '#7FD1B9', mark: 'aberto' },
  { id: 'aguardando', name: 'Aguardando', color: '#E5C07B', mark: 'aberto' },
  { id: 'perdido', name: 'Perdido', color: '#E06C75', mark: 'perdido' },
  { id: 'sem_retorno', name: 'Sem retorno', color: '#9CA3AF', mark: 'perdido' },
  { id: 'concluido', name: 'Concluído', color: '#98C379', mark: 'ganho' },
].map((s) => Object.freeze(s as FunnelStage)));

/** Automações do follow-up (configuradas pelo gerente). `lostStageId` null = desligada. */
export interface FunnelAutomations {
  /** "Sem resposta há X dias → mover para [etapa]". */
  lostStageId: string | null;
  /** "Esgotou as tentativas → mover para [etapa]". */
  exhaustedStageId: string;
  /** "Cliente respondeu → voltar para [etapa]". */
  replyStageId: string;
}

/** Funil e automações como vêm do estado do grupo (podem faltar em pastas antigas: valem os padrões). */
export interface GroupFunnel { funnel?: FunnelStage[]; automations?: FunnelAutomations }

export const DEFAULT_AUTOMATIONS: Readonly<FunnelAutomations> = Object.freeze({
  lostStageId: 'perdido', exhaustedStageId: 'sem_retorno', replyStageId: 'atendimento',
});

export const MARK_LABELS: Record<StageMark, string> = { aberto: 'Em aberto', ganho: 'Ganho', perdido: 'Perdido' };
export const MARKS = Object.keys(MARK_LABELS) as StageMark[];
export const STAGE_NAME_MAX = 40;
/** Nome mostrado quando o lead (ou uma configuração) aponta para uma etapa que não existe mais. */
export const MISSING_STAGE = 'Etapa excluída';

const HEX = /^#[0-9a-fA-F]{6}$/;
const isStr = (v: unknown): v is string => typeof v === 'string' && v.length > 0;
const isMark = (v: unknown): v is StageMark => v === 'aberto' || v === 'ganho' || v === 'perdido';
export const isColor = (v: unknown): v is string => typeof v === 'string' && HEX.test(v);

function isStage(v: unknown): v is FunnelStage {
  const s = v as Partial<FunnelStage> | null;
  return !!s && typeof s === 'object' && isStr(s.id) && typeof s.name === 'string' && isColor(s.color) && isMark(s.mark);
}

/** Funil válido (lista não vazia de etapas válidas, ids únicos); senão null. */
export function parseFunnel(v: unknown): FunnelStage[] | null {
  if (!Array.isArray(v) || !v.length || !v.every(isStage)) return null;
  if (new Set(v.map((s) => s.id)).size !== v.length) return null;
  return v.map((s) => ({ id: s.id, name: s.name, color: s.color, mark: s.mark }));
}

/** Funil do grupo; pasta antiga (ou valor inválido) usa o padrão. Sempre uma cópia. */
export function funnelOf(g: { funnel?: unknown } | null | undefined): FunnelStage[] {
  return parseFunnel(g?.funnel) ?? DEFAULT_FUNNEL.map((s) => ({ ...s }));
}

export function automationsOf(g: { automations?: unknown } | null | undefined): FunnelAutomations {
  const a = (g?.automations ?? {}) as Partial<FunnelAutomations>;
  return {
    lostStageId: a.lostStageId === null ? null : isStr(a.lostStageId) ? a.lostStageId : DEFAULT_AUTOMATIONS.lostStageId,
    exhaustedStageId: isStr(a.exhaustedStageId) ? a.exhaustedStageId : DEFAULT_AUTOMATIONS.exhaustedStageId,
    replyStageId: isStr(a.replyStageId) ? a.replyStageId : DEFAULT_AUTOMATIONS.replyStageId,
  };
}

/** Lead novo entra na primeira etapa (o funil nunca fica vazio). */
export const entryStage = (funnel: readonly FunnelStage[]): string => funnel[0]?.id ?? DEFAULT_FUNNEL[0].id;
export const findStage = (funnel: readonly FunnelStage[], id: string | null | undefined) => funnel.find((s) => s.id === id);
export const hasStage = (funnel: readonly FunnelStage[], id: string | null | undefined) => !!findStage(funnel, id);
export const stageName = (funnel: readonly FunnelStage[], id: string | null | undefined) => findStage(funnel, id)?.name ?? MISSING_STAGE;
export const stageMark = (funnel: readonly FunnelStage[], id: string): StageMark | null => findStage(funnel, id)?.mark ?? null;

/**
 * O que as automações usam, já conferido contra o funil: etapa que não existe mais vira null (automação desligada).
 * `followupStages`: etapas-alvo das campanhas de follow-up ligadas neste PC.
 */
export interface StageRules {
  funnel: FunnelStage[];
  lost: string | null;
  exhausted: string | null;
  reply: string | null;
  followupStages: string[];
}

export function stageRules(g: { funnel?: unknown; automations?: unknown } | null | undefined, followupStages: string[] = []): StageRules {
  const funnel = funnelOf(g);
  const a = automationsOf(g);
  const ok = (id: string | null) => (id !== null && hasStage(funnel, id) ? id : null);
  return {
    funnel, lost: ok(a.lostStageId), exhausted: ok(a.exhaustedStageId), reply: ok(a.replyStageId),
    followupStages: [...new Set(followupStages)].filter((id) => hasStage(funnel, id)),
  };
}

/** Avisos para o gerente: automação ligada a uma etapa que foi excluída (fica desligada). */
export function automationWarnings(g: { funnel?: unknown; automations?: unknown } | null | undefined): string[] {
  const funnel = funnelOf(g);
  const a = automationsOf(g);
  const out: string[] = [];
  if (a.lostStageId !== null && !hasStage(funnel, a.lostStageId)) out.push('A etapa de “sem resposta do cliente” foi excluída: essa automação está desligada.');
  if (!hasStage(funnel, a.exhaustedStageId)) out.push('A etapa de “esgotou as tentativas” foi excluída: essa automação está desligada.');
  if (!hasStage(funnel, a.replyStageId)) out.push('A etapa de “cliente respondeu” foi excluída: essa automação está desligada.');
  return out;
}

/** Última vez que o lead entrou na etapa (início do ciclo atual nela), ou null se não há registro. */
export function stageSince(l: Pick<Lead, 'history'>, stageId: string): string | null {
  let at: string | null = null;
  for (const e of l.history) if (e.type === 'etapa' && e.to === stageId && (!at || e.at > at)) at = e.at;
  return at;
}

type StageFields = Pick<Lead, 'stage' | 'history' | 'followupAttempts' | 'followupLastAt'>;

/** Muda a etapa com registro no histórico. Entrar numa etapa começa um ciclo novo de follow-up (contagem zerada). */
export function enterStage<T extends StageFields>(l: T, to: string, at: string, reason?: string): T {
  if (l.stage === to) return l;
  const e: LeadEvent = { at, type: 'etapa', from: l.stage, to, ...(reason ? { reason } : {}) };
  return { ...l, stage: to, followupAttempts: 0, followupLastAt: null, history: [...l.history, e] };
}

/** Lead "encerrado": etapa marcada como ganho ou a etapa de "esgotou as tentativas". Mantém o dono quando o vendedor sai. */
export const isClosedStage = (r: Pick<StageRules, 'funnel' | 'exhausted'>, id: string) => stageMark(r.funnel, id) === 'ganho' || id === r.exhausted;

/** Taxa de conversão = ganho ÷ (ganho + perdido), pela marca da etapa atual; null sem nenhum dos dois. */
export function conversion(leads: ReadonlyArray<Pick<Lead, 'stage'>>, funnel: readonly FunnelStage[]): number | null {
  let won = 0;
  let lost = 0;
  for (const l of leads) {
    const m = stageMark(funnel, l.stage);
    if (m === 'ganho') won++;
    else if (m === 'perdido') lost++;
  }
  return won + lost ? won / (won + lost) : null;
}

// ---------- Edição do funil (gerente) ----------

const cleanName = (name: string) => name.trim().slice(0, STAGE_NAME_MAX);

export function addStage(funnel: readonly FunnelStage[], s: FunnelStage): FunnelStage[] {
  if (hasStage(funnel, s.id)) throw new Error('Já existe uma etapa com este código.');
  return [...funnel.map((x) => ({ ...x })), {
    id: s.id, name: cleanName(s.name) || 'Nova etapa', color: isColor(s.color) ? s.color : '#9CA3AF', mark: isMark(s.mark) ? s.mark : 'aberto',
  }];
}

export function updateStage(funnel: readonly FunnelStage[], id: string, patch: Partial<Pick<FunnelStage, 'name' | 'color' | 'mark'>>): FunnelStage[] {
  return funnel.map((s) => {
    if (s.id !== id) return { ...s };
    const name = patch.name !== undefined ? cleanName(patch.name) : '';
    return {
      ...s,
      ...(name ? { name } : {}),
      ...(isColor(patch.color) ? { color: patch.color } : {}),
      ...(isMark(patch.mark) ? { mark: patch.mark } : {}),
    };
  });
}

/** Sobe (-1) ou desce (+1) a etapa uma posição. */
export function moveStage(funnel: readonly FunnelStage[], id: string, dir: -1 | 1): FunnelStage[] {
  const out = funnel.map((s) => ({ ...s }));
  const i = out.findIndex((s) => s.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= out.length) return out;
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}
