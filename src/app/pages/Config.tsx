// Configurações. Cada PC guarda as suas (db.kv 'settings'). Só o PC do gerente roda o bot, então horário, mensagem de ausência,
// retorno, consentimento e IA só aparecem para o gerente: no vendedor valeriam para nada. Vendedor vê paleta, "Estou ausente" e sincronização.
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { db } from '../../crm/db';
import { callAi, type AiProvider } from '../../flow/ai';
import { newId } from '../../shared/ids';
import {
  AI_HOSTS, SYNC_DRIVE_MS, SYNC_LAN_MS, getSettings, hoursError, loadAiKey, saveAiKey, saveSettings,
} from '../../shared/settings';
import type { Role, Settings, WeekHours } from '../../shared/types';
import { enqueueRequest } from '../../sync/client';
import { fsFolder, getSavedFolder, pickFolder, reconnectFolder, saveFolder } from '../../sync/folder';
import { initFolder, readCompany } from '../../sync/protocol';
import { Button } from '../../ui/components/Button';
import { Modal } from '../../ui/components/Modal';
import { REPAIR_CONFIRM, REPAIR_DENIED, REPAIR_DONE, REPAIR_FAILED, REPAIR_MANUAL, repairWhatsApp } from '../repairWa';
import { PALETTES, PALETTE_LABELS, PALETTE_ORDER, applyPalette, type PaletteName } from '../../ui/theme';

export const RISK_BLOCK = 'Automação não oficial pode levar ao bloqueio do número pelo WhatsApp. Para alto volume, use a API Oficial.';
export const STORE_CONTENT_LABEL = 'Guardar o texto das conversas neste PC';
export const AI_TEST_FAIL = 'Não funcionou. Confira a chave e a conexão.';
export const NOT_REGISTERED = 'Este computador ainda não foi cadastrado pelo gerente.';

const DAYS: { day: number; label: string }[] = [
  { day: 1, label: 'Segunda' }, { day: 2, label: 'Terça' }, { day: 3, label: 'Quarta' }, { day: 4, label: 'Quinta' },
  { day: 5, label: 'Sexta' }, { day: 6, label: 'Sábado' }, { day: 0, label: 'Domingo' },
];
const PROVIDERS: { id: AiProvider; label: string }[] = [{ id: 'anthropic', label: 'Claude' }, { id: 'openai', label: 'OpenAI' }];

type Msg = { kind: 'ok' | 'erro'; text: string } | null;
const Note = ({ msg }: { msg: Msg }) => msg && <p role={msg.kind === 'erro' ? 'alert' : 'status'} className={`text-sm ${msg.kind === 'erro' ? 'text-red-700' : 'text-green-700'}`}>{msg.text}</p>;
const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section aria-label={title} className="space-y-3 rounded-md border border-gray-200 p-4"><h2 className="text-base font-semibold">{title}</h2>{children}</section>
);
const inputCls = 'rounded-md border border-gray-300 p-2 text-sm';

async function askHost(provider: AiProvider): Promise<boolean> {
  try { return await chrome.permissions.request({ origins: [AI_HOSTS[provider]] }); } catch { return false; }
}

function Paleta({ value, onChange }: { value: PaletteName; onChange: (p: PaletteName) => void }) {
  return (
    <Section title="Cores">
      <div className="flex gap-2" role="group" aria-label="Cores">
        {PALETTE_ORDER.map((p) => (
          <Button key={p} variant={p === value ? 'primary' : 'ghost'} aria-pressed={p === value} onClick={() => onChange(p)}>
            <span className="mr-1 inline-block h-3 w-3 rounded-full align-middle" style={{ background: PALETTES[p].primary }} />{PALETTE_LABELS[p]}
          </Button>
        ))}
      </div>
    </Section>
  );
}

function Sincronizacao({ value, onChange }: { value: number; onChange: (ms: number) => void }) {
  const drive = value >= SYNC_DRIVE_MS;
  return (
    <Section title="Sincronização">
      <label htmlFor="aa-sync" className="block text-sm font-medium">Onde fica a pasta de trabalho</label>
      <select id="aa-sync" className={inputCls} value={drive ? 'drive' : 'rede'} onChange={(e) => onChange(e.target.value === 'drive' ? SYNC_DRIVE_MS : SYNC_LAN_MS)}>
        <option value="rede">Rede local (3 s)</option>
        <option value="drive">Google Drive (15 s)</option>
      </select>
      <p className="text-xs text-gray-600">Vale na próxima vez que o WhatsApp Web for aberto.</p>
    </Section>
  );
}

