import type { Settings, Stage } from '../shared/types';

export type PaletteName = Settings['palette'];
export interface Palette { primary: string; accent: string; bg: string; text: string }

export const PALETTES: Record<PaletteName, Palette> = {
  brisa: { primary: '#5B8DEF', accent: '#7FD1B9', bg: '#F7F9FC', text: '#1F2937' },
  salvia: { primary: '#6B9080', accent: '#D9B98C', bg: '#F6F8F6', text: '#22302A' },
  lavanda: { primary: '#8B7FD4', accent: '#F4B8A0', bg: '#F8F7FD', text: '#2B2540' },
};

export const PALETTE_ORDER: PaletteName[] = ['brisa', 'salvia', 'lavanda'];

export const PALETTE_LABELS: Record<PaletteName, string> = { brisa: 'Brisa', salvia: 'Sálvia', lavanda: 'Lavanda' };

export const STAGES: Stage[] = ['novo', 'atendimento', 'aguardando', 'perdido', 'concluido'];

export const STAGE_LABELS: Record<Stage, string> = {
  novo: 'Novo', atendimento: 'Em atendimento', aguardando: 'Aguardando', perdido: 'Perdido', concluido: 'Concluído',
};

/** Define as variáveis CSS (--aa-*) usadas pelo Tailwind. */
export function applyPalette(name: PaletteName, root: HTMLElement = document.documentElement): void {
  const p = PALETTES[name] ?? PALETTES.brisa;
  root.style.setProperty('--aa-primary', p.primary);
  root.style.setProperty('--aa-accent', p.accent);
  root.style.setProperty('--aa-bg', p.bg);
  root.style.setProperty('--aa-text', p.text);
}

export function nextPalette(cur: PaletteName): PaletteName {
  return PALETTE_ORDER[(PALETTE_ORDER.indexOf(cur) + 1) % PALETTE_ORDER.length];
}
