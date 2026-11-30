import { useCallback, useMemo, useRef, type DragEvent } from 'react';
import {
  Background, Controls, EdgeChangeset, NodeChangeset, ReactFlow, ReactFlowProvider, useReactFlow,
  type Connection, type EdgeChange, type NodeChange,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { Block, Flow } from '../../flow/schema';
import { BLOCK_LABELS, BLOCK_TYPES, fromReactFlow, newBlock, nextBlockId, toReactFlow, type FlowNode } from './io';
import { BlockNode } from './nodes/BlockNode';

const NODE_TYPES = Object.fromEntries(BLOCK_TYPES.map((t) => [t, BlockNode]));
const MIME = 'application/x-atendeai-block';

export interface CanvasProps {
  flow: Flow;
  onChange: (f: Flow) => void;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  errorsByBlock: Record<string, string[]>;
}

function Inner({ flow, onChange, selectedId, onSelect, errorsByBlock }: CanvasProps) {
  const rf = useReactFlow();
  const latest = useRef(flow);
  latest.current = flow;

  const { nodes, edges } = useMemo(() => {
    const r = toReactFlow(flow);
    return {
      edges: r.edges,
      nodes: r.nodes.map((n) => ({ ...n, selected: n.id === selectedId, data: { ...n.data, errors: errorsByBlock[n.id] } })),
    };
  }, [flow, selectedId, errorsByBlock]);

  /** Reconstrói o fluxo a partir do estado do React Flow. Usa a referência mais nova para que duas mudanças no mesmo evento não se sobrescrevam. */
  const emit = useCallback((ns: ReturnType<typeof toReactFlow>['nodes'], es: ReturnType<typeof toReactFlow>['edges']) => {
    const cur = latest.current;
    const ids = new Set(ns.map((n) => n.id));
    const keep = es.filter((e) => ids.has(e.source) && ids.has(e.target));
    const startId = ids.has(cur.startId) ? cur.startId : (ns[0]?.id ?? '');
    const next = fromReactFlow(ns, keep, { id: cur.id, name: cur.name, fallback: cur.fallback, startId });
    latest.current = next;
    onChange(next);
  }, [onChange]);

  const currentRf = () => toReactFlow(latest.current);

  const onNodesChange = useCallback((set: { toArray(): NodeChange[] }) => {
    const changes = set.toArray();
    const cur = currentRf();
    const sel = changes.find((c) => c.type === 'select' && c.selected);
    if (sel && sel.type === 'select') onSelect(sel.id);
    const real = changes.filter((c) => c.type !== 'select' && c.type !== 'dimensions');
    if (!real.length) return;
    if (real.some((c) => c.type === 'remove' && c.id === selectedId)) onSelect(null);
    emit(new NodeChangeset<FlowNode>(real as NodeChange<FlowNode>[]).applyTo(cur.nodes), cur.edges);
  }, [emit, onSelect, selectedId]);

  const onEdgesChange = useCallback((set: { toArray(): EdgeChange[] }) => {
    const real = set.toArray().filter((c) => c.type === 'remove');
    if (!real.length) return;
    const cur = currentRf();
    emit(cur.nodes, new EdgeChangeset(real).applyTo(cur.edges));
  }, [emit]);

  const onConnect = useCallback((c: Connection) => {
    if (!c.source || !c.target) return;
    const cur = currentRf();
    const es = cur.edges.filter((e) => !(e.source === c.source && e.sourceHandle === c.sourceHandle));
    es.push({ id: `${c.source}:${c.sourceHandle ?? 'next'}`, source: c.source, sourceHandle: c.sourceHandle ?? 'next', target: c.target });
    emit(cur.nodes, es);
  }, [emit]);

  const add = (type: Block['type'], position: { x: number; y: number }) => {
    const cur = latest.current;
    const b = newBlock(type, nextBlockId(cur, type), position);
    const next: Flow = { ...cur, startId: cur.blocks.length ? cur.startId : b.id, blocks: [...cur.blocks, b] };
    latest.current = next;
    onChange(next);
    onSelect(b.id);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData(MIME) as Block['type'];
    if (BLOCK_TYPES.includes(type)) add(type, rf.screenToFlowPosition({ x: e.clientX, y: e.clientY }));
  };

  return (
    <div className="flex h-full">
      <div className="w-44 shrink-0 space-y-1 overflow-auto border-r border-gray-200 bg-white p-2" aria-label="Blocos">
        <p className="text-xs font-medium text-gray-500">Arraste para o quadro (ou clique)</p>
        {BLOCK_TYPES.map((t) => (
          <button
            key={t} type="button" draggable
            onDragStart={(e) => { e.dataTransfer.setData(MIME, t); e.dataTransfer.effectAllowed = 'move'; }}
            onClick={() => add(t, { x: 40 + latest.current.blocks.length * 20, y: 40 + latest.current.blocks.length * 20 })}
            className="w-full rounded-md border border-gray-300 bg-white px-2 py-1.5 text-left text-sm hover:bg-gray-50"
          >
            {BLOCK_LABELS[t]}
          </button>
        ))}
      </div>
      <div className="h-full flex-1" onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }} onDrop={onDrop}>
        <ReactFlow
          nodes={nodes} edges={edges} nodeTypes={NODE_TYPES}
          onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect}
          onPaneClick={() => onSelect(null)} fitView deleteKeyCode={['Delete', 'Backspace']}
        >
          <Background />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
}

export function Canvas(props: CanvasProps) {
  return <ReactFlowProvider><Inner {...props} /></ReactFlowProvider>;
}
