import { useEffect, useMemo, useRef, useState } from 'react';
import { db } from '../../crm/db';
import { funnelOf } from '../../crm/funnel';
import { getSettings, saveSettings } from '../../shared/settings';
import { EXAMPLE_FLOW, validateFlow, type Block, type Flow } from '../../flow/schema';
import { Button } from '../../ui/components/Button';
import { Canvas } from '../flow/Canvas';
import { Inspector } from '../flow/Inspector';
import type { FunnelStage } from '../../shared/types';
import { exportFileName, exportFlow, friendlyError, importFlow, spreadIfStacked } from '../flow/io';

const BLANK: Flow = {
  version: 1, id: 'fluxo-1', name: 'Meu fluxo', startId: '', blocks: [],
  fallback: { repeat: 2, then: 'transferir', message: 'Desculpe, não entendi. Pode repetir?' },
};

function plural(n: number, one: string, many: string) { return `${n} ${n === 1 ? one : many}`; }

export function Fluxos() {
  const [role, setRole] = useState<string | null | undefined>(undefined);
  const [flow, setFlow] = useState<Flow>(BLANK);
  const [loaded, setLoaded] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [botEnabled, setBotEnabled] = useState(false);
  const [hasActive, setHasActive] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'erro'; lines: string[] } | null>(null);
  const [funnel, setFunnel] = useState<FunnelStage[]>(() => funnelOf(null));
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    chrome.storage.local.get('role').then((s) => setRole((s.role as string | undefined) ?? null));
  }, []);

  useEffect(() => {
    if (role !== 'gerente') return;
    (async () => {
      const [draft, active, settings, group] = await Promise.all([db.kv.get('flow:draft'), db.kv.get('flow:active'), getSettings(), db.kv.get('group')]);
      setFunnel(funnelOf(group?.value as { funnel?: unknown } | undefined));
      const start = [draft, active].map((r) => (r ? validateShape(r.value) : null)).find(Boolean);
      if (start) setFlow(start);
      setHasActive(!!active);
      setBotEnabled(settings.botEnabled);
      setLoaded(true);
    })().catch(() => setLoaded(true));
  }, [role]);

  /** O rascunho pode estar incompleto (ex.: saídas sem conexão), então só conferimos o formato mínimo. */
  function validateShape(v: unknown): Flow | null {
    const f = v as Flow | null;
    return f && f.version === 1 && Array.isArray(f.blocks) && typeof f.name === 'string' ? f : null;
  }

  function update(next: Flow) {
    setFlow(next);
    db.kv.put({ key: 'flow:draft', value: next }).catch(() => {});
  }

  const stageIds = useMemo(() => funnel.map((s) => s.id), [funnel]);
  const result = useMemo(() => validateFlow(flow, stageIds), [flow, stageIds]);
  const errors = result.ok ? [] : result.errors;
  const orphans = errors.filter((e) => e.code === 'orfao').length;
  const others = errors.filter((e) => e.code !== 'orfao');
  const errorsByBlock = useMemo(() => {
    const m: Record<string, string[]> = {};
    for (const e of errors) if (e.blockId) (m[e.blockId] ??= []).push(friendlyError(e.message));
    return m;
  }, [errors]);

  const selected = flow.blocks.find((b) => b.id === selectedId) ?? null;
  const reason = result.ok ? '' : 'Corrija os problemas da lista abaixo para ativar o fluxo.';

  async function activate() {
    if (!result.ok) return;
    await db.kv.put({ key: 'flow:active', value: result.flow });
    setHasActive(true);
    setNotice({ kind: 'ok', lines: ['Fluxo ativado.'] });
  }

  async function toggleBot(on: boolean) {
    await saveSettings({ botEnabled: on });
    setBotEnabled(on);
  }

  function doExport() {
    const url = URL.createObjectURL(exportFlow(flow));
    const a = document.createElement('a');
    a.href = url;
    a.download = exportFileName(flow);
    a.click();
    URL.revokeObjectURL(url);
  }

  async function doImport(file: File | undefined) {
    if (!file) return;
    const r = importFlow(await file.text(), stageIds);
    if (r.ok) { update(spreadIfStacked(r.flow)); setSelectedId(null); setNotice({ kind: 'ok', lines: ['Fluxo importado.'] }); }
    else setNotice({ kind: 'erro', lines: ['Não foi possível importar este arquivo:', ...r.errors.map((e) => friendlyError(e.message))] });
    if (fileRef.current) fileRef.current.value = '';
  }

  if (role === undefined) return <main className="p-6 text-sm text-gray-500">Carregando...</main>;
  if (role !== 'gerente') return <main className="p-6 text-center text-sm">Somente o gerente pode editar fluxos.</main>;
  if (!loaded) return <main className="p-6 text-sm text-gray-500">Carregando...</main>;

  const setBlock = (b: Block) => update({ ...flow, blocks: flow.blocks.map((x) => (x.id === b.id ? b : x)) });
  const remove = (id: string) => {
    const blocks = flow.blocks.filter((b) => b.id !== id);
    update({ ...flow, blocks, startId: flow.startId === id ? (blocks[0]?.id ?? '') : flow.startId });
    setSelectedId(null);
  };

  return (
    <main className="flex h-screen flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b border-gray-200 bg-white p-3">
        <h1 className="text-lg font-semibold">Fluxos de atendimento</h1>
        <input aria-label="Nome do fluxo" className="rounded-md border border-gray-300 p-1.5 text-sm" value={flow.name}
          onChange={(e) => update({ ...flow, name: e.target.value })} />
        <label className="flex items-center gap-1 text-sm">
          <input type="checkbox" role="switch" checked={botEnabled} onChange={(e) => { toggleBot(e.target.checked).catch(() => {}); }} />
          Bot ligado
        </label>
        {!hasActive && <span className="text-xs text-gray-500">Ative um fluxo para o bot responder.</span>}
        <div className="ml-auto flex flex-wrap gap-2">
          <Button variant="ghost" onClick={() => { update(spreadIfStacked(EXAMPLE_FLOW)); setSelectedId(null); }}>Carregar exemplo</Button>
          <Button variant="ghost" onClick={() => fileRef.current?.click()}>Importar</Button>
          <Button variant="ghost" onClick={doExport}>Exportar</Button>
          <span title={reason}>
            <Button onClick={() => { activate().catch(() => {}); }} disabled={!result.ok} aria-describedby={reason ? 'motivo-ativar' : undefined}>Ativar fluxo</Button>
          </span>
        </div>
        <input ref={fileRef} type="file" accept="application/json,.json" aria-label="Arquivo do fluxo" className="hidden" onChange={(e) => { doImport(e.target.files?.[0]).catch(() => {}); }} />
      </header>

      <div className="min-h-0 flex-1">
        <div className="flex h-full">
          <div className="min-w-0 flex-1">
            <Canvas flow={flow} onChange={update} selectedId={selectedId} onSelect={setSelectedId} errorsByBlock={errorsByBlock} />
          </div>
          {selected && (
            <Inspector funnel={funnel} block={selected} isStart={flow.startId === selected.id} onChange={setBlock}
              onSetStart={() => update({ ...flow, startId: selected.id })} onDelete={() => remove(selected.id)} />
          )}
        </div>
      </div>

      <footer className="max-h-48 space-y-2 overflow-auto border-t border-gray-200 bg-white p-3 text-sm">
        <details>
          <summary className="cursor-pointer text-xs font-medium">Se o cliente não entender a resposta</summary>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <label>Perguntar de novo até
              <input type="number" min={0} aria-label="Repetições" className="mx-1 w-14 rounded-md border border-gray-300 p-1" value={flow.fallback.repeat}
                onChange={(e) => update({ ...flow, fallback: { ...flow.fallback, repeat: Math.max(0, Math.floor(Number(e.target.value) || 0)) } })} /> vezes
            </label>
            <label>Depois
              <select aria-label="Depois das repetições" className="mx-1 rounded-md border border-gray-300 p-1" value={flow.fallback.then}
                onChange={(e) => update({ ...flow, fallback: { ...flow.fallback, then: e.target.value as 'transferir' | 'concluir' } })}>
                <option value="transferir">Transferir para atendente</option>
                <option value="concluir">Concluir</option>
              </select>
            </label>
            <input aria-label="Mensagem quando não entende" className="min-w-64 flex-1 rounded-md border border-gray-300 p-1" value={flow.fallback.message}
              onChange={(e) => update({ ...flow, fallback: { ...flow.fallback, message: e.target.value } })} />
          </div>
        </details>
        {notice && (
          <div role={notice.kind === 'erro' ? 'alert' : 'status'} className={notice.kind === 'erro' ? 'text-red-700' : 'text-green-700'}>
            {notice.lines.map((l, i) => <p key={i}>{l}</p>)}
          </div>
        )}
        {result.ok ? (
          <p className="text-green-700">Tudo certo: o fluxo está pronto para ativar.</p>
        ) : (
          <div>
            <p id="motivo-ativar" className="font-medium text-red-700">{reason}</p>
            <ul aria-label="Problemas do fluxo" className="list-disc pl-5 text-red-700">
              {orphans > 0 && <li>{plural(orphans, 'bloco solto', 'blocos soltos')} (não {orphans === 1 ? 'está ligado' : 'estão ligados'} ao início do fluxo)</li>}
              {others.map((e, i) => <li key={i}>{friendlyError(e.message)}</li>)}
            </ul>
          </div>
        )}
      </footer>
    </main>
  );
}
