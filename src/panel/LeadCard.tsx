import { useState } from 'react';
import { addTag, ensureLead, removeTag, setStage } from '../crm/repo';
import { DEFAULT_FUNNEL, MISSING_STAGE, entryStage, findStage, hasStage } from '../crm/funnel';
import type { LeadAccess } from '../crm/ownership';
import type { FunnelStage, Lead, Seller, Stage } from '../shared/types';
import { Badge } from '../ui/components/Badge';
import { Button } from '../ui/components/Button';
import { ColorDot } from '../ui/components/ColorDot';
import { Notes } from './Notes';

interface Props {
  chatId: string;
  /** Nome que o WhatsApp mostra; usado ao criar o contato. */
  name: string;
  /** Contato salvo, se já existir: só é criado na primeira ação (etiqueta, etapa ou nota). */
  lead: Lead | null;
  onChanged: () => void;
  /** 'editar' (padrão), 'pegar' (sem dono: só o botão Pegar), 'ler' (de outro vendedor), null (não pode ver). */
  access?: LeadAccess;
  /** Etapa e etiquetas; no vendedor passam pela sincronização. Padrão: só o banco local. */
  actions?: LeadActions;
  onTake?: () => void;
  /** Etapas do funil do grupo, em ordem (padrão: o funil padrão). */
  funnel?: readonly FunnelStage[];
  /** Quem atende (mostrado com a cor do vendedor); ausente = não mostra a linha. */
  owner?: Seller | null;
  /** Mostra as anotações dentro do cartão (padrão). O painel tem uma gaveta só para elas. */
  notes?: boolean;
}

export interface LeadActions {
  setStage(leadId: string, stage: Stage): Promise<void>;
  addTag(leadId: string, tag: string): Promise<void>;
  removeTag(leadId: string, tag: string): Promise<void>;
}
const LOCAL_ACTIONS: LeadActions = { setStage, addTag, removeTag };

export function LeadCard({ chatId, name, lead, onChanged, access = 'editar', actions = LOCAL_ACTIONS, onTake, funnel = DEFAULT_FUNNEL, owner, notes = true }: Props) {
  const [tag, setTag] = useState('');
  const ensure = () => ensureLead(chatId, name);
  const run = async (fn: (l: Lead) => Promise<void>) => { await fn(await ensure()); onChanged(); };
  const shownName = lead?.name || name || lead?.phone || chatId.split('@')[0];
  const canEdit = access === 'editar';
  const stage = lead?.stage ?? entryStage(funnel);
  const current = findStage(funnel, stage);

  if (access === null) {
    return <p className="p-6 text-center text-sm text-gray-500">Este contato é atendido por outro vendedor.</p>;
  }

  return (
    <section aria-label="Cartão do contato" className="space-y-3 p-3">
      <div>
        <p className="text-sm font-semibold">{shownName}</p>
        <p className="text-xs text-gray-500">{lead?.phone || chatId.split('@')[0]}</p>
      </div>
      {owner !== undefined && (
        <p className="flex items-center gap-2 text-xs">
          <ColorDot color={owner?.color ?? null} />
          {owner ? `Atende: ${owner.name}` : 'Sem responsável'}
        </p>
      )}
      {access === 'pegar' && (
        <div className="space-y-1">
          <p className="text-xs text-gray-500">{lead?.provisional ? 'Contato novo, ainda sem responsável.' : 'Contato sem responsável.'}</p>
          <Button onClick={() => onTake?.()}>Pegar</Button>
        </div>
      )}
      {access === 'ler' && <p className="text-xs text-gray-500">Somente leitura: este contato é de outro vendedor.</p>}
      <label className="block text-xs font-medium">Etapa
        <span className="flex items-center gap-2">
        <ColorDot color={current?.color ?? null} title={current ? `Cor da etapa ${current.name}` : MISSING_STAGE} />
        <select aria-label="Etapa" disabled={!canEdit} className="min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-sm" value={stage}
          onChange={(e) => { const s = e.target.value as Stage; void run((l) => actions.setStage(l.id, s)); }}>
          {/* Etapa excluída do funil (o gerente ainda não moveu este lead): aparece até o vendedor escolher outra. */}
          {!hasStage(funnel, stage) && <option value={stage} disabled>{MISSING_STAGE}</option>}
          {funnel.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        </span>
      </label>
      <div className="space-y-1">
        <h3 className="text-xs font-semibold uppercase text-gray-500">Etiquetas</h3>
        <div className="flex flex-wrap gap-1">
          {(lead?.tags ?? []).map((t) => <Badge key={t} label={`Remover etiqueta ${t}`} onRemove={canEdit ? () => void run((l) => actions.removeTag(l.id, t)) : undefined}>{t}</Badge>)}
        </div>
        {canEdit && (
          <form className="flex gap-1" onSubmit={(e) => { e.preventDefault(); const t = tag; setTag(''); void run((l) => actions.addTag(l.id, t)); }}>
            <input aria-label="Nova etiqueta" className="min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-sm" value={tag} onChange={(e) => setTag(e.target.value)} />
            <Button type="submit" variant="ghost">Adicionar</Button>
          </form>
        )}
      </div>
      {notes && <Notes leadId={lead?.id ?? null} ensure={async () => { const l = await ensure(); onChanged(); return l.id; }} />}
    </section>
  );
}
