// Configurações deste PC (db.kv 'settings'). Cada PC tem as suas: as de negócio (horário, ausência, retorno, bot, fluxo)
// só valem no PC do gerente, o único que roda o bot; o vendedor edita apenas paleta, "ausente" e intervalo de sincronização.
import { db as appDb, type AtendeAIDb } from '../crm/db';
import type { AiProvider } from '../flow/ai';
import { decryptWithPin, encryptWithPin } from './crypto';
import type { Settings, WeekHours } from './types';

export const AWAY_MESSAGE = 'Olá! Nosso horário de atendimento é de segunda a sexta, das 8h às 18h. Responderemos assim que possível.';
export const SYNC_LAN_MS = 3000;
export const SYNC_DRIVE_MS = 15000;

export const AI_HOSTS: Record<AiProvider, string> = { anthropic: 'https://api.anthropic.com/*', openai: 'https://api.openai.com/*' };

export function defaultHours(): WeekHours {
  const day = { open: '08:00', close: '18:00' };
  return { 0: null, 1: { ...day }, 2: { ...day }, 3: { ...day }, 4: { ...day }, 5: { ...day }, 6: { open: '08:00', close: '12:00' } };
}

export function defaultSettings(): Settings {
  return {
    role: null, pcId: '', sellerId: null, palette: 'brisa', botEnabled: false, retornoDias: 30, hours: defaultHours(),
    awayMessage: AWAY_MESSAGE, storeContent: false,
    distribution: { mode: 'manual', members: [], weights: {}, cursor: 0, assigned: {} },
    managerServes: false, syncIntervalMs: SYNC_LAN_MS, ai: { provider: null, keyEnc: null },
  };
}

type Stored = Partial<Settings> & Record<string, unknown>;
const readStored = async (d: AtendeAIDb): Promise<Stored> => ((await d.kv.get('settings'))?.value as Stored | undefined) ?? {};

export async function getSettings(d: AtendeAIDb = appDb): Promise<Settings> {
  const def = defaultSettings();
  const s = await readStored(d);
  return { ...def, ...s, ai: { ...def.ai, ...(s.ai ?? {}) } } as Settings;
}

/** Mescla o `patch` no que já está guardado (chaves desconhecidas, como as de outras tarefas, nunca se perdem). */
export async function saveSettings(patch: Partial<Settings>, d: AtendeAIDb = appDb): Promise<Settings> {
  await d.transaction('rw', d.kv, async () => {
    await d.kv.put({ key: 'settings', value: { ...(await readStored(d)), ...patch } });
  });
  return getSettings(d);
}

export async function saveAiKey(provider: AiProvider, key: string, pin: string, d: AtendeAIDb = appDb): Promise<void> {
  await saveSettings({ ai: { provider, keyEnc: await encryptWithPin(key, pin) } }, d);
}

/** Chave decifrada; lança 'PIN incorreto' se o PIN não confere. */
export async function loadAiKey(pin: string, d: AtendeAIDb = appDb): Promise<string> {
  const { ai } = await getSettings(d);
  if (!ai.keyEnc) throw new Error('Nenhuma chave de IA salva.');
  return decryptWithPin(ai.keyEnc, pin);
}

/** Validação do horário: abertura antes do fechamento em todo dia aberto. */
export const HOURS_ERROR = 'O horário de abertura precisa ser antes do fechamento.';
export function hoursError(h: WeekHours): string | null {
  for (const v of Object.values(h)) if (v && !(v.open < v.close)) return HOURS_ERROR;
  return null;
}