function Ausente() {
  const [state, setState] = useState<{ me: boolean; absent: boolean } | null>(null);
  const [msg, setMsg] = useState<Msg>(null);
  useEffect(() => {
    (async () => {
      const [s, g] = await Promise.all([getSettings(), db.kv.get('group')]);
      const me = ((g?.value as { sellers?: { id: string; absent: boolean }[] } | undefined)?.sellers ?? []).find((x) => x.id === s.sellerId);
      setState({ me: !!me, absent: !!me?.absent });
    })().catch(() => setState({ me: false, absent: false }));
  }, []);
  if (!state) return null;
  async function toggle() {
    const value = !state!.absent;
    await enqueueRequest(db, { kind: 'ausente', value }, new Date().toISOString());
    setState({ me: true, absent: value });
    setMsg({ kind: 'ok', text: 'Pedido enviado ao gerente. Ele chega assim que o WhatsApp Web estiver aberto.' });
  }
  return (
    <Section title="Ausência">
      {!state.me ? <p className="text-sm text-gray-600">{NOT_REGISTERED}</p> : (
        <>
          <p className="text-sm text-gray-600">{state.absent ? 'Você está ausente: não recebe contatos novos.' : 'Você está disponível.'}</p>
          <Button variant="ghost" aria-pressed={state.absent} onClick={() => void toggle()}>{state.absent ? 'Voltei' : 'Estou ausente'}</Button>
        </>
      )}
      <Note msg={msg} />
    </Section>
  );
}

function Pasta({ role }: { role: Role | null }) {
  const [info, setInfo] = useState<{ name: string; granted: boolean } | null | undefined>(undefined);
  const [company, setCompany] = useState('');
  const [msg, setMsg] = useState<Msg>(null);
  const refresh = useCallback(async () => {
    const saved = await getSavedFolder().catch(() => null);
    setInfo(saved ? { name: saved.handle.name, granted: saved.permission === 'granted' } : null);
    return saved;
  }, []);
  useEffect(() => {
    void refresh().then(async (saved) => {
      if (saved?.permission !== 'granted') return;
      const name = await readCompany(fsFolder(saved.handle)).catch(() => null);
      if (name) setCompany((c) => c || name);
    });
  }, [refresh]);

  async function reconnect() {
    setMsg(null);
    try {
      if (await reconnectFolder()) setMsg({ kind: 'ok', text: 'Pasta reconectada.' });
      else setMsg({ kind: 'erro', text: 'O navegador não liberou a pasta. Tente de novo.' });
    } catch { setMsg({ kind: 'erro', text: 'Não foi possível reconectar a pasta.' }); }
    await refresh();
  }
  async function change() {
    setMsg(null);
    if (role === 'gerente' && !company.trim()) { setMsg({ kind: 'erro', text: 'Informe o nome da empresa.' }); return; }
    try {
      const handle = await pickFolder();
      const f = fsFolder(handle);
      const saved = (await chrome.storage.local.get('pcId')).pcId as string | undefined;
      const pcId = saved ?? newId();
      if (role === 'gerente') await initFolder(f, company.trim(), pcId);
      else if (await f.readText('atendeai.json') === null) throw new Error('Esta pasta ainda não foi preparada pelo gerente.');
      await chrome.storage.local.set({ pcId });
      await saveFolder(handle);
      setMsg({ kind: 'ok', text: `Pasta conectada: ${handle.name}. Reabra o WhatsApp Web para aplicar.` });
      await refresh();
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return;
      setMsg({ kind: 'erro', text: (e as Error)?.message || 'Não foi possível usar esta pasta.' });
    }
  }
  return (
    <Section title="Pasta de trabalho">
      <p className="text-sm text-gray-600">
        {info === undefined ? 'Verificando…' : info === null ? 'Nenhuma pasta conectada.'
          : info.granted ? `Conectada: ${info.name}` : `Pasta ${info.name}: o navegador precisa de nova permissão.`}
      </p>
      {role === 'gerente' && (
        <>
          <label htmlFor="aa-cfg-company" className="block text-sm font-medium">Nome da empresa (para uma pasta nova)</label>
          <input id="aa-cfg-company" className={`w-full ${inputCls}`} value={company} onChange={(e) => setCompany(e.target.value)} />
        </>
      )}
      <div className="flex gap-2">
        {info && !info.granted && <Button onClick={() => void reconnect()}>Reconectar pasta</Button>}
        <Button variant="ghost" onClick={() => void change()}>{info ? 'Trocar pasta' : 'Escolher pasta'}</Button>
      </div>
      <Note msg={msg} />
    </Section>
  );
}

interface DayForm { closed: boolean; open: string; close: string }
const toForm = (h: WeekHours): Record<number, DayForm> =>
  Object.fromEntries(DAYS.map(({ day }) => { const v = h[day as 0]; return [day, v ? { closed: false, ...v } : { closed: true, open: '08:00', close: '18:00' }]; }));
const fromForm = (f: Record<number, DayForm>): WeekHours =>
  Object.fromEntries(DAYS.map(({ day }) => [day, f[day].closed ? null : { open: f[day].open, close: f[day].close }])) as WeekHours;

