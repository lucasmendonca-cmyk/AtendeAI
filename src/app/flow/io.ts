import type { Edge, Node } from '@xyflow/react';
import { validateFlow, type Block, type Flow, type FlowResult } from '../../flow/schema';

export type FlowNodeData = { block: Block; errors?: string[] };
export type FlowNode = Node<FlowNodeData>;
export type FlowMeta = Pick<Flow, 'id' | 'name' | 'fallback' | 'startId'>;

/** Handles de saída de um bloco: "next", "opt-<n>" (menu) ou "yes"/"no" (condição). */
export function handlesOf(b: Block): string[] {
  switch (b.type) {
    case 'menu': return b.options.map((_, i) => `opt-${i}`);
    case 'condicao': return ['yes', 'no'];
    case 'transferencia': case 'conclusao': return [];
    default: return ['next'];
  }
}

function targetOf(b: Block, handle: string): string {
  switch (b.type) {
    case 'menu': return b.options[Number(handle.slice(4))]?.next ?? '';
    case 'condicao': return handle === 'yes' ? b.yes : b.no;
    case 'transferencia': case 'conclusao': return '';
    default: return b.next;
  }
}

function withTarget(b: Block, handle: string, target: string): Block {
  switch (b.type) {
    case 'menu': return { ...b, options: b.options.map((o, i) => (`opt-${i}` === handle ? { ...o, next: target } : o)) };
    case 'condicao': return handle === 'yes' ? { ...b, yes: target } : { ...b, no: target };
    case 'transferencia': case 'conclusao': return b;
    default: return { ...b, next: target };
  }
}

export function toReactFlow(f: Flow): { nodes: FlowNode[]; edges: Edge[] } {
  const nodes: FlowNode[] = f.blocks.map((b) => ({ id: b.id, type: b.type, position: { ...b.position }, data: { block: b } }));
  const edges: Edge[] = [];
  for (const b of f.blocks) {
    for (const h of handlesOf(b)) {
      const t = targetOf(b, h);
      if (t) edges.push({ id: `${b.id}:${h}`, source: b.id, sourceHandle: h, target: t });
    }
  }
  return { nodes, edges };
}

export function fromReactFlow(nodes: Node[], edges: Edge[], meta: FlowMeta): Flow {
  const blocks = nodes.map((n) => {
    const base = (n.data as FlowNodeData).block;
    let b: Block = { ...base, position: { x: n.position.x, y: n.position.y } } as Block;
    for (const h of handlesOf(b)) {
      const e = edges.find((x) => x.source === n.id && x.sourceHandle === h);
      b = withTarget(b, h, e?.target ?? '');
    }
    return b;
  });
  return { version: 1, id: meta.id, name: meta.name, startId: meta.startId, blocks, fallback: meta.fallback };
}

export function exportFileName(f: Flow): string {
  const slug = f.name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return `atendeai-fluxo-${slug || 'fluxo'}.json`;
}

export function exportFlow(f: Flow): Blob {
  return new Blob([JSON.stringify(f, null, 2)], { type: 'application/json' });
}

export function importFlow(text: string): FlowResult {
  let data: unknown;
  try { data = JSON.parse(text); } catch {
    return { ok: false, errors: [{ code: 'formato', message: 'O arquivo não é um JSON válido.' }] };
  }
  return validateFlow(data);
}

export const BLOCK_LABELS: Record<Block['type'], string> = {
  mensagem: 'Mensagem', menu: 'Menu', pergunta: 'Pergunta', condicao: 'Condição',
  acao: 'Ação', ia: 'IA', transferencia: 'Transferir para atendente', conclusao: 'Concluir',
};
export const BLOCK_TYPES = Object.keys(BLOCK_LABELS) as Block['type'][];

/** Cria um bloco novo com valores iniciais e sem conexões. */
export function newBlock(type: Block['type'], id: string, position: { x: number; y: number }): Block {
  switch (type) {
    case 'mensagem': return { id, position, type, text: '', next: '' };
    case 'menu': return { id, position, type, text: '', options: [{ key: '1', label: '', keywords: [], next: '' }] };
    case 'pergunta': return { id, position, type, text: '', variable: 'resposta', next: '' };
    case 'condicao': return { id, position, type, variable: 'resposta', op: 'igual', value: '', yes: '', no: '' };
    case 'acao': return { id, position, type, action: 'etiqueta', value: '', next: '' };
    case 'ia': return { id, position, type, prompt: '', next: '' };
    case 'transferencia': return { id, position, type, reason: '' };
    case 'conclusao': return { id, position, type };
  }
}

export function nextBlockId(f: Flow, type: Block['type']): string {
  const ids = new Set(f.blocks.map((b) => b.id));
  let n = f.blocks.length + 1;
  while (ids.has(`${type}-${n}`)) n++;
  return `${type}-${n}`;
}

/** Se todos os blocos estão na mesma posição (ex.: fluxo de exemplo), espalha em grade para ficarem visíveis. */
export function spreadIfStacked(f: Flow): Flow {
  if (f.blocks.length < 2) return f;
  const p0 = f.blocks[0].position;
  if (!f.blocks.every((b) => b.position.x === p0.x && b.position.y === p0.y)) return f;
  return { ...f, blocks: f.blocks.map((b, i) => ({ ...b, position: { x: (i % 3) * 300, y: Math.floor(i / 3) * 240 } })) };
}

/** Mensagem do validador em linguagem de leigo (saída sem conexão aparece como destino vazio). */
export function friendlyError(message: string): string {
  return message.replace(/^O bloco "([^"]*)" leva a "", que não existe\.$/, 'O bloco "$1" tem uma saída sem conexão.');
}
