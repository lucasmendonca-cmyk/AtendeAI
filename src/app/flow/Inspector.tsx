import type { ReactNode } from 'react';
import { Button } from '../../ui/components/Button';
import { DEFAULT_FUNNEL, hasStage } from '../../crm/funnel';
import type { Block } from '../../flow/schema';
import type { FunnelStage } from '../../shared/types';
import { BLOCK_LABELS } from './io';

const INPUT = 'w-full rounded-md border border-gray-300 bg-white p-1.5 text-sm';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block space-y-1"><span className="text-xs font-medium">{label}</span>{children}</label>;
}

/** `funnel`: etapas do funil atual (a ação "mudar a etapa" lista estas). */
export function Inspector({ block, isStart, onChange, onSetStart, onDelete, funnel = DEFAULT_FUNNEL }: {
  block: Block; isStart: boolean; onChange: (b: Block) => void; onSetStart: () => void; onDelete: () => void; funnel?: readonly FunnelStage[];
}) {
  const set = (patch: Record<string, unknown>) => onChange({ ...block, ...patch } as Block);
  return (
    <aside aria-label="Editar bloco" className="w-72 shrink-0 space-y-3 overflow-auto border-l border-gray-200 bg-white p-3">
      <h2 className="text-sm font-semibold">{BLOCK_LABELS[block.type]}</h2>
      {(block.type === 'mensagem' || block.type === 'menu' || block.type === 'pergunta') && (
        <Field label="Texto que o cliente vai receber (use {nome} para o nome)">
          <textarea className={INPUT} rows={4} value={block.text} onChange={(e) => set({ text: e.target.value })} />
        </Field>
      )}
      {block.type === 'menu' && (
        <div className="space-y-2">
          <p className="text-xs font-medium">Opções do menu</p>
          {block.options.map((o, i) => (
            <div key={i} className="space-y-1 rounded-md border border-gray-200 p-2">
              <div className="flex gap-1">
                <input aria-label={`Número da opção ${i + 1}`} className={`${INPUT} w-14`} value={o.key}
                  onChange={(e) => set({ options: block.options.map((x, j) => (j === i ? { ...x, key: e.target.value } : x)) })} />
                <input aria-label={`Nome da opção ${i + 1}`} className={INPUT} value={o.label} placeholder="Nome"
                  onChange={(e) => set({ options: block.options.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
              </div>
              <input aria-label={`Palavras da opção ${i + 1}`} className={INPUT} placeholder="Palavras que o cliente pode digitar, separadas por vírgula"
                value={o.keywords.join(', ')}
                onChange={(e) => set({ options: block.options.map((x, j) => (j === i ? { ...x, keywords: e.target.value.split(',').map((k) => k.trim()).filter(Boolean) } : x)) })} />
              {block.options.length > 1 && (
                <Button variant="danger" onClick={() => set({ options: block.options.filter((_, j) => j !== i) })}>Remover opção</Button>
              )}
            </div>
          ))}
          <Button variant="ghost" onClick={() => set({ options: [...block.options, { key: String(block.options.length + 1), label: '', keywords: [], next: '' }] })}>
            Adicionar opção
          </Button>
        </div>
      )}
      {block.type === 'pergunta' && (
        <Field label="Guardar a resposta em (nome sem espaços)">
          <input className={INPUT} value={block.variable} onChange={(e) => set({ variable: e.target.value })} />
        </Field>
      )}
      {block.type === 'condicao' && (
        <>
          <Field label="Resposta guardada a verificar">
            <input className={INPUT} value={block.variable} onChange={(e) => set({ variable: e.target.value })} />
          </Field>
          <Field label="Verificar se">
            <select className={INPUT} value={block.op} onChange={(e) => set({ op: e.target.value })}>
              <option value="igual">É igual a</option>
              <option value="contem">Contém</option>
              <option value="vazio">Está vazia</option>
            </select>
          </Field>
          {block.op !== 'vazio' && (
            <Field label="Valor"><input className={INPUT} value={block.value} onChange={(e) => set({ value: e.target.value })} /></Field>
          )}
        </>
      )}
      {block.type === 'acao' && (
        <>
          <Field label="O que fazer">
            <select className={INPUT} value={block.action} onChange={(e) => set({ action: e.target.value, value: '' })}>
              <option value="etiqueta">Colocar uma etiqueta</option>
              <option value="etapa">Mudar a etapa do cliente</option>
              <option value="campo">Preencher um campo</option>
            </select>
          </Field>
          {block.action === 'campo' && (
            <Field label="Nome do campo"><input className={INPUT} value={block.field ?? ''} onChange={(e) => set({ field: e.target.value })} /></Field>
          )}
          {block.action === 'etapa' ? (
            <>
              <Field label="Etapa">
                <select className={INPUT} value={block.value} onChange={(e) => set({ value: e.target.value })}>
                  <option value="">Escolha...</option>
                  {block.value && !hasStage(funnel, block.value) && <option value={block.value} disabled>Etapa excluída do funil</option>}
                  {funnel.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </Field>
              {block.value && !hasStage(funnel, block.value) && (
                <p role="alert" className="text-xs text-red-700">Esta etapa foi excluída do funil. Escolha outra.</p>
              )}
            </>
          ) : (
            <Field label={block.action === 'etiqueta' ? 'Etiqueta' : 'Valor'}>
              <input className={INPUT} value={block.value} onChange={(e) => set({ value: e.target.value })} />
            </Field>
          )}
        </>
      )}
      {block.type === 'ia' && (
        <Field label="Instrução para a IA (o que ela deve responder)">
          <textarea className={INPUT} rows={5} value={block.prompt} onChange={(e) => set({ prompt: e.target.value })} />
        </Field>
      )}
      {block.type === 'transferencia' && (
        <>
          <Field label="Motivo (aparece para o atendente)"><input className={INPUT} value={block.reason} onChange={(e) => set({ reason: e.target.value })} /></Field>
          <Field label="Mensagem ao cliente (opcional)"><textarea className={INPUT} rows={3} value={block.text ?? ''} onChange={(e) => set({ text: e.target.value })} /></Field>
        </>
      )}
      {block.type === 'conclusao' && (
        <Field label="Mensagem final (opcional)"><textarea className={INPUT} rows={3} value={block.text ?? ''} onChange={(e) => set({ text: e.target.value })} /></Field>
      )}
      <div className="flex flex-wrap gap-2 pt-1">
        <Button variant="ghost" onClick={onSetStart} disabled={isStart}>{isStart ? 'É o início do fluxo' : 'Começar por aqui'}</Button>
        <Button variant="danger" onClick={onDelete}>Excluir bloco</Button>
      </div>
    </aside>
  );
}
