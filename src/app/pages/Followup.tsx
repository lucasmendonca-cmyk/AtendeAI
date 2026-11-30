// Página Follow-up (todos os PCs): campanhas deste PC, fila de hoje, teto por hora e automações do funil (gerente) e sugestão para os vendedores.
import { useCallback, useEffect, useState } from 'react';
import { db } from '../../crm/db';
import { automationsOf, automationWarnings, funnelOf, hasStage, stageName, stageRules, type FunnelAutomations } from '../../crm/funnel';
import {
  campaignProblem, defaultCampaign, dueFollowups, MAX_MESSAGES, normalizeCampaign, PER_HOUR_MAX, type FollowupConfig, type FollowupMsg,
} from '../../followup/rules';
import { groupFollowupCap, loadCampaigns, saveCampaigns } from '../../followup/store';
import { newId } from '../../shared/ids';
import { getSettings } from '../../shared/settings';
import type { Attachment, FunnelStage, Lead, Role, Seller } from '../../shared/types';
import { openSavedFolder, type FolderLike } from '../../sync/folder';
import { sendFollowupSuggestion } from '../../sync/suggestions';
import { Button } from '../../ui/components/Button';
import { Modal } from '../../ui/components/Modal';
import { dispatchGroupOp } from '../groupOp';

const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;
const field = 'rounded-md border border-gray-300 bg-white px-2 py-1 text-sm';

export interface FollowupPageOpts { folder?: () => Promise<FolderLike | null>; now?: () => Date }

interface Loaded {
  role: Role | null; sellerId: string | null; tags: string[]; sellers: Seller[]; leads: Lead[]; cap: number | undefined;
  funnel: FunnelStage[]; automations: FunnelAutomations; warnings: string[];
}

const MISSING_OPTION = 'Etapa excluída do funil';

/** Seletor de etapa do funil; etapa que não existe mais aparece marcada até ser trocada. */
function StageSelect({ label, value, funnel, onChange, off }: {
  label: string; value: string | null; funnel: FunnelStage[]; onChange: (id: string | null) => void; off?: string;
}) {
  const missing = value !== null && !hasStage(funnel, value);
  return (
    <select aria-label={label} className={`${field} ml-2`} value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}>
      {off !== undefined && <option value="">{off}</option>}
      {missing && <option value={value!} disabled>{MISSING_OPTION}</option>}
      {funnel.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
    </select>
  );
}

/** Gerente: para qual etapa cada automação do follow-up leva o contato. Vale para todos os PCs (estado do grupo). */
function Automations({ data, folder, onSaved }: { data: Loaded; folder: () => Promise<FolderLike | null>; onSaved: () => void }) {
  const [a, setA] = useState<FunnelAutomations>(data.automations);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => setA(data.automations), [data.automations]);
  const set = (p: Partial<FunnelAutomations>) => { setA((x) => ({ ...x, ...p })); setMsg(null); };
  async function save() {
    if (!(await folder().catch(() => null))) { setMsg({ ok: false, text: 'Conecte a pasta de trabalho para mudar as automações.' }); return; }
    const r = await dispatchGroupOp({ t: 'setAutomations', automations: a }, { folder });
    setMsg(r.ok ? { ok: true, text: 'Automações salvas.' } : { ok: false, text: r.error ?? 'Não foi possível salvar.' });
    if (r.ok) onSaved();
  }
  return (
    <section aria-label="Automações do funil" className="space-y-2 rounded-lg border border-gray-200 bg-white p-4 text-sm">
      <h2 className="font-medium">Automações do funil (valem para todos os computadores)</h2>
      {data.warnings.map((w) => <p key={w} role="alert" className="text-red-700">{w}</p>)}
      <label className="block">Cliente sem responder (dias abaixo, na campanha) → mover para
        <StageSelect label="Etapa quando o cliente não responde" value={a.lostStageId} funnel={data.funnel} off="Desligada" onChange={(id) => set({ lostStageId: id })} />
      </label>
      <label className="block">Acabaram as tentativas sem resposta → mover para
        <StageSelect label="Etapa quando acabam as tentativas" value={a.exhaustedStageId} funnel={data.funnel} onChange={(id) => id && set({ exhaustedStageId: id })} />
      </label>
      <label className="block">Cliente respondeu → voltar para
        <StageSelect label="Etapa quando o cliente responde" value={a.replyStageId} funnel={data.funnel} onChange={(id) => id && set({ replyStageId: id })} />
      </label>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={msg.ok ? 'text-gray-600' : 'text-red-700'}>{msg.text}</p>}
      <Button variant="ghost" onClick={() => void save()}>Salvar automações</Button>
    </section>
  );
}

