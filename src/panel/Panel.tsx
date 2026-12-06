import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { db } from '../crm/db';
import { funnelOf } from '../crm/funnel';
import { leadAccess } from '../crm/ownership';
import { addTag, ensureLead, listLeads, listQuickReplies, removeTag, setStage, upsertLead } from '../crm/repo';
import { collectHwRaw } from '../license/hwid';
import { computeStatus, type LicStatus } from '../license/status';
import { logger } from '../shared/logger';
import { isIndividualChat } from '../shared/ids';
import { resolveActiveLead } from './activeLead';
import { sendRuntime, type ChatSummary } from '../shared/messages';
import { getSettings, saveSettings } from '../shared/settings';
import type { Lead, QuickReply, Role } from '../shared/types';
import type { Access } from '../sync/membership';
import { markProvisional, type SyncClient, type SyncResult, type SyncStatus } from '../sync/client';
import type { FolderLike } from '../sync/folder';
import type { GroupState } from '../sync/protocol';
import { Button } from '../ui/components/Button';
import { applyPalette, nextPalette, type PaletteName } from '../ui/theme';
import { ChatList } from './ChatList';
import { LeadCard, type LeadActions } from './LeadCard';
import { BlockedScreen, LicenseBanner } from './LicenseBanner';
import { QuickReplies } from './QuickReplies';
import { Suggestions } from './Suggestions';
import { isAiUnlocked, onAiLockChange, unlockAi } from './aiKey';
import { distributeLocal, startBot } from './bot';
import { createFollowupScheduler, followupInbound } from '../followup/scheduler';
import { groupFunnel, loadCampaigns, loadStageRules } from '../followup/store';

/** O agendador de follow-up confere a fila a cada minuto. */
export const FOLLOWUP_TICK_MS = 60_000;
import { useWa } from './useWa';
import { BotLead, Transfer } from './LeadTools';
import { loadPanelOpen, postLayout, savePanelOpen } from './layout';
import { Rail, SECTIONS, type RailAlert, type Section } from './Rail';
import { TopBar } from './TopBar';
import { Notes } from './Notes';


export async function readLicense(): Promise<LicStatus> {
  const got = await chrome.storage.local.get(['license', 'trialStart', 'lastSeen']);
  const status = await computeStatus({
    license: (got.license as string | undefined) ?? null,
    trialStart: (got.trialStart as string | undefined) ?? null,
    lastSeen: (got.lastSeen as string | undefined) ?? null,
    machineRaw: await collectHwRaw(),
    now: new Date(),
  });
  await chrome.storage.local.set({ lastSeen: status.lastSeen });
  return status;
}

export interface SyncView { state: GroupState | null; status: SyncStatus | null; result: SyncResult | null }

/** Sincronização iniciada em main.tsx. `client` null: PC ainda sem papel (onboarding incompleto). */
export interface PanelSync {
  role: Role | null;
  pcId: string;
  sellerId: string | null;
  client: SyncClient | null;
  /** Pasta de trabalho salva (para as sugestões de resposta); ausente = sem pasta. */
  folder?: () => Promise<FolderLike | null>;
  get(): SyncView;
  subscribe(fn: () => void): () => void;
  /** Some com o aviso do último pedido recusado. */
  dismissResult(): void;
}

export const NOT_REGISTERED = 'Este computador ainda não foi cadastrado pelo gerente.';

function folderText(status: SyncStatus): string {
  const pend = status.pendingLocal > 0 ? ` (${status.pendingLocal} pendente${status.pendingLocal > 1 ? 's' : ''})` : '';
  return {
    ok: 'Pasta de trabalho conectada.',
    sem_pasta: 'Sem pasta de trabalho: tudo fica só neste computador.',
    offline: `Pasta de trabalho fora do alcance. As alterações ficam guardadas aqui e são enviadas quando ela voltar${pend}.`,
    sem_permissao: `O navegador precisa de nova permissão para a pasta de trabalho${pend}.`,
  }[status.folder];
}
const MANAGER_OFFLINE = 'Gerente offline — bot pausado. Contatos novos aparecem como “sem responsável”.';
const ABSENT = 'Você está ausente: não recebe contatos novos.';

