import type { db as appDb } from '../crm/db';
import { addTag, ensureLead, setStage } from '../crm/repo';
import { isNewOrReturning, isWithinHours, nextOpeningDate, shouldBotStart } from '../crm/ownership';
import { isIndividualChat } from '../shared/ids';
import { logger } from '../shared/logger';
import { findStage, hasStage, type StageRules } from '../crm/funnel';
import { applyReply, isOptOut, replyMovesStage } from '../followup/rules';
import { loadStageRules } from '../followup/store';
import { botTyping, errCode, sendAsBot } from './botSend';
import type { InboundMsg, WaCommandInput, WaResult } from '../shared/messages';
import type { LeadEvent, Settings } from '../shared/types';
import { resumeAfterAi, startSession, step, type Effect, type Session, type StepResult } from './engine';
import type { Flow } from './schema';

/** O que o runner usa da ponte com o WhatsApp (o cliente `useWa` do painel serve). */
export interface RunnerBridge { send(cmd: WaCommandInput): Promise<WaResult> }

export interface RunnerDeps {
  bridge: RunnerBridge;
  /** Mesma instância usada por `crm/repo` (etiquetas, etapas e contatos passam por lá). */
  db: typeof appDb;
  getSettings(): Promise<Settings>;
  getFlow(): Promise<Flow | null>;
  /** `onlyUnowned`: só dá dono a lead que ainda não tem (contato novo); nunca troca o dono. */
  distribute(leadId: string, reason: string, opts?: { onlyUnowned?: boolean }): Promise<void>;
  now(): Date;
  delay(ms: number): Promise<void>;
  random(): number;
  ai(prompt: string, input: string): Promise<string>;
  /** Funil, automações e etapas das campanhas deste PC (padrão: lidos do banco `db`). */
  getStageRules?(): Promise<StageRules>;
}

/** Transferência para humano: "Em atendimento" se a etapa existe; senão a etapa de "cliente respondeu". */
export const transferStage = (r: StageRules): string | null => (hasStage(r.funnel, 'atendimento') ? 'atendimento' : r.reply);
/** Conclusão do bot: "Concluído" se a etapa existe; senão a primeira etapa marcada como ganho. */
export const concludeStage = (r: StageRules): string | null =>
  hasStage(r.funnel, 'concluido') ? 'concluido' : (r.funnel.find((x) => x.mark === 'ganho')?.id ?? null);

export interface Runner {
  onMessage(m: InboundMsg): Promise<void>;
  onOutgoing(e: { chatId: string; msgId: string; fromBot: boolean }): Promise<void>;
}

/** Passo começado e ainda não terminado (queda, falha de envio ou humano no meio). */
interface PendingStep {
  kind: 'start' | 'step';
  /** Entrada do cliente que originou o passo; refazer usa a mesma entrada. */
  input: string;
  /** Mensagens recebidas envolvidas no passo (a original e as que pediram para refazê-lo). */
  msgIds: string[];
}

/**
 * Sessão gravada: a do motor + controle do runner.
 * - `stepSeq`: número do passo atual; só aumenta quando um passo termina (ou a sessão acaba).
 *   As chaves de envio usam esse número, então refazer o mesmo passo não repete o que já saiu.
 * - `handled`: mensagens cujo passo terminou (reentrega após recarregar não faz nada).
 * - `pending`: passo começado e não terminado; a próxima mensagem o refaz com a mesma entrada.
 */
type StoredSession = Session & { handled: string[]; stepSeq: number; pending?: PendingStep };
const HANDLED_MAX = 20;

const firstInboundKey = (chatId: string) => `firstIn:${chatId}`;
const uniq = (a: string[]) => [...new Set(a)];

