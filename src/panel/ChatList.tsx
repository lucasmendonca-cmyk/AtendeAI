import { useMemo, useState } from 'react';
import type { ChatSummary } from '../shared/messages';
import { DEFAULT_FUNNEL, findStage, MISSING_STAGE } from '../crm/funnel';
import type { FunnelStage, Lead, Seller, Stage } from '../shared/types';
import { Badge } from '../ui/components/Badge';
import { ColorDot } from '../ui/components/ColorDot';
import { Empty } from '../ui/components/Empty';

interface Props {
  chats: ChatSummary[];
  leads: Lead[];
  sellers: Seller[];
  activeChatId: string | null;
  /** Chamado direto do clique: o WhatsApp Web só deixa abrir conversa a partir de um gesto do usuário. */
  onOpen: (chatId: string) => void;
  /** Etapas do funil do grupo, em ordem (padrão: o funil padrão). */
  funnel?: readonly FunnelStage[];
}

export function ChatList({ chats, leads, sellers, activeChatId, onOpen, funnel = DEFAULT_FUNNEL }: Props) {
  const [tag, setTag] = useState('');
  const [stage, setStage] = useState<Stage | ''>('');
  const byId = useMemo(() => new Map(leads.map((l) => [l.id, l])), [leads]);
  const tags = useMemo(() => [...new Set(leads.flatMap((l) => l.tags))].sort(), [leads]);

  const rows = chats.filter((c) => {
    if (!tag && !stage) return true;
    const l = byId.get(c.chatId);
    return !!l && (!tag || l.tags.includes(tag)) && (!stage || l.stage === stage);
  });

  const sel = 'min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-1 py-1 text-xs';
  return (
    <section aria-label="Conversas">
      <div className="flex gap-2 p-3">
        <select aria-label="Filtrar por etiqueta" className={sel} value={tag} onChange={(e) => setTag(e.target.value)}>
          <option value="">Todas as etiquetas</option>
          {tags.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select aria-label="Filtrar por etapa" className={sel} value={stage} onChange={(e) => setStage(e.target.value as Stage | '')}>
          <option value="">Todas as etapas</option>
          {funnel.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>
      {rows.length === 0 ? <Empty>Nenhuma conversa para mostrar.</Empty> : (
        <ul>
          {rows.map((c) => {
            const l = byId.get(c.chatId);
            const owner = l?.ownerId ? sellers.find((s) => s.id === l.ownerId) : undefined;
            const st = l ? findStage(funnel, l.stage) : undefined;
            return (
              <li key={c.chatId}>
                <button type="button" onClick={() => onOpen(c.chatId)}
                  className={`flex w-full items-center gap-2 border-b border-gray-200 px-3 py-2 text-left hover:bg-white ${c.chatId === activeChatId ? 'bg-white' : ''}`}>
                  <ColorDot color={owner?.color ?? null} title={owner ? `Atende: ${owner.name}` : 'Sem responsável'} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{c.name || c.chatId}</span>
                    <span className="flex flex-wrap gap-1">
                      {l && <Badge color={st?.color}>{st?.name ?? MISSING_STAGE}</Badge>}
                      {l?.tags.map((t) => <Badge key={t}>{t}</Badge>)}
                    </span>
                  </span>
                  {c.unread > 0 && <span className="rounded-full bg-primary px-1.5 text-xs text-white">{c.unread}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
