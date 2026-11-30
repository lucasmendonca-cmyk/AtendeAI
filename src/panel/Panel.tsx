import { useCallback, useEffect, useRef, useState } from 'react';
import { db } from '../crm/db';
import { listLeads, listQuickReplies } from '../crm/repo';
import { collectHwRaw } from '../license/hwid';
import { computeStatus, type LicStatus } from '../license/status';
import { logger } from '../shared/logger';
import { isIndividualChat } from '../shared/ids';
import { resolveActiveLead } from './activeLead';
import { sendRuntime, type ChatSummary } from '../shared/messages';
import type { Lead, QuickReply, Seller, Settings } from '../shared/types';
import { Button } from '../ui/components/Button';
import { PALETTE_LABELS, applyPalette, nextPalette, type PaletteName } from '../ui/theme';
import { ChatList } from './ChatList';
import { LeadCard } from './LeadCard';
import { BlockedScreen, LicenseBanner } from './LicenseBanner';
import { QuickReplies } from './QuickReplies';
import { startBot } from './bot';
import { useWa } from './useWa';

type Tab = 'conversas' | 'contato' | 'respostas';
const TABS: { id: Tab; label: string }[] = [
  { id: 'conversas', label: 'Conversas' }, { id: 'contato', label: 'Contato' }, { id: 'respostas', label: 'Respostas' },
];

/** Configurações completas vêm em outra tarefa; aqui só a paleta, isolada nestas duas funções. */
async function readPalette(): Promise<PaletteName> {
  const row = await db.kv.get('settings');
  return (row?.value as Partial<Settings> | undefined)?.palette ?? 'brisa';
}
async function writePalette(palette: PaletteName): Promise<void> {
  const row = await db.kv.get('settings');
  await db.kv.put({ key: 'settings', value: { ...((row?.value as object) ?? {}), palette } });
}

async function readLicense(): Promise<LicStatus> {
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

const version = () => {
  try { return chrome.runtime.getManifest().version; } catch { return '1.0.0'; }
};

export function Panel() {
  const wa = useWa();
  const [tab, setTab] = useState<Tab>('conversas');
  const [palette, setPalette] = useState<PaletteName>('brisa');
  const [status, setStatus] = useState<LicStatus | null>(null);
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [sellers] = useState<Seller[]>([]); // cadastro de vendedores chega com as configurações
  const [replies, setReplies] = useState<QuickReply[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeLead, setActiveLead] = useState<Lead | null>(null);

  const statusRef = useRef<LicStatus | null>(null);
  statusRef.current = status;

  const reloadLeads = useCallback(() => { void listLeads().then(setLeads); }, []);
  const reloadReplies = useCallback(() => { void listQuickReplies().then(setReplies); }, []);

  useEffect(() => {
    void readPalette().then((p) => { setPalette(p); applyPalette(p); });
    reloadLeads();
    reloadReplies();
  }, [reloadLeads, reloadReplies]);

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
      if (e.t === 'wa:chats') setChats(e.chats);
      else if (e.t === 'wa:ready') void wa.send({ t: 'wa:listChats' });
      else if (e.t === 'wa:message') {
        clearTimeout(timer);
        timer = setTimeout(() => void wa.send({ t: 'wa:listChats' }), 1500);
      }
    });
    void wa.send({ t: 'wa:listChats' });
    return () => { off(); clearTimeout(timer); };
  }, [wa]);

  // Bot: só no PC do gerente.
  useEffect(() => {
    let alive = true;
    let stop: (() => void) | undefined;
    void chrome.storage.local.get('role').then(({ role }) => {
      if (alive && role === 'gerente') stop = startBot(wa, () => !statusRef.current || statusRef.current.blocked);
    });
    return () => { alive = false; stop?.(); };
  }, [wa]);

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

  const togglePalette = async () => {
    const next = nextPalette(palette);
    setPalette(next);
    applyPalette(next);
    await writePalette(next);
  };

  if (status?.blocked) {
    return <BlockedScreen status={status} onOpen={() => void sendRuntime({ t: 'app:open', page: 'licenca' })} />;
  }

  return (
    <div className="flex h-screen flex-col">
      <header className="flex items-center justify-between bg-primary px-3 py-2 text-white">
        <strong>AtendeAI</strong>
        <Button variant="ghost" onClick={() => void togglePalette()} title="Trocar as cores">Cores: {PALETTE_LABELS[palette]}</Button>
      </header>
      {status && <LicenseBanner status={status} />}
      <nav className="flex border-b border-gray-200" aria-label="Seções">
        {TABS.map((t) => (
          <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => setTab(t.id)}
            className={`flex-1 px-2 py-2 text-sm ${tab === t.id ? 'border-b-2 border-primary font-semibold' : 'text-gray-500'}`}>{t.label}</button>
        ))}
      </nav>
      <main className="flex-1 overflow-auto">
        {tab === 'conversas' && (
          <ChatList chats={chats.filter((c) => isIndividualChat(c.chatId))} leads={leads} sellers={sellers} activeChatId={activeChatId}
            onOpen={(chatId) => { void wa.send({ t: 'wa:openChat', chatId }); }} />
        )}
        {tab === 'contato' && (activeChatId && isIndividualChat(activeChatId)
          ? <LeadCard key={activeChatId} chatId={activeChatId} name={chats.find((c) => c.chatId === activeChatId)?.name ?? ''}
              lead={activeLead} onChanged={() => { void loadActiveLead(); reloadLeads(); }} />
          : <p className="p-6 text-center text-sm text-gray-500">Abra uma conversa no WhatsApp para ver o contato.</p>)}
        {tab === 'respostas' && <QuickReplies wa={wa} chatId={activeChatId} list={replies} onChanged={reloadReplies} />}
      </main>
      <footer className="border-t border-gray-200 px-3 py-1 text-center text-xs text-gray-500">AtendeAI v{version()} · por Lucas Mendonça</footer>
    </div>
  );
}
