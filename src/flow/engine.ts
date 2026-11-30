import type { Stage } from '../shared/types';
import type { Block, Flow } from './schema';

export interface Session {
  leadId: string;
  flowId: string;
  /** Bloco aguardando resposta (menu/pergunta) ou resposta da IA (ia). */
  at: string | null;
  vars: Record<string, string>;
  misses: number;
  done: boolean;
}

export type Effect =
  | { kind: 'send'; text: string; blockId: string }
  | { kind: 'tag'; value: string }
  | { kind: 'stage'; value: Stage }
  | { kind: 'field'; field: string; value: string }
  | { kind: 'transfer'; reason: string; blockId: string }
  | { kind: 'conclude'; blockId: string }
  | { kind: 'ai'; prompt: string; blockId: string };

export interface StepResult { session: Session; effects: Effect[] }

export const MAX_STEPS = 50;

/** Minúsculo, sem acento, sem espaços nas pontas. */
export function normalize(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Troca {variavel} pelo valor; variável inexistente vira vazio. */
function interpolate(text: string, vars: Record<string, string>): string {
  return text.replace(/\{([^{}]+)\}/g, (_m, name: string) => (Object.prototype.hasOwnProperty.call(vars, name) ? vars[name] : ''));
}

/**
 * Casamento do menu: a entrada (trim) é igual à `key`, ou o texto normalizado CONTÉM
 * (substring, não palavra inteira) alguma palavra-chave ou o rótulo da opção, também normalizados.
 */
function matchOption(b: Extract<Block, { type: 'menu' }>, input: string) {
  const raw = input.trim();
  const byKey = b.options.find((o) => o.key === raw);
  if (byKey) return byKey;
  const text = normalize(input);
  return b.options.find((o) => [...o.keywords, o.label].some((k) => {
    const n = normalize(k);
    return n !== '' && text.includes(n);
  }));
}

function evalCondition(b: Extract<Block, { type: 'condicao' }>, vars: Record<string, string>): boolean {
  const v = vars[b.variable] ?? '';
  if (b.op === 'vazio') return v.trim() === '';
  if (b.op === 'igual') return normalize(v) === normalize(b.value);
  return normalize(v).includes(normalize(b.value));
}

/** Executa a partir de `from` até parar. Não altera `s` (copia). */
function run(flow: Flow, s: Session, from: string, effects: Effect[]): Session {
  const session: Session = { ...s, vars: { ...s.vars }, at: null };
  const byId = new Map(flow.blocks.map((b) => [b.id, b]));
  const finish = (e: Effect) => { effects.push(e); session.done = true; session.at = null; return session; };
  let id = from;
  for (let n = 0; n < MAX_STEPS; n++) {
    const b = byId.get(id);
    if (!b) return finish({ kind: 'transfer', reason: 'Fluxo inválido', blockId: id });
    const v = session.vars;
    switch (b.type) {
      case 'mensagem': effects.push({ kind: 'send', text: interpolate(b.text, v), blockId: b.id }); id = b.next; break;
      case 'menu': case 'pergunta':
        effects.push({ kind: 'send', text: interpolate(b.text, v), blockId: b.id });
        session.at = b.id;
        return session;
      case 'condicao': id = evalCondition(b, v) ? b.yes : b.no; break;
      case 'acao':
        if (b.action === 'etiqueta') effects.push({ kind: 'tag', value: interpolate(b.value, v) });
        else if (b.action === 'etapa') effects.push({ kind: 'stage', value: b.value as Stage });
        else effects.push({ kind: 'field', field: b.field ?? '', value: interpolate(b.value, v) });
        id = b.next;
        break;
      case 'ia':
        effects.push({ kind: 'ai', prompt: interpolate(b.prompt, v), blockId: b.id });
        session.at = b.id;
        return session;
      case 'transferencia':
        if (b.text) effects.push({ kind: 'send', text: interpolate(b.text, v), blockId: b.id });
        return finish({ kind: 'transfer', reason: b.reason, blockId: b.id });
      case 'conclusao':
        if (b.text) effects.push({ kind: 'send', text: interpolate(b.text, v), blockId: b.id });
        return finish({ kind: 'conclude', blockId: b.id });
    }
  }
  return finish({ kind: 'transfer', reason: 'Fluxo em loop', blockId: id });
}

export function startSession(flow: Flow, leadId: string, vars: Record<string, string>): StepResult {
  const effects: Effect[] = [];
  const base: Session = { leadId, flowId: flow.id, at: null, vars: { ...vars }, misses: 0, done: false };
  return { session: run(flow, base, flow.startId, effects), effects };
}

export function step(flow: Flow, s: Session, input: string): StepResult {
  if (s.done || !s.at) return { session: s, effects: [] };
  const b = flow.blocks.find((x) => x.id === s.at);
  const effects: Effect[] = [];
  if (!b) return { session: { ...s, at: null, done: true }, effects: [{ kind: 'transfer', reason: 'Fluxo inválido', blockId: s.at }] };

  if (b.type === 'pergunta') {
    const next: Session = { ...s, vars: { ...s.vars, [b.variable]: input.trim() }, misses: 0 };
    return { session: run(flow, next, b.next, effects), effects };
  }
  if (b.type === 'menu') {
    const opt = matchOption(b, input);
    if (opt) return { session: run(flow, { ...s, misses: 0 }, opt.next, effects), effects };
    const misses = s.misses + 1;
    const cur: Session = { ...s, vars: { ...s.vars }, misses };
    if (misses > flow.fallback.repeat) {
      cur.done = true; cur.at = null;
      effects.push(flow.fallback.then === 'concluir'
        ? { kind: 'conclude', blockId: b.id }
        : { kind: 'transfer', reason: 'Não entendeu (fallback)', blockId: b.id });
      return { session: cur, effects };
    }
    effects.push({ kind: 'send', text: interpolate(flow.fallback.message, s.vars), blockId: b.id });
    effects.push({ kind: 'send', text: interpolate(b.text, s.vars), blockId: b.id });
    return { session: cur, effects };
  }
  return { session: s, effects: [] }; // 'ia': aguardando o runner
}

/** O runner devolve o texto da IA: vira `send` e o fluxo segue em `next`. */
export function resumeAfterAi(flow: Flow, s: Session, blockId: string, aiText: string): StepResult {
  const b = flow.blocks.find((x) => x.id === blockId);
  if (s.done || s.at !== blockId || !b || b.type !== 'ia') return { session: s, effects: [] };
  const effects: Effect[] = [{ kind: 'send', text: aiText, blockId }];
  return { session: run(flow, s, b.next, effects), effects };
}