/** Hora do fim da janela de hoje (para a fila "quem recebe hoje"). */
function endOfWindow(cfg: FollowupConfig, now: Date): Date {
  const [h, m] = cfg.window.end.split(':').map(Number);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, (m || 0) - 1);
  return end > now ? end : now;
}

function MessageEditor({ index, msg, onChange, onRemove }: { index: number; msg: FollowupMsg; onChange: (m: FollowupMsg) => void; onRemove: () => void }) {
  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const added = Array.from(files).map((f): Attachment => ({ id: newId(), name: f.name, mime: f.type, size: f.size, blob: f }));
    onChange({ ...msg, attachments: [...msg.attachments, ...added] });
  };
  return (
    <div className="space-y-1 rounded-md border border-gray-200 p-2">
      <label className="block text-xs font-medium">Mensagem {index + 1}
        <textarea aria-label={`Mensagem ${index + 1}`} rows={3} className={`${field} w-full`} value={msg.text}
          onChange={(e) => onChange({ ...msg, text: e.target.value })} />
      </label>
      <label className="block text-xs">Anexar arquivos
        <input aria-label={`Anexos da mensagem ${index + 1}`} type="file" multiple className="block text-xs"
          onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
      </label>
      {msg.attachments.map((a) => (
        <p key={a.id} className="flex justify-between text-xs"><span className="truncate">{a.name}</span>
          <button type="button" aria-label={`Remover ${a.name}`} onClick={() => onChange({ ...msg, attachments: msg.attachments.filter((x) => x.id !== a.id) })}>×</button></p>
      ))}
      <Button variant="ghost" onClick={onRemove}>Tirar esta mensagem</Button>
    </div>
  );
}

