import type { ReactNode } from 'react';

/** `color`: bolinha de cor antes do texto (ex.: cor da etapa do funil). */
export function Badge({ children, onRemove, label, color }: { children: ReactNode; onRemove?: () => void; label?: string; color?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-accent/30 px-2 py-0.5 text-xs text-ink">
      {color && <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: color }} />}
      {children}
      {onRemove && <button type="button" aria-label={label ?? 'Remover'} onClick={onRemove} className="leading-none">×</button>}
    </span>
  );
}
