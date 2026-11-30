import { db } from '../crm/db';
import { createRunner, type RunnerDeps } from '../flow/runner';
import { validateFlow, type Flow } from '../flow/schema';
import type { WaClient } from './useWa';
import type { Settings, WeekHours } from '../shared/types';

const HOURS: WeekHours = {
  0: null, 1: { open: '08:00', close: '18:00' }, 2: { open: '08:00', close: '18:00' }, 3: { open: '08:00', close: '18:00' },
  4: { open: '08:00', close: '18:00' }, 5: { open: '08:00', close: '18:00' }, 6: null,
};

/** Padrões provisórios; uma tarefa futura centraliza as configurações. Bot desligado por padrão. */
const DEFAULT_SETTINGS: Settings = {
  role: 'gerente', pcId: '', sellerId: null, palette: 'brisa', botEnabled: false, retornoDias: 30, hours: HOURS,
  awayMessage: 'Olá! No momento estamos fora do horário de atendimento. Responderemos assim que possível.',
  storeContent: false, distribution: { mode: 'manual', members: [], weights: {}, cursor: 0, assigned: {} },
  managerServes: true, ai: { provider: null, keyEnc: null },
};

async function readSettings(): Promise<Settings> {
  const row = await db.kv.get('settings');
  return { ...DEFAULT_SETTINGS, ...((row?.value as Partial<Settings> | undefined) ?? {}) };
}

async function readActiveFlow(): Promise<Flow | null> {
  const row = await db.kv.get('flow:active');
  if (!row) return null;
  const r = validateFlow(row.value);
  return r.ok ? r.flow : null;
}

/**
 * Liga o bot aos eventos do WhatsApp (só no PC do gerente). Com `paused()` verdadeiro (licença vencida) o bot ignora
 * as mensagens recebidas; as enviadas por humanos continuam encerrando a sessão do bot.
 * Distribuição e IA chegam em tarefas futuras: por enquanto não distribui e a IA responde vazio (segue o fallback).
 */
export function startBot(wa: WaClient, paused: () => boolean, timing: Partial<Pick<RunnerDeps, 'delay' | 'random'>> = {}): () => void {
  const runner = createRunner({
    bridge: wa, db, getSettings: readSettings, getFlow: readActiveFlow,
    distribute: async () => {},
    now: () => new Date(),
    delay: timing.delay ?? ((ms) => new Promise((r) => setTimeout(r, ms))),
    random: timing.random ?? Math.random,
    ai: async () => '',
  });
  return wa.onEvent((e) => {
    if (e.t === 'wa:message' && !paused()) void runner.onMessage(e.msg);
    else if (e.t === 'wa:outgoing') void runner.onOutgoing(e);
  });
}