function Atendimento({ initial }: { initial: Settings }) {
  const [days, setDays] = useState(() => toForm(initial.hours));
  const [away, setAway] = useState(initial.awayMessage);
  const [retorno, setRetorno] = useState(String(initial.retornoDias));
  const [store, setStore] = useState(initial.storeContent);
  const [msg, setMsg] = useState<Msg>(null);
  const setDay = (day: number, p: Partial<DayForm>) => { setMsg(null); setDays((d) => ({ ...d, [day]: { ...d[day], ...p } })); };

  async function save() {
    const hours = fromForm(days);
    const err = hoursError(hours);
    if (err) { setMsg({ kind: 'erro', text: err }); return; }
    const r = Math.floor(Number(retorno));
    if (!Number.isFinite(r) || r < 1) { setMsg({ kind: 'erro', text: 'Informe um número de dias maior que zero.' }); return; }
    await saveSettings({ hours, awayMessage: away.trim() || initial.awayMessage, retornoDias: r, storeContent: store });
    setMsg({ kind: 'ok', text: 'Configurações salvas.' });
  }
  return (
    <Section title="Atendimento">
      <fieldset className="space-y-1">
        <legend className="text-sm font-medium">Horário de atendimento</legend>
        {DAYS.map(({ day, label }) => (
          <div key={day} className="flex items-center gap-2 text-sm">
            <span className="w-20">{label}</span>
            <input type="time" aria-label={`${label}: abre`} className={inputCls} disabled={days[day].closed} value={days[day].open} onChange={(e) => setDay(day, { open: e.target.value })} />
            <span>até</span>
            <input type="time" aria-label={`${label}: fecha`} className={inputCls} disabled={days[day].closed} value={days[day].close} onChange={(e) => setDay(day, { close: e.target.value })} />
            <label className="flex items-center gap-1"><input type="checkbox" aria-label={`${label}: fechado`} checked={days[day].closed} onChange={(e) => setDay(day, { closed: e.target.checked })} />Fechado</label>
          </div>
        ))}
      </fieldset>
      <label htmlFor="aa-away" className="block text-sm font-medium">Mensagem fora do horário</label>
      <textarea id="aa-away" rows={3} className={`w-full ${inputCls}`} value={away} onChange={(e) => { setMsg(null); setAway(e.target.value); }} />
      <label htmlFor="aa-retorno" className="block text-sm font-medium">Dias para o bot atender de novo quem volta</label>
      <input id="aa-retorno" type="number" min={1} className={`w-24 ${inputCls}`} value={retorno} onChange={(e) => { setMsg(null); setRetorno(e.target.value); }} />
      <div className="space-y-1">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={store} onChange={(e) => { setMsg(null); setStore(e.target.checked); }} />{STORE_CONTENT_LABEL}
        </label>
        <p className="text-xs text-gray-600">
          Por padrão o AtendeAI não guarda o que foi escrito nas conversas. Se você ligar esta opção, o texto das mensagens fica salvo só neste
          computador, e nunca é enviado para a pasta de trabalho. Pela LGPD, avise seus clientes e use esses dados só para o atendimento.
        </p>
      </div>
      <Button onClick={() => void save()}>Salvar</Button>
      <Note msg={msg} />
    </Section>
  );
}

