// Faixa vertical de ícones à direita do painel: sempre visível; cada ícone abre (ou fecha) a sua gaveta.
import { Icon, type IconName } from '../ui/icons';

export type Section = 'lead' | 'respostas' | 'notas' | 'transferir' | 'bot' | 'sugestoes' | 'conversas';

export const SECTIONS: ReadonlyArray<{ id: Section; label: string; icon: IconName }> = [
  { id: 'lead', label: 'Lead', icon: 'user' },
  { id: 'respostas', label: 'Respostas rápidas', icon: 'bolt' },
  { id: 'notas', label: 'Anotações', icon: 'note' },
  { id: 'transferir', label: 'Transferir', icon: 'transfer' },
  { id: 'bot', label: 'Bot neste lead', icon: 'bot' },
  { id: 'sugestoes', label: 'Sugestões', icon: 'bulb' },
  { id: 'conversas', label: 'Conversas', icon: 'list' },
];

export function Rail({ active, onPick, badges = {} }: {
  active: Section | null; onPick: (s: Section) => void; badges?: Partial<Record<Section, number>>;
}) {
  return (
    <nav role="toolbar" aria-label="Ações do AtendeAI" aria-orientation="vertical"
      className="flex w-12 shrink-0 flex-col items-center gap-1 border-l border-gray-200 bg-surface py-2">
      {SECTIONS.map((s) => {
        const n = badges[s.id] ?? 0;
        const on = active === s.id;
        return (
          <button key={s.id} type="button" aria-label={s.label} title={s.label} aria-pressed={on} onClick={() => onPick(s.id)}
            className={`relative rounded-md p-2 ${on ? 'bg-primary text-white' : 'text-gray-600 hover:bg-white'}`}>
            <Icon name={s.icon} />
            {n > 0 && <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 rounded-full bg-accent px-1 text-[10px] font-semibold text-ink">{n}</span>}
          </button>
        );
      })}
    </nav>
  );
}