function SuggestFollowup({ cfg, sellers, folder, onClose }: { cfg: FollowupConfig; sellers: Seller[]; folder: () => Promise<FolderLike | null>; onClose: () => void }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const [sending, setSending] = useState(false);
  async function send() {
    setSending(true); setMsg('');
    try {
      const f = await folder();
      if (!f) throw new Error('sem pasta');
      await sendFollowupSuggestion(f, cfg, chosen);
      onClose();
    } catch { setMsg('Não foi possível enviar. Confira a pasta de trabalho.'); setSending(false); }
  }
  return (
    <Modal title="Enviar como sugestão" onClose={onClose}>
      {sellers.length === 0 ? <p className="text-sm text-gray-600">Nenhum vendedor no grupo ainda.</p> : (
        <fieldset className="space-y-1">
          <legend className="mb-1 text-sm">Para quem?</legend>
          {sellers.map((x) => (
            <label key={x.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={chosen.includes(x.id)} onChange={(e) => setChosen(e.target.checked ? [...chosen, x.id] : chosen.filter((c) => c !== x.id))} /> {x.name}
            </label>
          ))}
        </fieldset>
      )}
      {msg && <p role="alert" className="mt-2 text-xs text-red-700">{msg}</p>}
      <div className="mt-3 flex gap-2">
        <Button disabled={!chosen.length || sending} onClick={() => void send()}>Enviar sugestão</Button>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
      </div>
    </Modal>
  );
}

export function Followup({ opts = {} }: { opts?: FollowupPageOpts }) {
  const folder = opts.folder ?? openSavedFolder;
  const now = opts.now ?? (() => new Date());
  const [data, setData] = useState<Loaded | null>(null);
  const [list, setList] = useState<FollowupConfig[]>([]);
  const [selId, setSelId] = useState<string | null>(null);
  const [draft, setDraft] = useState<FollowupConfig | null>(null);
  const [perHour, setPerHour] = useState(10);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [suggesting, setSuggesting] = useState(false);

  const load = useCallback(async () => {
    const [{ role }, settings, group, tagRows, leads, campaigns, cap] = await Promise.all([
      chrome.storage.local.get('role') as Promise<{ role?: Role }>, getSettings(), db.kv.get('group'), db.tags.toArray(),
      db.leads.toArray(), loadCampaigns(), groupFollowupCap(),
    ]);
    const g = (group?.value ?? {}) as { sellers?: Seller[]; tags?: string[]; pcs?: Record<string, { sellerId: string | null; role: Role }>; funnel?: unknown; automations?: unknown };
    const tags = [...new Set([...(g.tags ?? []), ...tagRows.map((t) => t.name), ...leads.flatMap((l) => l.tags)])].sort();
    setData({
      role: role ?? null, sellerId: settings.sellerId, tags, sellers: g.sellers ?? [], leads, cap,
      funnel: funnelOf(g), automations: automationsOf(g), warnings: automationWarnings(g),
    });
    setList(campaigns);
    return campaigns;
  }, []);

  useEffect(() => {
    void load().then((c) => { if (c.length) { setSelId(c[0].id); setDraft(c[0]); setPerHour(c[0].perHour); } });
  }, [load]);
  useEffect(() => { if (data?.cap !== undefined) setPerHour(data.cap); }, [data?.cap]);

  if (!data) return <main className="p-6 text-sm text-gray-500">Carregando…</main>;
  const gerente = data.role === 'gerente';
  const me = { sellerId: data.sellerId, role: data.role ?? 'vendedor' as Role };

  const pick = (c: FollowupConfig) => { setSelId(c.id); setDraft(c); setMsg(null); };
  const create = (kind: FollowupConfig['kind']) => {
    const c = { ...defaultCampaign(newId(), kind), perHour: data.cap ?? 10 };
    setSelId(c.id); setDraft(c); setMsg(null);
  };
  const set = (p: Partial<FollowupConfig>) => { setDraft((d) => (d ? { ...d, ...p } : d)); setMsg(null); };

  async function save() {
    if (!draft) return;
    const c = normalizeCampaign({ ...draft, perHour: gerente ? perHour : draft.perHour });
    const problem = campaignProblem(c, data!.funnel);
    if (c.enabled && problem) { setMsg({ ok: false, text: problem }); return; }
    const next = list.some((x) => x.id === c.id) ? list.map((x) => (x.id === c.id ? c : x)) : [...list, c];
    await saveCampaigns(next);
    setList(next); setDraft(c);
    // Sem pasta (um só PC) não há grupo: vale o limite desta campanha.
    if (gerente && c.perHour !== data!.cap && (await folder().catch(() => null))) {
      const r = await dispatchGroupOp({ t: 'setFollowupCap', perHour: c.perHour }, { folder });
      if (!r.ok) { setMsg({ ok: false, text: `Salvo neste computador, mas o limite por hora não chegou aos vendedores: ${r.error ?? 'tente de novo.'}` }); return; }
    }
    setMsg({ ok: true, text: problem ? `Salvo (desligado): ${problem}` : 'Salvo.' });
    void load();
  }

  async function remove() {
    if (!draft) return;
    const next = list.filter((x) => x.id !== draft.id);
    await saveCampaigns(next);
    setList(next);
    if (next[0]) pick(next[0]); else { setSelId(null); setDraft(null); }
  }

  const d = draft;
  const rules = stageRules({ funnel: data.funnel, automations: data.automations });
  const queue = d ? dueFollowups(data.leads, normalizeCampaign(d), me, endOfWindow(d, now())) : [];
  const today = now().getDay() as FollowupConfig['days'][number];
  const capShown = data.cap ?? d?.perHour ?? 10;

  return (
    <main className="mx-auto max-w-2xl space-y-5 p-6">
      <h1 className="text-xl font-semibold">Follow-up</h1>
      <p className="text-sm text-gray-600">
        Mensagens automáticas para quem parou de responder (follow-up) ou para quem tem certas etiquetas (comunicado).
        Elas saem deste computador, só para os seus contatos. Quem responder “sair”, “parar” ou “não quero” nunca mais recebe.
      </p>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Campanhas">
        {list.map((c) => (
          <button key={c.id} type="button" aria-pressed={selId === c.id} onClick={() => pick(c)}
            className={`rounded-md border px-3 py-1 text-sm ${selId === c.id ? 'border-primary bg-primary text-white' : 'border-gray-300 bg-white'}`}>
            {c.name}{c.enabled ? '' : ' (desligado)'}
          </button>
        ))}
        <Button variant="ghost" onClick={() => create('followup')}>Novo follow-up</Button>
        <Button variant="ghost" onClick={() => create('comunicado')}>Novo comunicado</Button>
      </div>

      {!d && <p className="text-sm text-gray-500">Nenhuma campanha ainda. Crie um follow-up ou um comunicado.</p>}

      {d && (
        <section className="space-y-4 rounded-lg border border-gray-200 bg-white p-4" aria-label="Campanha">
          <p className="text-xs text-gray-500">{d.kind === 'comunicado'
            ? 'Comunicado: uma mensagem, uma vez, para quem tem as etiquetas escolhidas (em qualquer etapa).'
            : `Follow-up: até 3 tentativas para contatos em “${stageName(data.funnel, d.stageId)}”. ${rules.reply
              ? `Se o cliente responder, ele volta para “${stageName(data.funnel, rules.reply)}”.` : 'A volta quando o cliente responde está desligada.'}`}</p>
          <label className="block text-sm">Nome
            <input aria-label="Nome" className={`${field} ml-2`} value={d.name} onChange={(e) => set({ name: e.target.value })} />
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={d.enabled} onChange={(e) => set({ enabled: e.target.checked })} /> Ligado
          </label>
          {d.kind === 'followup' && (
            <div className="space-y-1">
              <label className="block text-sm">Quem recebe: contatos na etapa
                <StageSelect label="Etapa do follow-up" value={d.stageId} funnel={data.funnel} onChange={(id) => id && set({ stageId: id })} />
              </label>
              {!hasStage(data.funnel, d.stageId) && <p role="alert" className="text-xs text-red-700">A etapa deste follow-up foi excluída do funil. Escolha outra etapa.</p>}
            </div>
          )}

          <fieldset className="space-y-1">
            <legend className="text-sm font-medium">Etiquetas {d.kind === 'comunicado' ? '(escolha pelo menos uma)' : '(opcional: só quem tiver alguma delas)'}</legend>
            {data.tags.length === 0 && <p className="text-xs text-gray-500">Nenhuma etiqueta criada ainda.</p>}
            <div className="flex flex-wrap gap-3">
              {data.tags.map((t) => (
                <label key={t} className="flex items-center gap-1 text-sm">
                  <input type="checkbox" checked={d.tags.includes(t)} onChange={(e) => set({ tags: e.target.checked ? [...d.tags, t] : d.tags.filter((x) => x !== t) })} /> {t}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Mensagens (até {MAX_MESSAGES}; o sistema sorteia uma e não repete a última)</legend>
            {d.messages.map((m, i) => (
              <MessageEditor key={m.id} index={i} msg={m}
                onChange={(nm) => set({ messages: d.messages.map((x) => (x.id === m.id ? nm : x)) })}
                onRemove={() => set({ messages: d.messages.filter((x) => x.id !== m.id) })} />
            ))}
            {d.messages.length < MAX_MESSAGES && (
              <Button variant="ghost" onClick={() => set({ messages: [...d.messages, { id: newId(), text: '', attachments: [] }] })}>Adicionar mensagem</Button>
            )}
          </fieldset>

          <fieldset>
            <legend className="text-sm font-medium">Dias da semana</legend>
            <div className="flex flex-wrap gap-3">
              {DAYS.map((label, i) => {
                const day = i as FollowupConfig['days'][number];
                return (
                  <label key={label} className="flex items-center gap-1 text-sm">
                    <input type="checkbox" checked={d.days.includes(day)}
                      onChange={(e) => set({ days: e.target.checked ? [...d.days, day].sort() : d.days.filter((x) => x !== day) })} /> {label}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>Enviar das</span>
            <input aria-label="Início" type="time" className={field} value={d.window.start} onChange={(e) => set({ window: { ...d.window, start: e.target.value } })} />
            <span>às</span>
            <input aria-label="Fim" type="time" className={field} value={d.window.end} onChange={(e) => set({ window: { ...d.window, end: e.target.value } })} />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>Esperar entre um envio e outro: de</span>
            <input aria-label="Espera mínima (segundos)" type="number" min={0} className={`${field} w-20`} value={d.gapSec.min}
              onChange={(e) => set({ gapSec: { ...d.gapSec, min: Number(e.target.value) } })} />
            <span>a</span>
            <input aria-label="Espera máxima (segundos)" type="number" min={0} className={`${field} w-20`} value={d.gapSec.max}
              onChange={(e) => set({ gapSec: { ...d.gapSec, max: Number(e.target.value) } })} />
            <span>segundos</span>
          </div>

          {d.kind === 'followup' && (
            <div className="space-y-2 text-sm">
              {gerente ? (
                <label className="block">Dias sem resposta do cliente para o contato ir para “{rules.lost ? stageName(data.funnel, rules.lost) : 'outra etapa'}”{rules.lost ? '' : ' (automação desligada)'}
                  <input aria-label="Dias para virar perdido" type="number" min={1} className={`${field} ml-2 w-20`} value={d.lostAfterDays}
                    onChange={(e) => set({ lostAfterDays: Number(e.target.value) })} />
                </label>
              ) : <p className="text-xs text-gray-500">Quem decide quando um contato muda de etapa por falta de resposta é o gerente.</p>}
              <label className="block">Dias entre uma tentativa e outra
                <input aria-label="Dias entre tentativas" type="number" min={1} className={`${field} ml-2 w-20`} value={d.attemptEveryDays}
                  onChange={(e) => set({ attemptEveryDays: Number(e.target.value) })} />
              </label>
              <label className="block">Tentativas
                <select aria-label="Tentativas" className={`${field} ml-2`} value={d.maxAttempts} onChange={(e) => set({ maxAttempts: Number(e.target.value) === 1 ? 1 : 3 })}>
                  <option value={1}>1</option><option value={3}>3</option>
                </select>
              </label>
            </div>
          )}

          {gerente ? (
            <label className="block text-sm">Limite de envios por hora em cada computador (máximo {PER_HOUR_MAX}; vale para todos)
              <input aria-label="Limite por hora" type="number" min={1} max={PER_HOUR_MAX} className={`${field} ml-2 w-20`} value={perHour}
                onChange={(e) => { setPerHour(Number(e.target.value)); setMsg(null); }} />
            </label>
          ) : <p className="text-sm">Limite por hora: <strong>{capShown}</strong> (definido pelo gerente)</p>}

          {msg && <p role={msg.ok ? 'status' : 'alert'} className={`text-sm ${msg.ok ? 'text-gray-600' : 'text-red-700'}`}>{msg.text}</p>}
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void save()}>Salvar</Button>
            {gerente && <Button variant="ghost" disabled={!d.messages.length} onClick={() => setSuggesting(true)}>Enviar como sugestão</Button>}
            {list.some((x) => x.id === d.id) && <Button variant="danger" onClick={() => void remove()}>Excluir</Button>}
          </div>
        </section>
      )}

      {d && (
        <section className="rounded-lg border border-gray-200 bg-white p-4" aria-label="Quem recebe hoje">
          <h2 className="mb-2 text-sm font-medium">Quem recebe hoje</h2>
          {!d.enabled ? <p className="text-sm text-gray-500">Esta campanha está desligada.</p>
            : !d.days.includes(today) ? <p className="text-sm text-gray-500">Hoje não é dia de envio.</p>
            : queue.length === 0 ? <p className="text-sm text-gray-500">Ninguém na fila hoje.</p>
            : <ul className="space-y-1 text-sm">{queue.map((l) => <li key={l.id}>{l.name || l.phone}</li>)}</ul>}
        </section>
      )}

      {gerente && <Automations data={data} folder={folder} onSaved={() => void load()} />}

      {suggesting && d && (
        <SuggestFollowup cfg={d} sellers={data.sellers.filter((x) => x.id !== data.sellerId)} folder={folder} onClose={() => setSuggesting(false)} />
      )}
    </main>
  );
}
