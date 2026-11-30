// Página Funil (só gerente): etapas do funil da empresa (nome, cor, marca, ordem), adicionar e excluir.
// As edições seguem como GroupOp (painel do gerente ou, sem painel, direto na pasta), como em Vendedores.
import { useEffect, useState } from 'react';
import { automationWarnings, funnelOf, MARK_LABELS, MARKS, STAGE_NAME_MAX } from '../../crm/funnel';
import type { FunnelStage, StageMark } from '../../shared/types';
import type { GroupState } from '../../sync/protocol';
import { Button } from '../../ui/components/Button';
import { ColorPick } from '../../ui/components/ColorPick';
import { Modal } from '../../ui/components/Modal';
import { useGroup, type UseGroupOpts } from '../useGroup';

const field = 'rounded-md border border-gray-300 bg-white px-2 py-1 text-sm';
const contatos = (n: number) => (n === 1 ? '1 contato' : `${n} contatos`);

/** Nome editável: grava ao sair do campo (ou Enter). Vazio volta ao nome atual. */
function NameField({ stage, onCommit }: { stage: FunnelStage; onCommit: (name: string) => void }) {
  const [v, setV] = useState(stage.name);
  useEffect(() => setV(stage.name), [stage.name]);
  const commit = () => {
    const name = v.trim();
    if (!name) setV(stage.name);
    else if (name !== stage.name) onCommit(name);
  };
  return (
    <input aria-label={`Nome da etapa ${stage.name}`} className={`${field} min-w-0 flex-1`} maxLength={STAGE_NAME_MAX} value={v}
      onChange={(e) => setV(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
  );
}

export function Funil({ opts }: { opts?: UseGroupOpts }) {
  const { view, update } = useGroup(opts);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<FunnelStage | null>(null);
  const s = view.state;

  if (!s) {
    return (
      <main className="mx-auto max-w-2xl p-6">
        <h1 className="text-xl font-semibold">Funil</h1>
        {view.error ? <p role="alert" className="mt-3 text-sm text-red-700">{view.error}</p> : <p className="mt-3 text-sm text-gray-500">Carregando…</p>}
      </main>
    );
  }

  const funnel = funnelOf(s);
  const count = (id: string) => Object.values(s.leads).filter((l) => l.stage === id).length;
  const warnings = automationWarnings(s);

  return (
    <main className="mx-auto max-w-2xl space-y-5 p-6">
      <h1 className="text-xl font-semibold">Funil</h1>
      <p className="text-sm text-gray-600">
        As etapas por onde cada contato passa. Vale para todos os computadores do grupo. Contatos novos entram na primeira etapa.
        A marca de cada etapa é usada no Dashboard: taxa de conversão = ganhos ÷ (ganhos + perdidos).
      </p>
      {view.error && <p role="alert" className="text-sm text-red-700">{view.error}</p>}
      {warnings.length > 0 && (
        <div role="status" className="rounded-md border border-amber-300 bg-amber-100 p-2 text-sm text-amber-900">
          {warnings.map((w) => <p key={w}>{w}</p>)}
          <p>Escolha outra etapa na página Follow-up.</p>
        </div>
      )}

      <section aria-label="Etapas" className="space-y-2">
        <ol className="space-y-2">
          {funnel.map((st, i) => (
            <li key={st.id} className="rounded-md border border-gray-200 bg-white p-3">
              <div className="flex flex-wrap items-center gap-2">
                <ColorPick label={`Cor da etapa ${st.name}`} value={st.color} onCommit={(color) => { void update({ t: 'updateStage', id: st.id, patch: { color } }); }} />
                <NameField stage={st} onCommit={(name) => { void update({ t: 'updateStage', id: st.id, patch: { name } }); }} />
                <select aria-label={`Marca da etapa ${st.name}`} className={field} value={st.mark}
                  onChange={(e) => { void update({ t: 'updateStage', id: st.id, patch: { mark: e.target.value as StageMark } }); }}>
                  {MARKS.map((m) => <option key={m} value={m}>{MARK_LABELS[m]}</option>)}
                </select>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1">
                <span className="mr-auto text-xs text-gray-600">{contatos(count(st.id))}{i === 0 ? ' · contatos novos entram aqui' : ''}</span>
                <Button variant="ghost" aria-label={`Subir ${st.name}`} disabled={i === 0} onClick={() => { void update({ t: 'moveStage', id: st.id, dir: -1 }); }}>Subir</Button>
                <Button variant="ghost" aria-label={`Descer ${st.name}`} disabled={i === funnel.length - 1} onClick={() => { void update({ t: 'moveStage', id: st.id, dir: 1 }); }}>Descer</Button>
                <Button variant="danger" aria-label={`Excluir ${st.name}`} disabled={funnel.length <= 1} onClick={() => setRemoving(st)}>Excluir</Button>
              </div>
            </li>
          ))}
        </ol>
        {funnel.length <= 1 && <p className="text-xs text-gray-500">O funil precisa ter pelo menos uma etapa.</p>}
        <Button onClick={() => setAdding(true)}>Adicionar etapa</Button>
      </section>

      {adding && (
        <AddStage onClose={() => setAdding(false)}
          onAdd={async (name, color, mark) => { if (await update({ t: 'addStage', name, color, mark })) setAdding(false); }} />
      )}
      {removing && (
        <RemoveStage stage={removing} state={s} count={count(removing.id)} onClose={() => setRemoving(null)}
          onConfirm={async (targetId) => { if (await update({ t: 'deleteStage', id: removing.id, targetId })) setRemoving(null); }} />
      )}
    </main>
  );
}

function AddStage({ onClose, onAdd }: { onClose: () => void; onAdd: (name: string, color: string, mark: StageMark) => void }) {
  const [name, setName] = useState('');
  const [color, setColor] = useState('#5B8DEF');
  const [mark, setMark] = useState<StageMark>('aberto');
  return (
    <Modal title="Adicionar etapa" onClose={onClose}>
      <div className="space-y-3">
        <div>
          <label htmlFor="aa-stage-name" className="block text-sm font-medium">Nome</label>
          <input id="aa-stage-name" className="w-full rounded-md border border-gray-300 p-2 text-sm" maxLength={STAGE_NAME_MAX} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="aa-stage-color" className="text-sm font-medium">Cor</label>
          <input id="aa-stage-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} />
        </div>
        <div>
          <label htmlFor="aa-stage-mark" className="block text-sm font-medium">Marca (para o Dashboard)</label>
          <select id="aa-stage-mark" className={field} value={mark} onChange={(e) => setMark(e.target.value as StageMark)}>
            {MARKS.map((m) => <option key={m} value={m}>{MARK_LABELS[m]}</option>)}
          </select>
        </div>
        <p className="text-xs text-gray-500">A etapa nova entra no fim da lista; use Subir para mudar a posição.</p>
        <div className="flex gap-2">
          <Button disabled={!name.trim()} onClick={() => onAdd(name, color, mark)}>Adicionar</Button>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        </div>
      </div>
    </Modal>
  );
}

function RemoveStage({ stage, state, count, onClose, onConfirm }: {
  stage: FunnelStage; state: GroupState; count: number; onClose: () => void; onConfirm: (targetId: string | null) => void;
}) {
  const [target, setTarget] = useState('');
  const others = funnelOf(state).filter((x) => x.id !== stage.id);
  return (
    <Modal title={`Excluir a etapa ${stage.name}`} onClose={onClose}>
      {count > 0 ? (
        <fieldset className="space-y-1">
          <legend className="mb-1 text-sm font-medium">Para qual etapa {count === 1 ? 'vai o 1 contato' : `vão os ${count} contatos`} desta etapa?</legend>
          {others.map((o) => (
            <label key={o.id} className="flex items-center gap-2 text-sm">
              <input type="radio" name="aa-stage-dest" checked={target === o.id} onChange={() => setTarget(o.id)} /> {o.name}
            </label>
          ))}
        </fieldset>
      ) : <p className="text-sm">Esta etapa não tem contatos.</p>}
      <p className="mt-2 text-xs text-gray-600">
        Fluxos do bot, campanhas de follow-up e automações que usam esta etapa param até você escolher outra etapa neles.
      </p>
      <div className="mt-3 flex gap-2">
        <Button variant="danger" disabled={count > 0 && !target} onClick={() => onConfirm(count > 0 ? target : null)}>Excluir etapa</Button>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
      </div>
    </Modal>
  );
}
