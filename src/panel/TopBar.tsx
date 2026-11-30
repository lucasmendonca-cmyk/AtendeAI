// Topo do painel: recolhido por padrão ("AtendeAI" + seta). Expandido: ajustes gerais pouco usados e o botão Configurações.
import { useState, type ReactNode } from 'react';
import type { LicStatus } from '../license/status';
import type { Role } from '../shared/types';
import { Button } from '../ui/components/Button';
import { Icon } from '../ui/icons';
import { PALETTE_LABELS, type PaletteName } from '../ui/theme';

interface Props {
  role: Role | null;
  status: LicStatus | null;
  palette: PaletteName;
  onPalette: () => void;
  botEnabled: boolean;
  onBot: (on: boolean) => void;
  onSettings: () => void;
  /** Ajustes extras do papel (ex.: "Estou ausente" do vendedor). */
  children?: ReactNode;
}

export function TopBar({ role, status, palette, onPalette, botEnabled, onBot, onSettings, children }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <header className="bg-primary text-white">
      <button type="button" aria-expanded={open} aria-controls="aa-topo" onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-3 py-2 text-left">
        <strong>AtendeAI</strong>
        <Icon name={open ? 'chevronUp' : 'chevronDown'} size={18} />
      </button>
      {open && (
        <div id="aa-topo" className="space-y-2 bg-white px-3 py-2 text-xs text-ink">
          {role === 'gerente' && (
            <label className="flex items-center gap-2 font-medium">
              <input type="checkbox" role="switch" aria-label="Bot ligado" checked={botEnabled} onChange={(e) => onBot(e.target.checked)} />
              {botEnabled ? 'Bot ligado' : 'Bot desligado'}
            </label>
          )}
          <p>Licença: {status ? status.message : 'verificando…'}</p>
          {children}
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" onClick={onPalette} title="Trocar as cores">Cores: {PALETTE_LABELS[palette]}</Button>
            <Button onClick={onSettings}>Configurações</Button>
          </div>
        </div>
      )}
    </header>
  );
}
