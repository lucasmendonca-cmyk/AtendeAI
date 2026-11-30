import { DEFAULT_FUNNEL } from '../crm/funnel';

export interface Flow {
  version: 1;
  id: string;
  name: string;
  startId: string;
  blocks: Block[];
  fallback: { repeat: number; then: 'transferir' | 'concluir'; message: string };
}

export type Block = { id: string; position: { x: number; y: number } } & (
  | { type: 'mensagem'; text: string; next: string }
  | { type: 'menu'; text: string; options: Array<{ key: string; label: string; keywords: string[]; next: string }> }
  | { type: 'pergunta'; text: string; variable: string; next: string }
  | { type: 'condicao'; variable: string; op: 'igual' | 'contem' | 'vazio'; value: string; yes: string; no: string }
  | { type: 'acao'; action: 'etiqueta' | 'etapa' | 'campo'; value: string; field?: string; next: string }
  | { type: 'ia'; prompt: string; next: string }
  | { type: 'transferencia'; reason: string; text?: string }
  | { type: 'conclusao'; text?: string }
);

export interface FlowError {
  code: 'sem_inicio' | 'destino_inexistente' | 'orfao' | 'sem_final' | 'caminho_sem_final' | 'menu_profundo' | 'ciclo_sem_saida' | 'formato'
    | 'etapa_inexistente';
  blockId?: string;
  message: string;
}

export type FlowResult = { ok: true; flow: Flow } | { ok: false; errors: FlowError[] };

export const MAX_MENU_DEPTH = 3;

/** Etapas do funil padrão (sem funil do grupo, valem estas). */
const DEFAULT_STAGE_IDS: readonly string[] = DEFAULT_FUNNEL.map((s) => s.id);