/** Avisos que aparecem dentro da gaveta e precisam de um marcador na faixa quando ela está recolhida. */
export function panelAlert(i: {
  role: Role | null; license: LicStatus | null; sync: SyncView | null; absent: boolean;
}): RailAlert | null {
  const msgs: string[] = [];
  // Licença bloqueada não aparece aqui: o painel inteiro vira a tela de licença (BlockedScreen).
  if (i.license?.alert) msgs.push(i.license.message);
  const st = i.sync?.status;
  if (st && (st.folder === 'offline' || st.folder === 'sem_permissao')) msgs.push(folderText(st));
  if (st && i.role === 'vendedor' && st.folder === 'ok' && !st.managerOnline) msgs.push(MANAGER_OFFLINE);
  if (i.sync?.result && !i.sync.result.ok) msgs.push(i.sync.result.message);
  if (i.absent) msgs.push(ABSENT);
  return msgs.length ? { messages: msgs } : null;
}

function SyncBar({ role, status, result, onReconnect, onDismiss }: {
  role: Role | null; status: SyncStatus | null; result: SyncResult | null; onReconnect: () => void; onDismiss: () => void;
}) {
  if (!status) return null;
  const text = folderText(status);
  return (
    <div role="status" className="space-y-1 border-b border-gray-200 px-3 py-1 text-xs text-gray-600">
      <div className="flex items-center gap-2">
        <span className="flex-1">{text}</span>
        {status.folder === 'sem_permissao' && <Button variant="ghost" onClick={onReconnect}>Reconectar pasta</Button>}
      </div>
      {role === 'vendedor' && status.folder === 'ok' && !status.managerOnline && (
        <p className="font-semibold text-amber-700">{MANAGER_OFFLINE}</p>
      )}
      {result && !result.ok && (
        <p className="flex items-center gap-2 text-red-700">
          <span className="flex-1">{result.message}</span>
          <Button variant="ghost" onClick={onDismiss}>Fechar</Button>
        </p>
      )}
    </div>
  );
}

const WAITING: Access = { ok: false, reason: 'aguardando_aprovacao', message: 'Conectando ao grupo… aguarde alguns segundos.' };

const ACCESS_TITLES = {
  aguardando_aprovacao: 'Conectando ao grupo',
  grupo_cheio: 'Grupo completo',
  numero_diferente: 'Número diferente do da empresa',
  sem_whatsapp: 'Entre no WhatsApp Web',
  removido: 'Computador removido',
  gerente_ativo: 'Outro gerente ativo',
} as const;

/** Tela única quando o PC não pode usar o AtendeAI (sem vaga no grupo ou WhatsApp com outro número). */
function AccessScreen({ access, canSwap, onConfirm, onCancel, onRejoin }: {
  access: Extract<Access, { ok: false }>; canSwap: boolean; onConfirm: () => void; onCancel: () => void; onRejoin: () => void;
}) {
  const swap = canSwap && access.reason === 'numero_diferente';
  return (
    <div role="alert" className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-lg font-semibold">{swap ? 'Trocar o número da empresa?' : ACCESS_TITLES[access.reason]}</h1>
      <p className="text-sm text-gray-600">{access.message}</p>
      {access.reason === 'removido' && <Button onClick={onRejoin}>Pedir para entrar de novo</Button>}
      {swap && (
        <div className="flex gap-2">
          <Button onClick={onConfirm}>Confirmar</Button>
          <Button variant="ghost" onClick={onCancel}>Cancelar</Button>
        </div>
      )}
    </div>
  );
}

const version = () => {
  try { return chrome.runtime.getManifest().version; } catch { return '1.0.0'; }
};

