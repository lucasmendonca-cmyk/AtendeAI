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

/** Aviso ativo (licença, pasta de trabalho, ausência): 'warn' = âmbar, 'danger' = vermelho. */
export interface RailAlert { level: 'warn' | 'danger'; messages: string[] }

export function Rail({ active, onPick, badges = {}, alert, onAlert }: {
  active: Section | null; onPick: (s: Section) => void; badges?: Partial<Record<Section, number>>;
  /** Com aviso, um marcador no alto da faixa: aparece mesmo com a gaveta recolhida. */
  alert?: RailAlert | null; onAlert?: () => void;
}) {
  const text = alert?.messages.join(' · ') ?? '';
  return (
    <nav role="toolbar" aria-label="Ações do AtendeAI" aria-orientation="vertical"
      className="flex w-12 shrink-0 flex-col items-center gap-1 border-l border-gray-200 bg-surface py-2">
      {alert && (
        <button type="button" aria-label={`Aviso: ${text}`} title={text} data-level={alert.level} onClick={onAlert}
          className="mb-1 flex h-9 w-9 items-center justify-center rounded-md hover:bg-white">
          <span aria-hidden="true" className={`block h-3.5 w-3.5 rounded-full ring-2 ring-white ${alert.level === 'danger' ? 'bg-red-600' : 'bg-amber-500'}`} />
        </button>
      )}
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
