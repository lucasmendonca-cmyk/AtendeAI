import type { ReactNode } from 'react';

export function Badge({ children, onRemove, label }: { children: ReactNode; onRemove?: () => void; label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-accent/30 px-2 py-0.5 text-xs text-ink">
      {children}
      {onRemove && <button type="button" aria-label={label ?? 'Remover'} onClick={onRemove} className="leading-none">×</button>}
    </span>
  );
}
