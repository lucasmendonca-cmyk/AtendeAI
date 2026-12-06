import { db } from '../crm/db';
import { funnelOf } from '../crm/funnel';
import { groupFunnel } from '../followup/store';
import { createRunner, type RunnerDeps } from '../flow/runner';
import { validateFlow, type Flow } from '../flow/schema';
import type { WaClient } from './useWa';
import { nowIso } from '../shared/ids';
import { getSettings } from '../shared/settings';
import { askAi } from './aiKey';
import { emptyGroup, type GroupState } from '../sync/protocol';
import { managerSeller } from '../sync/manage';

/** Fluxo ativo, validado contra o funil atual: etapa excluída deixa o fluxo inválido e o bot não o usa. */
export async function readActiveFlow(): Promise<Flow | null> {
  const row = await db.kv.get('flow:active');
  if (!row) return null;
  const r = validateFlow(row.value, funnelOf(await groupFunnel()).map((s) => s.id));
  return r.ok ? r.flow : null;
}

/**
 * Sem pasta (um só PC): só existe o gerente, então o lead é dele — quando ele já tem cadastro de vendedor (feito pelo
 * painel ao sincronizar com uma pasta); sem cadastro, fica sem dono (o gerente vê todos de qualquer forma).
 * `onlyUnowned`: contato novo; nunca troca um dono existente.
 */
export async function distributeLocal(leadId: string, reason: string, opts: { onlyUnowned?: boolean } = {}): Promise<void> {
  const g = (await db.kv.get('group'))?.value as Partial<GroupState> | undefined;
  const ownerId = g ? managerSeller({ ...emptyGroup(), ...g })?.id ?? null : null;
  if (!ownerId) return;
  await db.transaction('rw', db.leads, async () => {
    const l = await db.leads.get(leadId);
    if (!l || l.ownerId === ownerId || (opts.onlyUnowned && l.ownerId)) return;
    const type = l.ownerId ? 'transferido' : 'atribuido';
    await db.leads.put({ ...l, ownerId, history: [...l.history, { at: nowIso(), type, from: l.ownerId, to: ownerId, reason }] });
  });
}

/**
 * Liga o bot aos eventos do WhatsApp (só no PC do gerente). Com `paused()` verdadeiro (licença vencida) o bot ignora
 * as mensagens recebidas; as enviadas por humanos continuam encerrando a sessão do bot.
 * `opts.distribute` vem da sincronização (pasta de trabalho); sem ela, vale `distributeLocal` (um só PC).
 * A IA só responde depois que o PIN foi digitado no painel (aiKey.ts); antes disso devolve vazio (segue o fallback).
 */
export function startBot(wa: WaClient, paused: () => boolean, opts: Partial<Pick<RunnerDeps, 'delay' | 'random' | 'distribute'>> = {}): () => void {
  const runner = createRunner({
    bridge: wa, db, getSettings, getFlow: readActiveFlow,
    distribute: opts.distribute ?? distributeLocal,
    now: () => new Date(),
    delay: opts.delay ?? ((ms) => new Promise((r) => setTimeout(r, ms))),
    random: opts.random ?? Math.random,
    ai: askAi,
  });
  return wa.onEvent((e) => {
    if (e.t === 'wa:message' && !paused()) void runner.onMessage(e.msg);
    else if (e.t === 'wa:outgoing') void runner.onOutgoing(e);
  });
}
