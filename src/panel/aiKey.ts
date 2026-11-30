// Chave de IA decifrada: só na memória do painel do gerente (nunca gravada). Sem PIN digitado, a IA fica indisponível e o fluxo usa o fallback.
import { callAi, type AiProvider } from '../flow/ai';
import { getSettings, loadAiKey } from '../shared/settings';

let unlocked: { provider: AiProvider; key: string } | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

export const isAiUnlocked = () => unlocked !== null;
export function onAiLockChange(fn: () => void): () => void { listeners.add(fn); return () => { listeners.delete(fn); }; }

/** Lança 'PIN incorreto' se o PIN não confere. */
export async function unlockAi(pin: string): Promise<void> {
  const { ai } = await getSettings();
  if (!ai.provider) throw new Error('Nenhuma chave de IA salva.');
  unlocked = { provider: ai.provider, key: await loadAiKey(pin) };
  notify();
}

export function lockAi(): void { unlocked = null; notify(); }

/** Dependência `ai` do runner: '' (fallback) enquanto a chave não foi liberada. */
export async function askAi(prompt: string, input: string): Promise<string> {
  return unlocked ? callAi(unlocked.provider, unlocked.key, prompt, input) : '';
}