export function createRunner(deps: RunnerDeps): Runner {
  const { db } = deps;
  const rules = () => (deps.getStageRules ? deps.getStageRules() : loadStageRules(db));
  const queues = new Map<string, Promise<void>>();
  /** Conversa em processamento: mensagens que chegam agora não avançam o fluxo. */
  const busy = new Set<string>();
  /** Um humano escreveu nesta conversa: o bot para de enviar na hora. */
  const humanTook = new Set<string>();

  function enqueue(chatId: string, job: () => Promise<void>): Promise<void> {
    const p = (queues.get(chatId) ?? Promise.resolve())
      .then(job)
      .catch((e) => logger.error('Falha no bot', { error: errCode(e) }));
    queues.set(chatId, p);
    void p.then(() => { if (queues.get(chatId) === p) queues.delete(chatId); });
    return p;
  }

  const iso = () => deps.now().toISOString();

  async function touchInbound(chatId: string, name: string): Promise<void> {
    const lead = await ensureLead(chatId, name);
    const at = iso();
    await db.leads.update(chatId, { lastInboundAt: at });
    if (lead.firstResponseMs === null && !(await db.kv.get(firstInboundKey(chatId)))) {
      await db.kv.put({ key: firstInboundKey(chatId), value: at });
    }
  }

  /** `firstResponse=false`: não conta como primeira resposta (ausência, eco do bot). */
  async function touchOutbound(chatId: string, firstResponse = true): Promise<void> {
    const lead = await db.leads.get(chatId);
    if (!lead) return;
    const now = deps.now();
    const patch: { lastOutboundAt: string; firstResponseMs?: number } = { lastOutboundAt: now.toISOString() };
    if (firstResponse && lead.firstResponseMs === null) {
      const first = (await db.kv.get(firstInboundKey(chatId)))?.value;
      if (typeof first === 'string') {
        patch.firstResponseMs = Math.max(0, now.getTime() - Date.parse(first));
        await db.kv.delete(firstInboundKey(chatId));
      }
    }
    await db.leads.update(chatId, patch);
  }

  async function addEvent(chatId: string, ev: Omit<LeadEvent, 'at'>): Promise<void> {
    await db.transaction('rw', db.leads, async () => {
      const l = await db.leads.get(chatId);
      if (!l) return;
      await db.leads.put({ ...l, botActive: false, history: [...l.history, { at: iso(), ...ev }] });
    });
  }

  const typing = (chatId: string, on: boolean) => botTyping(deps.bridge, chatId, on);

  /**
   * Envia uma vez por chave. A chave é reservada (`add`, atômico) logo antes do envio, depois da
   * espera, para que uma queda durante a espera não perca a mensagem. Resultado incerto mantém a
   * chave (nunca duplicar). Devolve false só se não saiu com certeza ou se um humano assumiu.
   */
  async function sendOnce(chatId: string, key: string, text: string, opts: { firstResponse?: boolean } = {}): Promise<boolean> {
    if (humanTook.has(chatId)) return false;
    if (!text.trim()) return true; // nada a enviar não impede o passo
    if (await db.sentKeys.get(key)) return true;
    typing(chatId, true);
    await deps.delay(1500 + deps.random() * 2500);
    if (humanTook.has(chatId)) { typing(chatId, false); return false; }
    try {
      await db.sentKeys.add({ key, at: iso() });
    } catch {
      typing(chatId, false);
      return true; // outra execução já reservou: conta como enviada
    }
    const r = await sendAsBot(deps.bridge, chatId, { text });
    typing(chatId, false);
    if (r.status === 'not_sent') {
      await db.sentKeys.delete(key);
      logger.error('Falha ao enviar mensagem do bot', { error: r.error });
      return false;
    }
    if (r.status === 'uncertain') logger.warn('Envio do bot sem confirmação; não será repetido', { error: r.error });
    await touchOutbound(chatId, opts.firstResponse ?? true);
    return true;
  }

  const saveSession = (s: StoredSession) => db.botSessions.put(s as unknown as Parameters<typeof db.botSessions.put>[0]);

  async function transfer(chatId: string, reason: string, blockId: string): Promise<void> {
    await addEvent(chatId, { type: 'bot_transferiu', reason, blockId });
    const to = transferStage(await rules());
    if (to) await setStage(chatId, to);
    await deps.distribute(chatId, reason);
  }

  async function conclude(chatId: string): Promise<void> {
    await db.leads.update(chatId, { botActive: false });
    const to = concludeStage(await rules());
    if (to) await setStage(chatId, to);
  }

  /**
   * Aplica os efeitos em ordem. `counts` numera os envios por bloco (chave de idempotência).
   * `ok=false`: um envio falhou ou um humano assumiu; os efeitos seguintes não são aplicados.
   */
  async function apply(
    flow: Flow, s: Session, effects: Effect[], input: string, keyId: string, counts: Map<string, number>,
  ): Promise<{ session: Session; ok: boolean }> {
    const chatId = s.leadId;
    let session = s;
    const keyFor = (blockId: string) => {
      const n = counts.get(blockId) ?? 0;
      counts.set(blockId, n + 1);
      return `${keyId}:${blockId}:${n}`;
    };
    for (const e of effects) {
      if (humanTook.has(chatId)) return { session, ok: false };
      switch (e.kind) {
        case 'send':
          if (!(await sendOnce(chatId, keyFor(e.blockId), e.text))) return { session, ok: false };
          break;
        case 'tag': await addTag(chatId, e.value); break;
        // Etapa que saiu do funil depois que o fluxo foi ativado: ignora (o fluxo fica inválido até ser corrigido).
        case 'stage': if (findStage((await rules()).funnel, e.value)) await setStage(chatId, e.value); break;
        case 'field': session = { ...session, vars: { ...session.vars, [e.field]: e.value } }; break;
        case 'transfer': await transfer(chatId, e.reason, e.blockId); break;
        case 'conclude': await conclude(chatId); break;
        case 'ai': {
          const text = (await deps.ai(e.prompt, input)).trim();
          if (humanTook.has(chatId)) return { session, ok: false };
          if (text) {
            const r = resumeAfterAi(flow, session, e.blockId, text);
            return apply(flow, r.session, r.effects, input, keyId, counts);
          }
          session = { ...session, at: null, done: true };
          if (flow.fallback.then === 'concluir') await conclude(chatId);
          else await transfer(chatId, 'Não entendeu (fallback)', e.blockId);
          break;
        }
      }
    }
    return { session, ok: true };
  }

  /**
   * Um passo: grava o passo como pendente, aplica os efeitos e só então grava a sessão nova
   * (`stepSeq + 1`, mensagens envolvidas em `handled`). Se não terminou, fica pendente e a próxima
   * mensagem (ou a reentrega) refaz o mesmo passo com as mesmas chaves.
   */
  async function runStep(flow: Flow, base: StoredSession, pending: PendingStep): Promise<void> {
    await saveSession({ ...base, pending });
    const r = pending.kind === 'start' ? startSession(flow, base.leadId, base.vars) : step(flow, base, pending.input);
    const keyId = `${base.leadId}:${base.stepSeq}`;
    const { session, ok } = await apply(flow, r.session, r.effects, pending.input, keyId, new Map());
    if (!ok) {
      if (!humanTook.has(base.leadId)) logger.warn('Passo do bot não terminou; será refeito na próxima mensagem');
      return;
    }
    const next: StoredSession = {
      ...session, stepSeq: base.stepSeq + 1, handled: uniq([...base.handled, ...pending.msgIds]).slice(-HANDLED_MAX),
    };
    delete next.pending;
    await saveSession(next);
  }

  async function sendAway(msg: InboundMsg, settings: Settings, now: Date): Promise<void> {
    const key = `away:${msg.chatId}:${nextOpeningDate(settings.hours, now)}`;
    if (!settings.awayMessage.trim() || (await db.kv.get(key))) return;
    await db.kv.put({ key, value: now.toISOString() });
    if (!(await sendOnce(msg.chatId, key, settings.awayMessage, { firstResponse: false }))) await db.kv.delete(key);
  }

  async function handle(msg: InboundMsg): Promise<void> {
    const chatId = msg.chatId;
    const settings = await deps.getSettings();
    const now = deps.now();
    const lead = (await db.leads.get(chatId)) ?? null;
    const stored = (await db.botSessions.get(chatId)) as StoredSession | undefined;
    if (stored?.handled?.includes(msg.id)) return; // reentregue (painel recarregado)
    const active = !!stored && !stored.done;
    const start = shouldBotStart({ lead, msg, settings, now, hasActiveSession: active });
    await touchInbound(chatId, msg.senderName);
    // Palavra de saída: nunca mais automação para este contato, e nada é enviado.
    if (isOptOut(msg.body)) return optOut(chatId);
    // Lead numa etapa de follow-up (ou "sem retorno", respondendo à última tentativa) voltou a falar: volta para a etapa configurada com o mesmo dono (sem bot).
    if (lead && replyMovesStage(lead, iso(), await rules())) return recovered(chatId);
    const flow = settings.botEnabled && !lead?.noAutomation && (start || active) ? await deps.getFlow() : null;
    // Contato novo (ou que voltou) sem dono que o bot não vai atender (bot desligado, sem fluxo válido, "não automatizar",
    // fora do horário): distribui agora. Com o bot atendendo, a distribuição fica para a transferência.
    const botServes = !!flow && (active || (start && isWithinHours(settings.hours, now)));
    if (!active && !lead?.ownerId && !botServes && isNewOrReturning(lead, now, settings.retornoDias)) {
      await deps.distribute(chatId, 'Contato novo', { onlyUnowned: true });
    }
    if (!flow) return;
    if (active && stored.pending) {
      // Passo anterior não terminou: refaz o mesmo passo (mesma entrada, mesmas chaves).
      const { pending: p, ...rest } = stored;
      return runStep(flow, { ...rest, handled: rest.handled ?? [], stepSeq: rest.stepSeq ?? 0 }, { ...p, msgIds: uniq([...p.msgIds, msg.id]) });
    }
    if (start) {
      if (!isWithinHours(settings.hours, now)) return sendAway(msg, settings, now);
      await db.leads.update(chatId, { botActive: true });
      const base: StoredSession = {
        leadId: chatId, flowId: flow.id, at: null, vars: { nome: msg.senderName }, misses: 0, done: false,
        handled: stored?.handled ?? [], stepSeq: stored?.stepSeq ?? 0,
      };
      return runStep(flow, base, { kind: 'start', input: msg.body, msgIds: [msg.id] });
    }
    const cur: StoredSession = { ...stored!, handled: stored!.handled ?? [], stepSeq: stored!.stepSeq ?? 0 };
    return runStep(flow, cur, { kind: 'step', input: msg.body, msgIds: [msg.id] });
  }

  async function optOut(chatId: string): Promise<void> {
    await db.leads.update(chatId, { noAutomation: true, botActive: false });
  }

  async function recovered(chatId: string): Promise<void> {
    const r = await rules();
    await db.transaction('rw', db.leads, async () => {
      const l = await db.leads.get(chatId);
      const at = iso();
      if (l && replyMovesStage(l, at, r)) await db.leads.put(applyReply(l, at, r));
    });
  }

  async function humanReplied(chatId: string): Promise<void> {
    humanTook.delete(chatId);
    const s = (await db.botSessions.get(chatId)) as StoredSession | undefined;
    if (!s || s.done) return;
    // Sessão encerrada: descarta o passo pendente e avança o número (chaves novas na próxima sessão).
    const { pending: _p, ...rest } = s;
    await saveSession({ ...rest, handled: rest.handled ?? [], done: true, at: null, stepSeq: (rest.stepSeq ?? 0) + 1 });
    await addEvent(chatId, { type: 'bot_saiu' });
  }

  return {
    onMessage(msg) {
      if (msg.fromMe || msg.isGroup || msg.isStatus || !isIndividualChat(msg.chatId)) return Promise.resolve();
      const chatId = msg.chatId;
      // Rajada: enquanto o passo está sendo processado, as outras mensagens só atualizam o contato.
      if (busy.has(chatId)) return enqueue(chatId, () => touchInbound(chatId, msg.senderName));
      busy.add(chatId);
      return enqueue(chatId, async () => {
        try { await handle(msg); } finally { busy.delete(chatId); }
      });
    },
    onOutgoing(e) {
      if (!isIndividualChat(e.chatId)) return Promise.resolve();
      if (!e.fromBot) humanTook.add(e.chatId);
      return enqueue(e.chatId, async () => {
        await touchOutbound(e.chatId, !e.fromBot); // a resposta do bot já contou no envio
        if (!e.fromBot) await humanReplied(e.chatId);
      });
    },
  };
}