function Ia({ initial }: { initial: Settings['ai'] }) {
  const [saved, setSaved] = useState(initial.provider);
  const [provider, setProvider] = useState<AiProvider>(initial.provider ?? 'anthropic');
  const [key, setKey] = useState('');
  const [pin, setPin] = useState('');
  const [msg, setMsg] = useState<Msg>(null);
  const [busy, setBusy] = useState(false);
  const label = (p: AiProvider) => PROVIDERS.find((x) => x.id === p)!.label;

  async function save() {
    if (!key.trim()) { setMsg({ kind: 'erro', text: 'Cole a chave da IA.' }); return; }
    if (pin.length < 4) { setMsg({ kind: 'erro', text: 'Escolha um PIN com pelo menos 4 caracteres.' }); return; }
    setBusy(true); setMsg(null);
    try {
      const granted = await askHost(provider);
      await saveAiKey(provider, key.trim(), pin);
      setSaved(provider); setKey('');
      setMsg(granted ? { kind: 'ok', text: 'Chave salva. No painel do WhatsApp Web, digite o PIN em "Desbloquear IA".' }
        : { kind: 'erro', text: 'Chave salva, mas o navegador não liberou o acesso à IA. Sem ele a IA não funciona.' });
    } catch { setMsg({ kind: 'erro', text: 'Não foi possível salvar a chave.' }); }
    finally { setBusy(false); }
  }
  async function test() {
    setBusy(true); setMsg(null);
    try {
      const k = key.trim() || await loadAiKey(pin);
      if (!(await askHost(provider))) { setMsg({ kind: 'erro', text: 'O navegador não liberou o acesso à IA.' }); return; }
      const out = await callAi(provider, k, 'Responda só com a palavra: ok', 'teste');
      setMsg(out ? { kind: 'ok', text: 'Funcionou' } : { kind: 'erro', text: AI_TEST_FAIL });
    } catch (e) { setMsg({ kind: 'erro', text: (e as Error).message || AI_TEST_FAIL }); }
    finally { setBusy(false); }
  }
  return (
    <Section title="Inteligência artificial (opcional)">
      <p className="text-xs text-gray-600">{saved ? `Chave salva (${label(saved)}), protegida pelo PIN.` : 'Nenhuma chave salva.'} A chave nunca é guardada em texto puro.</p>
      <label htmlFor="aa-ai-provider" className="block text-sm font-medium">Serviço</label>
      <select id="aa-ai-provider" className={inputCls} value={provider} onChange={(e) => setProvider(e.target.value as AiProvider)}>
        {PROVIDERS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
      </select>
      <label htmlFor="aa-ai-key" className="block text-sm font-medium">Chave</label>
      <input id="aa-ai-key" type="password" autoComplete="off" className={`w-full ${inputCls}`} value={key} onChange={(e) => setKey(e.target.value)} />
      <label htmlFor="aa-ai-pin" className="block text-sm font-medium">PIN</label>
      <input id="aa-ai-pin" type="password" autoComplete="off" className={`w-32 ${inputCls}`} value={pin} onChange={(e) => setPin(e.target.value)} />
      <div className="flex gap-2">
        <Button disabled={busy} onClick={() => void save()}>Salvar chave</Button>
        <Button variant="ghost" disabled={busy} onClick={() => void test()}>Testar</Button>
      </div>
      <Note msg={msg} />
    </Section>
  );
}

/** WhatsApp Web travado sem QR code: limpa só os dados do site (com confirmação) e recarrega. */
function SolucaoProblemas() {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<'ok' | 'negado' | 'falhou' | null>(null);
  async function repair() {
    setBusy(true);
    try { setResult(await repairWhatsApp()); } finally { setBusy(false); setConfirming(false); }
  }
  return (
    <Section title="Solução de problemas">
      <p className="text-sm text-gray-600">O WhatsApp Web fica carregando e nunca mostra o QR code? O reparo limpa os dados do WhatsApp Web neste computador.</p>
      <Button variant="ghost" onClick={() => { setResult(null); setConfirming(true); }}>Reparar WhatsApp Web</Button>
      {result === 'ok' && <p role="status" className="text-sm text-green-700">{REPAIR_DONE}</p>}
      {(result === 'negado' || result === 'falhou') && (
        <div role="alert" className="space-y-1 text-sm text-red-700">
          <p>{result === 'negado' ? REPAIR_DENIED : REPAIR_FAILED}</p>
          <ol className="list-decimal pl-5 text-gray-700">{REPAIR_MANUAL.map((t) => <li key={t}>{t}</li>)}</ol>
        </div>
      )}
      {confirming && (
        <Modal title="Reparar WhatsApp Web" onClose={() => setConfirming(false)}>
          <p className="mb-3 text-sm">{REPAIR_CONFIRM}</p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" disabled={busy} onClick={() => setConfirming(false)}>Cancelar</Button>
            <Button disabled={busy} onClick={() => void repair()}>Reparar</Button>
          </div>
        </Modal>
      )}
    </Section>
  );
}

export function Config() {
  const [s, setS] = useState<Settings | null>(null);
  const [role, setRole] = useState<Role | null | undefined>(undefined);
  useEffect(() => {
    void getSettings().then(setS);
    void chrome.storage.local.get('role').then((r) => setRole((r.role as Role | undefined) ?? null));
  }, []);
  if (!s || role === undefined) return null;

  const change = (patch: Partial<Settings>) => { setS({ ...s, ...patch }); void saveSettings(patch); };
  return (
    <main className="mx-auto max-w-lg space-y-4 p-6">
      <h1 className="text-xl font-semibold">Configurações</h1>
      <Paleta value={s.palette} onChange={(palette) => { applyPalette(palette); change({ palette }); }} />
      {role === 'vendedor' && <Ausente />}
      <Pasta role={role} />
      <Sincronizacao value={s.syncIntervalMs ?? SYNC_LAN_MS} onChange={(syncIntervalMs) => change({ syncIntervalMs })} />
      {role === 'gerente' && (
        <>
          <Atendimento initial={s} />
          <Ia initial={s.ai} />
          <p className="rounded-md border border-amber-300 bg-amber-100 p-3 text-sm text-amber-900">{RISK_BLOCK}</p>
        </>
      )}
      <SolucaoProblemas />
    </main>
  );
}
