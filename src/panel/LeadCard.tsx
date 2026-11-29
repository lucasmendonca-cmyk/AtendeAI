import { useState } from 'react';
import { addTag, removeTag, setStage } from '../crm/repo';
import type { Lead, Stage } from '../shared/types';
import { Badge } from '../ui/components/Badge';
import { Button } from '../ui/components/Button';
import { STAGES, STAGE_LABELS } from '../ui/theme';
import { Notes } from './Notes';

export function LeadCard({ lead, onChanged }: { lead: Lead; onChanged: () => void }) {
  const [tag, setTag] = useState('');
  const run = async (fn: () => Promise<void>) => { await fn(); onChanged(); };

  return (
    <section aria-label="Cartão do contato" className="space-y-3 p-3">
      <div>
        <p className="text-sm font-semibold">{lead.name || lead.phone || 'Contato'}</p>
        {lead.phone && <p className="text-xs text-gray-500">{lead.phone}</p>}
      </div>
      <label className="block text-xs font-medium">Etapa
        <select aria-label="Etapa" className="w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm" value={lead.stage}
          onChange={(e) => void run(() => setStage(lead.id, e.target.value as Stage))}>
          {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABELS[s]}</option>)}
        </select>
      </label>
      <div className="space-y-1">
        <h3 className="text-xs font-semibold uppercase text-gray-500">Etiquetas</h3>
        <div className="flex flex-wrap gap-1">
          {lead.tags.map((t) => <Badge key={t} label={`Remover etiqueta ${t}`} onRemove={() => void run(() => removeTag(lead.id, t))}>{t}</Badge>)}
        </div>
        <form className="flex gap-1" onSubmit={(e) => { e.preventDefault(); const t = tag; setTag(''); void run(() => addTag(lead.id, t)); }}>
          <input aria-label="Nova etiqueta" className="min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-sm" value={tag} onChange={(e) => setTag(e.target.value)} />
          <Button type="submit" variant="ghost">Adicionar</Button>
        </form>
      </div>
      <Notes leadId={lead.id} />
    </section>
  );
}