export function Panel({ sync }: { sync: PanelSync }) {
  const wa = useWa();
  const view = useSyncExternalStore(sync.subscribe, sync.get);
  const syncRef = useRef(view);
  syncRef.current = view;
  const { role } = sync;
  const sellers = useMemo(() => view.state?.sellers ?? [], [view.state]);
  const funnel = useMemo(() => funnelOf(view.state), [view.state]);
  const me = sellers.find((x) => x.id === sync.sellerId) ?? sellers.find((x) => x.pcId === sync.pcId) ?? null;
  // Gaveta aberta numa seção (abre em Lead) ou recolhida (null): só a faixa de ícones fica visível.
  const [section, setSection] = useState<Section | null>('lead');
  const touched = useRef(false);
  const [botEnabled, setBotEnabled] = useState(false);
  const [sugCount, setSugCount] = useState(0);
  const [palette, setPalette] = useState<PaletteName>('brisa');
  const [status, setStatus] = useState<LicStatus | null>(null);
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [replies, setReplies] = useState<QuickReply[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeLead, setActiveLead] = useState<Lead | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [swapDismissed, setSwapDismissed] = useState(false);
  const [aiProvider, setAiProvider] = useState<'anthropic' | 'openai' | null>(null);
  const [aiPin, setAiPin] = useState('');
  const [aiError, setAiError] = useState('');
  const aiUnlocked = useSyncExternalStore(onAiLockChange, isAiUnlocked);
  // Com sincronização, o acesso só vale depois do primeiro status (nada de bot ou leads antes de conferir).
  const access: Access = view.status ? (view.status.access ?? { ok: true }) : (sync.client ? WAITING : { ok: true });
  const accessKey = access.ok ? '' : access.message;
  useEffect(() => { setSwapDismissed(false); }, [accessKey]);
  const accessRef = useRef(access);
  accessRef.current = access;
  const meRef = useRef(me);
  meRef.current = me;
  /** Conversas vistas pelo WhatsApp Web (wa:listChats): o follow-up confere a última atividade antes de enviar. */
  const chatsRef = useRef(new Map<string, ChatSummary>());
  /** A primeira lista de conversas já chegou (a defesa por atividade da conversa vale desde o primeiro envio). */
  const chatsSeen = useRef(false);
  /** O WhatsApp Web já respondeu (pronto para enviar). */
  const waReady = useRef(false);

  const statusRef = useRef<LicStatus | null>(null);
  statusRef.current = status;

  const reloadLeads = useCallback(() => { void listLeads().then(setLeads); }, []);
  const reloadReplies = useCallback(() => { void listQuickReplies().then(setReplies); }, []);

  useEffect(() => {
    void getSettings().then((st) => { setPalette(st.palette); applyPalette(st.palette); setAiProvider(st.ai.provider); setBotEnabled(st.botEnabled); });
    // Recolhido da última vez: começa recolhido (a menos que a pessoa já tenha mexido).
    void loadPanelOpen().then((open) => { if (open === false && !touched.current) setSection(null); });
    reloadLeads();
    reloadReplies();
  }, [reloadLeads, reloadReplies]);

  // Estado novo do grupo já foi espelhado no banco local: recarrega a lista.
  useEffect(() => { if (view.state) reloadLeads(); }, [view.state, reloadLeads]);

  // Licença: ao abrir, a cada 5 minutos e ao voltar para a janela.
  useEffect(() => {
    const check = () => { readLicense().then(setStatus).catch((e) => logger.error('Falha ao verificar a licença', { error: String(e) })); };
    check();
    const id = setInterval(check, 5 * 60_000);
    window.addEventListener('focus', check);
    return () => { clearInterval(id); window.removeEventListener('focus', check); };
  }, []);

  // Conversas e eventos da página.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const off = wa.onEvent((e) => {
      if (e.t === 'wa:ready' || e.t === 'wa:me' || e.t === 'wa:chats') waReady.current = true;
      if (e.t === 'wa:me') sync.client?.setWaNumber(e.number);
      else if (e.t === 'wa:chats') { chatsRef.current = new Map(e.chats.map((c) => [c.chatId, c])); chatsSeen.current = true; setChats(e.chats); }
      else if (e.t === 'wa:ready') void wa.send({ t: 'wa:listChats' });
      else if (e.t === 'wa:message') {
        // Contingência: gerente offline, contato sem dono fica visível para a fila como provisório.
        const st = syncRef.current.status;
        const m = e.msg;
        if (role === 'vendedor' && st?.folder === 'ok' && !st.managerOnline && !m.fromMe && isIndividualChat(m.chatId)) {
          void markProvisional(m.chatId, m.senderName).then(reloadLeads);
        }
        // Vendedor: resposta do cliente para o follow-up deste PC; palavra de saída vira "não automatizar" (no gerente, o runner faz isso).
        if (role === 'vendedor' && accessRef.current.ok && sync.client) {
          const c = sync.client;
          void followupInbound(m, { db, now: () => new Date(), request: (r) => c.request(r), rules: () => loadStageRules() })
            .catch((err) => logger.error('Falha ao registrar resposta do follow-up', { error: String(err) }));
        }
        clearTimeout(timer);
        timer = setTimeout(() => void wa.send({ t: 'wa:listChats' }), 1500);
      }
    });
    void wa.send({ t: 'wa:listChats' });
    return () => { off(); clearTimeout(timer); };
  }, [wa, role, sync.client, reloadLeads]);

  // Bot: só no PC do gerente (no vendedor ele nunca liga). Com pasta, distribui pela sincronização.
  useEffect(() => {
    if (role !== 'gerente') return;
    const distribute = (leadId: string, reason: string, opts?: { onlyUnowned?: boolean }) => {
      const st = syncRef.current.status;
      return sync.client && st?.folder !== 'sem_pasta' ? sync.client.distribute(leadId, reason, opts) : distributeLocal(leadId, reason, opts);
    };
    // Pausa também enquanto o PC estiver sem acesso (número diferente do da empresa).
    return startBot(wa, () => !statusRef.current || statusRef.current.blocked || !accessRef.current.ok, { distribute });
  }, [wa, role, sync]);

  // Follow-up: em todos os PCs (o envio sai do PC do dono), só com licença válida, acesso ao grupo, WhatsApp pronto e a lista de conversas já lida.
  useEffect(() => {
    if (!role) return;
    const sched = createFollowupScheduler({
      bridge: wa, db, getCampaigns: () => loadCampaigns(),
      cap: async () => syncRef.current.state?.followupMaxPerHour,
      funnel: async () => syncRef.current.state ?? await groupFunnel(),
      me: () => ({ sellerId: meRef.current?.id ?? sync.sellerId, role }),
      now: () => new Date(), random: Math.random, delay: (ms) => new Promise((r) => setTimeout(r, ms)),
      request: (r) => (sync.client ? sync.client.request(r) : Promise.resolve('')),
      changed: () => { void sync.client?.tick(); },
      chat: (chatId) => chatsRef.current.get(chatId),
    });
    const run = () => {
      const lic = statusRef.current;
      if (lic && !lic.blocked && accessRef.current.ok && waReady.current && chatsSeen.current) void sched.tick();
    };
    const id = setInterval(run, FOLLOWUP_TICK_MS);
    return () => clearInterval(id);
  }, [wa, role, sync]);

  // O WhatsApp Web não avisa quando a conversa muda; consultamos de tempos em tempos.
  useEffect(() => {
    let alive = true;
    const poll = async () => {
      const r = await wa.send({ t: 'wa:activeChat' });
      if (alive && r.ok) setActiveChatId(r.chatId ?? null);
    };
    void poll();
    const id = setInterval(() => void poll(), 2000);
    return () => { alive = false; clearInterval(id); };
  }, [wa]);

  const loadActiveLead = useCallback(async () => {
    const name = chats.find((c) => c.chatId === activeChatId)?.name ?? '';
    setActiveLead(await resolveActiveLead(activeChatId, name));
  }, [activeChatId, chats]);
  useEffect(() => { void loadActiveLead(); }, [loadActiveLead]);

  // Vendedor: etapa e etiquetas mudam na hora aqui e viram pedido ao gerente. Gerente: grava e sincroniza já.
  const actions = useMemo<LeadActions>(() => {
    const c = sync.client;
    if (role !== 'vendedor') {
      const after = async (p: Promise<void>) => { await p; void c?.tick(); };
      return {
        setStage: (id, st) => after(setStage(id, st)),
        addTag: (id, t) => after(addTag(id, t)),
        removeTag: (id, t) => after(removeTag(id, t)),
      };
    }
    const ask = (r: Parameters<SyncClient['request']>[0]) => { void c?.request(r); };
    return {
      setStage: async (id, st) => { await setStage(id, st); ask({ kind: 'etapa', leadId: id, stage: st }); },
      addTag: async (id, t) => {
        const tag = t.trim();
        if (!tag) return;
        await addTag(id, tag);
        ask({ kind: 'etiqueta', leadId: id, tag, add: true });
      },
      removeTag: async (id, t) => { await removeTag(id, t); ask({ kind: 'etiqueta', leadId: id, tag: t, add: false }); },
    };
  }, [role, sync]);

  const leadById = useMemo(() => new Map(leads.map((l) => [l.id, l])), [leads]);
  const canSee = (chatId: string) => leadAccess(leadById.get(chatId), role, me) !== null;
  const visibleLeads = leads.filter((l) => canSee(l.id));

  /** Pegar contato sem dono. Gerente offline ou contato que ele ainda não conhece: fica provisório até ele confirmar. */
  const take = async (chatId: string, name: string) => {
    if (!me || !sync.client) { setNotice(NOT_REGISTERED); return; }
    setNotice(null);
    const { state, status } = syncRef.current;
    const provisional = !status?.managerOnline || !state || !Object.hasOwn(state.leads, chatId);
    await ensureLead(chatId, name);
    await upsertLead({ id: chatId, ownerId: me.id, provisional });
    void sync.client.request({ kind: provisional ? 'provisorio' : 'pegar', leadId: chatId });
    void loadActiveLead();
    reloadLeads();
  };

  // Vendedor sem cadastro no grupo não vê nem pega contatos: avisa em vez de mostrar uma tela vazia.
  const shownNotice = notice ?? (role === 'vendedor' && !me ? NOT_REGISTERED : null);
  useEffect(() => { setNotice(null); }, [activeChatId]);

  // Tela de bloqueio (licença ou grupo) precisa da largura cheia; fora isso, a gaveta manda.
  const fullWidth = section !== null || !!status?.blocked || !access.ok;
  useEffect(() => { postLayout(fullWidth); }, [fullWidth]);

  const pick = (next: Section | null) => {
    touched.current = true;
    setSection(next);
    void savePanelOpen(next !== null);
  };

  const toggleBot = async (on: boolean) => {
    setBotEnabled(on);
    await saveSettings({ botEnabled: on });
  };

  const togglePalette = async () => {
    const next = nextPalette(palette);
    setPalette(next);
    applyPalette(next);
    await saveSettings({ palette: next });
  };

  if (status?.blocked) {
    return <BlockedScreen status={status} onOpen={() => void sendRuntime({ t: 'app:open', page: 'licenca' })} />;
  }

  if (!access.ok) {
    return (
      <AccessScreen access={access} canSwap={role === 'gerente' && !swapDismissed}
        onConfirm={() => { void sync.client?.confirmCompanyNumber(); }} onCancel={() => setSwapDismissed(true)}
        onRejoin={() => { void sync.client?.requestRejoin(); }} />
    );
  }

  const chatName = chats.find((c) => c.chatId === activeChatId)?.name ?? '';
  const individual = !!activeChatId && isIndividualChat(activeChatId);
  const activeAccess = leadAccess(activeLead, role, me);
  const owner = activeLead?.ownerId ? sellers.find((x) => x.id === activeLead.ownerId) ?? null : null;
  const onLeadChanged = () => { void loadActiveLead(); reloadLeads(); };
  const noChat = <p className="p-6 text-center text-sm text-gray-500">Abra uma conversa no WhatsApp para ver o contato.</p>;
  const forChat = (body: () => ReactNode) => {
    if (!individual || !activeChatId) return noChat;
    if (activeAccess === null) return <p className="p-6 text-center text-sm text-gray-500">Este contato é atendido por outro vendedor.</p>;
    return body();
  };
  const title = SECTIONS.find((x) => x.id === section)?.label ?? '';

  return (
    <div className="flex h-screen">
      {/* Recolhida, a gaveta só some da tela (as Sugestões seguem conferindo); a classe `hidden` vence o `flex` do Tailwind. */}
      <div hidden={section === null} className={`${section === null ? 'hidden' : 'flex'} min-w-0 flex-1 flex-col`}>
        <TopBar role={role} status={status} palette={palette} onPalette={() => void togglePalette()}
          botEnabled={botEnabled} onBot={(on) => void toggleBot(on)}
          onSettings={() => void sendRuntime({ t: 'app:open', page: role ? 'dashboard' : 'inicio' })}>
          {role === 'vendedor' && me && sync.client && (
            <Button variant="ghost" aria-pressed={me.absent} onClick={() => { void sync.client?.request({ kind: 'ausente', value: !me.absent }); }}>{me.absent ? 'Voltei' : 'Estou ausente'}</Button>
          )}
        </TopBar>
        {status && <LicenseBanner status={status} />}
        {role === 'gerente' && aiProvider && !aiUnlocked && (
          <form className="flex items-center gap-2 border-b border-gray-200 px-3 py-1 text-xs"
            onSubmit={(e) => { e.preventDefault(); unlockAi(aiPin).then(() => { setAiPin(''); setAiError(''); }, (err: Error) => setAiError(err.message)); }}>
            <label htmlFor="aa-ai-pin" className="font-medium">Desbloquear IA</label>
            <input id="aa-ai-pin" type="password" autoComplete="off" className="w-24 rounded-md border border-gray-300 px-2 py-1" placeholder="PIN"
              value={aiPin} onChange={(e) => setAiPin(e.target.value)} />
            <Button type="submit" variant="ghost" disabled={!aiPin}>Liberar</Button>
            {aiError && <span role="alert" className="text-red-700">{aiError}</span>}
          </form>
        )}
        {role === 'vendedor' && me?.absent && (
          <p className="border-b border-gray-200 px-3 py-1 text-xs font-semibold text-amber-700">{ABSENT}</p>
        )}
        {sync.client && (
          <SyncBar role={role} status={view.status} result={view.result} onDismiss={sync.dismissResult}
            onReconnect={() => void sendRuntime({ t: 'app:open', page: 'config' })} />
        )}
        <div className="flex items-center justify-between border-b border-gray-200 px-3 py-1">
          <h2 className="text-sm font-semibold">{title}</h2>
          <Button variant="ghost" onClick={() => pick(null)} title="Recolher o painel">Recolher</Button>
        </div>
        <main className="flex-1 overflow-auto">
          {section === 'lead' && (
            <section aria-label="Lead">
              {shownNotice && <p role="alert" className="px-3 pt-3 text-xs text-red-700">{shownNotice}</p>}
              {individual && activeChatId
                ? <LeadCard key={activeChatId} chatId={activeChatId} name={chatName}
                    lead={activeLead} onChanged={onLeadChanged} owner={owner} notes={false}
                    access={activeAccess} actions={actions} funnel={funnel}
                    onTake={() => void take(activeChatId, chatName)} />
                : noChat}
            </section>
          )}
          {section === 'respostas' && (
            <div>
              <QuickReplies wa={wa} chatId={activeChatId} list={replies} onChanged={reloadReplies}
                suggest={role === 'gerente' && sync.folder ? { sellers: sellers.filter((x) => x.id !== me?.id), folder: sync.folder } : undefined} />
            </div>
          )}
          {section === 'notas' && (
            <section aria-label="Anotações" className="p-3">
              {forChat(() => (
                <Notes key={activeChatId} leadId={activeLead?.id ?? null}
                  ensure={async () => { const l = await ensureLead(activeChatId!, chatName); onLeadChanged(); return l.id; }} />
              ))}
            </section>
          )}
          {section === 'transferir' && (
            <section aria-label="Transferir" className="p-3">
              {forChat(() => (
                <Transfer key={activeChatId} chatId={activeChatId!} name={chatName} lead={activeLead} role={role} client={sync.client}
                  me={me} sellers={sellers} onChanged={onLeadChanged} />
              ))}
            </section>
          )}
          {section === 'bot' && (
            <section aria-label="Bot neste lead" className="p-3">
              {forChat(() => (
                <BotLead key={activeChatId} chatId={activeChatId!} name={chatName} lead={activeLead} role={role} client={sync.client}
                  access={activeAccess} onChanged={onLeadChanged} />
              ))}
            </section>
          )}
          {/* Sempre montada (escondida fora da gaveta): continua conferindo sugestões novas e mostra o número no ícone. */}
          <section aria-label="Sugestões" hidden={section !== 'sugestoes'} className="p-3">
            {me && sync.folder
              ? <Suggestions folder={sync.folder} sellerId={me.id} pcId={sync.pcId} onAccepted={reloadReplies} onCount={setSugCount}
                  empty="Nenhuma sugestão do gerente no momento." />
              : <p className="text-sm text-gray-500">As sugestões do gerente aparecem aqui quando a pasta de trabalho do grupo estiver conectada.</p>}
          </section>
          {section === 'conversas' && (
            <ChatList chats={chats.filter((c) => isIndividualChat(c.chatId) && canSee(c.chatId))} leads={visibleLeads} sellers={sellers} activeChatId={activeChatId} funnel={funnel}
              onOpen={(chatId) => { void wa.send({ t: 'wa:openChat', chatId }); }} />
          )}
        </main>
        <footer className="border-t border-gray-200 px-3 py-1 text-center text-xs text-gray-500">AtendeAI v{version()} · por Lucas Mendonça</footer>
      </div>
      <Rail active={section} onPick={(s) => pick(section === s ? null : s)} badges={{ sugestoes: sugCount }}
        alert={panelAlert({ role, license: status, sync: sync.client ? view : null, absent: role === 'vendedor' && !!me?.absent })}
        onAlert={() => pick(section ?? 'lead')} />
    </div>
  );
}
