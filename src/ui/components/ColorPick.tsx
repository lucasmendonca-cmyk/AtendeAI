import { useEffect, useState } from 'react';

/** Seletor de cor que só grava quando o usuário termina (sai do campo): o seletor dispara a cada arrastada. */
export function ColorPick({ label, value, onCommit }: { label: string; value: string; onCommit: (c: string) => void }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  return (
    <input type="color" aria-label={label} value={v} className="h-7 w-7 cursor-pointer border-0 bg-transparent p-0"
      onChange={(e) => setV(e.target.value)} onBlur={() => { if (v.toLowerCase() !== value.toLowerCase()) onCommit(v); }} />
  );
}
