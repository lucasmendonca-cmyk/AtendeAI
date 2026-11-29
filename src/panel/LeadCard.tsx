import { useState } from 'react';
import { addTag, ensureLead, removeTag, setStage } from '../crm/repo';
import type { Lead, Stage } from '../shared/types';
import { Badge } from '../ui/components/Badge';
import { Button } from '../ui/components/Button';
import { STAGES, STAGE_LABELS } from '../ui/theme';
import { Notes } from './Notes';

interface Props {
  chatId: string;
  /** Nome que o WhatsApp mostra; usado ao criar o contato. */
  name: string;
  /** Contato salvo, se já existir: só é criado na primeira ação (etiqueta, etapa ou nota). */
  lead: Lead | null;
  onChanged: () => void;
}

export function LeadCard({ chatId, name, lead, onChanged }: Props) {
  const [tag, setTag] = useState('');
  const ensure = () => ensureLead(chatId, name);
  const run = async (fn: (l: Lead) => Promise<void>) => { await fn(await ensure()); onChanged(); };
  const shownName = lead?.name || name || lead?.phone || chatId.split('@')[0];

  return (
    <section aria-label="Cartão do contato" className="space-y-3 p-3">
      <div>
        <p className="text-sm font-semibold">{shownName}</p>
        <p className="text-xs text-gray-500">{lead?.phone || chatId.split('@')[0]}</p>
      </div>
      <label className="block text-xs font-medium">Etapa
        <select aria-label="Etapa" className="w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm" value={lead?.stage ?? 'novo'}
          onChange={(e) => { const s = e.target.value as Stage; void run((l) => setStage(l.id, s)); }}>
          {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABELS[s]}</option>)}
        </select>
      </label>
      <div className="space-y-1">
        <h3 className="text-xs font-semibold uppercase text-gray-500">Etiquetas</h3>
        <div className="flex flex-wrap gap-1">
          {(lead?.tags ?? []).map((t) => <Badge key={t} label={`Remover etiqueta ${t}`} onRemove={() => void run((l) => removeTag(l.id, t))}>{t}</Badge>)}
        </div>
        <form className="flex gap-1" onSubmit={(e) => { e.preventDefault(); const t = tag; setTag(''); void run((l) => addTag(l.id, t)); }}>
          <input aria-label="Nova etiqueta" className="min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-sm" value={tag} onChange={(e) => setTag(e.target.value)} />
          <Button type="submit" variant="ghost">Adicionar</Button>
        </form>
      </div>
      <Notes leadId={lead?.id ?? null} ensure={async () => { const l = await ensure(); onChanged(); return l.id; }} />
    </section>
  );
}
