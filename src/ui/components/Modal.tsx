import type { ReactNode } from 'react';

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-10 flex items-end bg-black/40" onClick={onClose}>
      <div className="max-h-full w-full overflow-auto rounded-t-lg bg-surface p-3" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-base font-semibold">{title}</h2>
          <button type="button" aria-label="Fechar" onClick={onClose}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