export const EXAMPLE_FLOW: Flow = {
  version: 1,
  id: 'f',
  name: 'Exemplo',
  startId: 'b1',
  fallback: { repeat: 2, then: 'transferir', message: 'Não entendi.' },
  blocks: [
    { id: 'b1', position: { x: 0, y: 0 }, type: 'mensagem', text: 'Olá, {nome}!', next: 'b2' },
    {
      id: 'b2', position: { x: 0, y: 0 }, type: 'menu', text: '1 Preços 2 Atendente',
      options: [
        { key: '1', label: 'Preços', keywords: ['preço', 'valor'], next: 'b3' },
        { key: '2', label: 'Atendente', keywords: ['atendente', 'humano'], next: 'b4' },
      ],
    },
    { id: 'b3', position: { x: 0, y: 0 }, type: 'conclusao', text: 'Tabela: ...' },
    { id: 'b4', position: { x: 0, y: 0 }, type: 'transferencia', reason: 'Pediu atendente' },
  ],
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const fmt = (message: string, blockId?: string): FlowError => ({ code: 'formato', message, ...(blockId ? { blockId } : {}) });

/** Valida a forma do JSON. Devolve a lista de problemas (vazia se estiver tudo certo). */
function checkShape(f: unknown): FlowError[] {
  if (!isObj(f)) return [fmt('O fluxo precisa ser um objeto JSON.')];
  const errs: FlowError[] = [];
  if (f.version !== 1) errs.push(fmt('O campo "version" precisa ser 1.'));
  if (!isStr(f.id) || !f.id) errs.push(fmt('O fluxo precisa de um "id".'));
  if (!isStr(f.name) || !f.name) errs.push(fmt('O fluxo precisa de um "name" (nome).'));
  if (!isStr(f.startId)) errs.push(fmt('O fluxo precisa de um "startId" (bloco inicial).'));
  const fb = f.fallback;
  if (!isObj(fb) || !isNum(fb.repeat) || fb.repeat < 0 || !Number.isInteger(fb.repeat)
    || (fb.then !== 'transferir' && fb.then !== 'concluir') || !isStr(fb.message)) {
    errs.push(fmt('O "fallback" precisa ter "repeat" (número inteiro), "then" ("transferir" ou "concluir") e "message" (texto).'));
  }
  if (!Array.isArray(f.blocks)) {
    errs.push(fmt('O fluxo precisa de uma lista de blocos ("blocks").'));
    return errs;
  }
  const seen = new Set<string>();
  f.blocks.forEach((b, i) => {
    if (!isObj(b)) { errs.push(fmt(`O bloco número ${i + 1} não é válido.`)); return; }
    if (!isStr(b.id) || !b.id) { errs.push(fmt(`O bloco número ${i + 1} não tem "id".`)); return; }
    const id = b.id;
    if (seen.has(id)) errs.push(fmt(`Há mais de um bloco com o id "${id}".`, id));
    seen.add(id);
    const need = (cond: boolean, what: string) => { if (!cond) errs.push(fmt(`O bloco "${id}" precisa de ${what}.`, id)); };
    need(isObj(b.position) && isNum(b.position.x) && isNum(b.position.y), '"position" com x e y numéricos');
    switch (b.type) {
      case 'mensagem': need(isStr(b.text), '"text"'); need(isStr(b.next), '"next"'); break;
      case 'pergunta': need(isStr(b.text), '"text"'); need(isStr(b.variable) && !!b.variable, '"variable"'); need(isStr(b.next), '"next"'); break;
      case 'ia': need(isStr(b.prompt), '"prompt"'); need(isStr(b.next), '"next"'); break;
      case 'transferencia': need(isStr(b.reason), '"reason"'); need(b.text === undefined || isStr(b.text), '"text" como texto'); break;
      case 'conclusao': need(b.text === undefined || isStr(b.text), '"text" como texto'); break;
      case 'condicao':
        need(isStr(b.variable), '"variable"');
        need(b.op === 'igual' || b.op === 'contem' || b.op === 'vazio', '"op" ("igual", "contem" ou "vazio")');
        need(isStr(b.value), '"value"'); need(isStr(b.yes), '"yes"'); need(isStr(b.no), '"no"');
        break;
      case 'acao':
        need(b.action === 'etiqueta' || b.action === 'etapa' || b.action === 'campo', '"action" ("etiqueta", "etapa" ou "campo")');
        need(isStr(b.value), '"value"'); need(isStr(b.next), '"next"');
        if (b.action === 'campo') need(isStr(b.field) && !!b.field, '"field" (nome do campo)');
        break;
      case 'menu': {
        need(isStr(b.text), '"text"');
        if (!Array.isArray(b.options) || b.options.length === 0) { errs.push(fmt(`O menu "${id}" precisa de pelo menos uma opção.`, id)); break; }
        b.options.forEach((o, j) => {
          const ok = isObj(o) && isStr(o.key) && isStr(o.label) && isStr(o.next)
            && Array.isArray(o.keywords) && o.keywords.every(isStr);
          if (!ok) errs.push(fmt(`A opção ${j + 1} do menu "${id}" precisa de "key", "label", "keywords" (lista de textos) e "next".`, id));
        });
        break;
      }
      default: errs.push(fmt(`O bloco "${id}" tem um tipo desconhecido.`, id));
    }
  });
  return errs;
}

/** Destinos de um bloco (já validado). */
function targets(b: Block): string[] {
  switch (b.type) {
    case 'menu': return b.options.map((o) => o.next);
    case 'condicao': return [b.yes, b.no];
    case 'transferencia': case 'conclusao': return [];
    default: return [b.next];
  }
}

const isFinal = (b: Block) => b.type === 'transferencia' || b.type === 'conclusao';

/**
 * Nível de menu de um bloco = menor número de menus pelos quais o cliente passa desde o início
 * até o bloco (inclusive). Busca 0-1 (peso 1 ao entrar em menu). Devolve o primeiro menu com nível
 * acima do limite, ou null.
 */
function findDeepMenu(startId: string, byId: Map<string, Block>): string | null {
  const weight = (id: string) => (byId.get(id)!.type === 'menu' ? 1 : 0);
  const level = new Map<string, number>([[startId, weight(startId)]]);
  const done = new Set<string>();
  // 0-1 BFS: pesos 0 vão para a frente, pesos 1 para o fim (deque simulado com dois vetores)
  let cur: string[] = [startId];
  let next: string[] = [];
  let lv = level.get(startId)!;
  while (cur.length) {
    while (cur.length) {
      const id = cur.pop()!;
      if (done.has(id) || level.get(id) !== lv) continue;
      done.add(id);
      for (const t of targets(byId.get(id)!)) {
        if (!byId.has(t) || done.has(t)) continue;
        const nl = lv + weight(t);
        if (nl < (level.get(t) ?? Infinity)) {
          level.set(t, nl);
          (nl === lv ? cur : next).push(t);
        }
      }
    }
    cur = next; next = []; lv++;
  }
  for (const [id, l] of level) {
    if (l > MAX_MENU_DEPTH && byId.get(id)!.type === 'menu') return id;
  }
  return null;
}

export const MAX_BLOCKS = 300;

/**
 * Valida o fluxo. `stageIds`: etapas do funil atual (padrão: o funil padrão); a ação "mudar a etapa" para uma etapa que
 * não está nele deixa o fluxo inválido (o bot não ativa nem roda fluxo inválido).
 */
export function validateFlow(input: unknown, stageIds: readonly string[] = DEFAULT_STAGE_IDS): FlowResult {
  let shape: FlowError[];
  try { shape = checkShape(input); } catch { shape = [fmt('Não foi possível ler o fluxo.')]; }
  if (shape.length) return { ok: false, errors: shape };

  const flow = input as Flow;
  if (flow.blocks.length > MAX_BLOCKS) return { ok: false, errors: [fmt(`Fluxo grande demais (máximo ${MAX_BLOCKS} blocos).`)] };
  const byId = new Map(flow.blocks.map((b) => [b.id, b]));
  const errors: FlowError[] = [];

  // etapas existem no funil
  for (const b of flow.blocks) {
    if (b.type === 'acao' && b.action === 'etapa' && !stageIds.includes(b.value)) {
      errors.push({
        code: 'etapa_inexistente', blockId: b.id,
        message: b.value ? `O bloco "${b.id}" muda para uma etapa que não existe no funil. Escolha outra etapa.` : `O bloco "${b.id}" precisa de uma etapa.`,
      });
    }
  }

  // destinos existem
  for (const b of flow.blocks) {
    for (const t of targets(b)) {
      if (!byId.has(t)) errors.push({ code: 'destino_inexistente', blockId: b.id, message: `O bloco "${b.id}" leva a "${t}", que não existe.` });
    }
  }

  if (!byId.has(flow.startId)) {
    errors.push({ code: 'sem_inicio', message: `O bloco inicial "${flow.startId}" não existe.` });
    return { ok: false, errors };
  }

  // BFS de alcançáveis
  const reach = new Set<string>([flow.startId]);
  const queue = [flow.startId];
  while (queue.length) {
    const b = byId.get(queue.shift()!)!;
    for (const t of targets(b)) if (byId.has(t) && !reach.has(t)) { reach.add(t); queue.push(t); }
  }
  for (const b of flow.blocks) {
    if (!reach.has(b.id)) errors.push({ code: 'orfao', blockId: b.id, message: `O bloco "${b.id}" não está ligado a nada.` });
  }

  // final existe
  if (!flow.blocks.some(isFinal)) {
    errors.push({ code: 'sem_final', message: 'O fluxo precisa de pelo menos um bloco de transferência ou de conclusão.' });
  } else {
    // quem chega a um final: busca reversa a partir dos finais
    const rev = new Map<string, string[]>();
    for (const b of flow.blocks) for (const t of targets(b)) if (byId.has(t)) (rev.get(t) ?? rev.set(t, []).get(t)!).push(b.id);
    const good = new Set(flow.blocks.filter(isFinal).map((b) => b.id));
    const st = [...good];
    while (st.length) for (const p of rev.get(st.pop()!) ?? []) if (!good.has(p)) { good.add(p); st.push(p); }
    for (const b of flow.blocks) {
      if (reach.has(b.id) && !good.has(b.id)) {
        errors.push({ code: 'caminho_sem_final', blockId: b.id, message: `O bloco "${b.id}" não leva a uma conclusão nem a uma transferência.` });
      }
    }
  }

  // profundidade de menus: nível mínimo de menus até cada bloco (veja findDeepMenu).
  const tooDeep = findDeepMenu(flow.startId, byId);
  if (tooDeep) {
    errors.push({
      code: 'menu_profundo', blockId: tooDeep,
      message: `Há menus dentro de menus demais (o máximo é ${MAX_MENU_DEPTH} níveis), a partir do menu "${tooDeep}".`,
    });
  }

  return errors.length ? { ok: false, errors } : { ok: true, flow };
}
