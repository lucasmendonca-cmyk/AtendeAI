import { db } from '../crm/db';
import { createRunner, type RunnerDeps } from '../flow/runner';
import { validateFlow, type Flow } from '../flow/schema';
import type { WaClient } from './useWa';
import { nowIso } from '../shared/ids';
import type { Settings, WeekHours } from '../shared/types';
import { distributeWithoutFolder } from '../sync/client';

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

/** Sem pasta (um só PC): o lead fica com o próprio gerente se ele atende; senão, sem dono. */
export async function distributeLocal(leadId: string, reason: string): Promise<void> {
  const s = await readSettings();
  const ownerId = distributeWithoutFolder({ sellerId: s.sellerId, managerServes: s.managerServes });
  if (!ownerId) return;
  await db.transaction('rw', db.leads, async () => {
    const l = await db.leads.get(leadId);
    if (!l || l.ownerId === ownerId) return;
    const type = l.ownerId ? 'transferido' : 'atribuido';
    await db.leads.put({ ...l, ownerId, history: [...l.history, { at: nowIso(), type, from: l.ownerId, to: ownerId, reason }] });
  });
}

/**
 * Liga o bot aos eventos do WhatsApp (só no PC do gerente). Com `paused()` verdadeiro (licença vencida) o bot ignora
 * as mensagens recebidas; as enviadas por humanos continuam encerrando a sessão do bot.
 * `opts.distribute` vem da sincronização (pasta de trabalho); sem ela, vale `distributeLocal` (um só PC).
 * A IA chega numa tarefa futura: por enquanto responde vazio (segue o fallback).
 */
export function startBot(wa: WaClient, paused: () => boolean, opts: Partial<Pick<RunnerDeps, 'delay' | 'random' | 'distribute'>> = {}): () => void {
  const runner = createRunner({
    bridge: wa, db, getSettings: readSettings, getFlow: readActiveFlow,
    distribute: opts.distribute ?? distributeLocal,
    now: () => new Date(),
    delay: opts.delay ?? ((ms) => new Promise((r) => setTimeout(r, ms))),
    random: opts.random ?? Math.random,
    ai: async () => '',
  });
  return wa.onEvent((e) => {
    if (e.t === 'wa:message' && !paused()) void runner.onMessage(e.msg);
    else if (e.t === 'wa:outgoing') void runner.onOutgoing(e);
  });
}
