import { Handle, Position, type NodeProps } from '@xyflow/react';
import { BLOCK_LABELS, handlesOf, type FlowNode } from '../io';

function summary(n: FlowNode['data']['block']): string {
  switch (n.type) {
    case 'mensagem': case 'pergunta': case 'menu': return n.text;
    case 'ia': return n.prompt;
    case 'acao': return n.value;
    case 'condicao': return `${n.variable} ${n.op} ${n.value}`.trim();
    case 'transferencia': return n.reason;
    case 'conclusao': return n.text ?? '';
  }
}

const HANDLE_LABEL: Record<string, string> = { yes: 'sim', no: 'não' };

/** Um único componente desenha todos os tipos de bloco; o que muda são os handles de saída. */
export function BlockNode({ data, selected }: NodeProps<FlowNode>) {
  const b = data.block;
  const outs = handlesOf(b);
  const hasErr = !!data.errors?.length;
  return (
    <div
      data-testid={`node-${b.id}`}
      className={`w-56 rounded-md border bg-white text-xs shadow-sm ${hasErr ? 'border-red-500 ring-2 ring-red-300' : selected ? 'border-primary ring-2 ring-primary/40' : 'border-gray-300'}`}
    >
      <Handle type="target" position={Position.Top} />
      <div className="border-b border-gray-200 px-2 py-1 font-semibold">{BLOCK_LABELS[b.type]}</div>
      <div className="truncate px-2 py-1 text-gray-600">{summary(b) || '(vazio)'}</div>
      {hasErr && <div className="px-2 pb-1 text-red-700">{data.errors![0]}</div>}
      {outs.length > 0 && (
        <div className="flex justify-around px-1 pb-3 pt-1">
          {outs.map((h, i) => (
            <span key={h} className="relative text-[10px] text-gray-500">
              {b.type === 'menu' ? (b.options[i].label || b.options[i].key) : (HANDLE_LABEL[h] ?? '')}
              <Handle id={h} type="source" position={Position.Bottom} style={{ left: '50%', bottom: -14 }} />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
