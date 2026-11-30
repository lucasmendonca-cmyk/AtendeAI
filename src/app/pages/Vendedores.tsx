import { useEffect, useState } from 'react';
import type { Perms, Seller } from '../../shared/types';
import { MAX_PCS, last4, removePc } from '../../sync/membership';
import { addSeller, deleteSellerAndPc, linkPc, openLeadCount, PERM_LABELS, updateSeller } from '../../sync/manage';
import type { GroupState, PcLicense } from '../../sync/protocol';
import { Badge } from '../../ui/components/Badge';
import { Button } from '../../ui/components/Button';
import { ColorDot } from '../../ui/components/ColorDot';
import { Empty } from '../../ui/components/Empty';
import { Modal } from '../../ui/components/Modal';
import { isOnline, useGroup, type UseGroupOpts } from '../useGroup';

const pcLabel = (id: string, names: Record<string, string>) => names[id] ? `${names[id]} (…${id.slice(-4)})` : `PC …${id.slice(-4)}`;

export function licenseText(l: PcLicense | null | undefined): string {
  if (!l) return 'Licença: sem informação';
  if (l.state === 'paga') return l.expires && l.expires >= '2099-12-31' ? 'Licença vitalícia' : `Licença até ${l.expires ?? '?'}`;
  if (l.state === 'teste') return `Teste grátis até ${l.expires ?? '?'}`;
  if (l.state === 'vencida') return `Licença vencida${l.expires ? ' em ' + l.expires : ''}`;
  return 'Sem licença ativa';
}

/** O seletor dispara a cada arrastada; só grava na pasta quando o usuário termina (sai do campo). */
function ColorPick({ label, value, onCommit }: { label: string; value: string; onCommit: (c: string) => void }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  return (
    <input type="color" aria-label={label} value={v} className="h-7 w-7 cursor-pointer border-0 bg-transparent p-0"
      onChange={(e) => setV(e.target.value)} onBlur={() => { if (v.toLowerCase() !== value.toLowerCase()) onCommit(v); }} />
  );
}

type Target = { kind: 'seller'; seller: Seller } | { kind: 'pc'; pcId: string; seller: Seller | null };

export function Vendedores({ opts }: { opts?: UseGroupOpts }) {
  const { view, update } = useGroup(opts);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [editing, setEditing] = useState<Seller | null>(null);
  const [removing, setRemoving] = useState<Target | null>(null);
  const s = view.state;

  if (!s) {
    return (
      <main className="mx-auto max-w-2xl p-6">
        <h1 className="text-xl font-semibold">Vendedores</h1>
        {view.error ? <p role="alert" className="mt-3 text-sm text-red-700">{view.error}</p> : <p className="mt-3 text-sm text-gray-500">Carregando…</p>}
      </main>
    );
  }

  const managerPcId = Object.entries(s.pcs).find(([, p]) => p.role === 'gerente')?.[0];
  const approved = Object.entries(s.pcs).filter(([, p]) => p.approved);
  const full = approved.length >= MAX_PCS;
  const statusOf = (pcId: string | null, absent: boolean) => {
    if (!pcId) return 'Sem PC';
    if (absent) return 'Ausente';
    return isOnline(view.presences[pcId]) ? 'Online' : 'Offline';
  };

  return (
    <main className="mx-auto max-w-2xl space-y-5 p-6">
      <h1 className="text-xl font-semibold">Vendedores</h1>
      {view.error && <p role="alert" className="text-sm text-red-700">{view.error}</p>}

      <section aria-label="Vendedores" className="space-y-2">
        {s.sellers.length === 0 ? <Empty>Nenhum vendedor ainda.</Empty> : (
          <ul className="space-y-2">
            {s.sellers.map((x) => {
              const isMgr = !!managerPcId && x.pcId === managerPcId;
              return (
                <li key={x.id} className="rounded-md border border-gray-200 bg-white p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <ColorPick label={`Cor de ${x.name}`} value={x.color} onCommit={(color) => { void update((g) => updateSeller(g, x.id, { color })); }} />
                    <strong className="flex-1 text-sm">{x.name}{isMgr ? ' (gerente)' : ''}</strong>
                    <Badge>{statusOf(x.pcId, x.absent)}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-gray-600">
                    PC: {x.pcId ? pcLabel(x.pcId, view.pcNames) : 'nenhum'} · {x.pcId ? licenseText(view.licenses[x.pcId]) : 'sem PC vinculado'}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <Button variant="ghost" aria-label={`Editar ${x.name}`} onClick={() => setEditing(x)}>Editar</Button>
                    <Button variant="ghost" aria-label={`${x.absent ? 'Voltou' : 'Marcar ausente'} ${x.name}`}
                      onClick={() => { void update((g) => updateSeller(g, x.id, { absent: !x.absent })); }}>{x.absent ? 'Voltou' : 'Marcar ausente'}</Button>
                    {!isMgr && <Button variant="danger" aria-label={`Excluir ${x.name}`} onClick={() => setRemoving({ kind: 'seller', seller: x })}>Excluir</Button>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <Button onClick={() => { setNewName(''); setAdding(true); }}>Adicionar vendedor</Button>
      </section>

      <section aria-label="Computadores" className="space-y-2">
        <h2 className="text-base font-semibold">PCs: {approved.length} de {MAX_PCS}</h2>
        <ul className="space-y-1">
          {approved.map(([id, p]) => {
            const seller = s.sellers.find((x) => x.id === p.sellerId) ?? null;
            return (
              <li key={id} className="flex flex-wrap items-center gap-2 rounded-md border border-gray-200 bg-white p-2 text-sm">
                <ColorDot color={seller?.color ?? null} />
                <span className="flex-1">{p.role === 'gerente' ? 'Gerente' : pcLabel(id, view.pcNames)}{seller ? ` · ${seller.name}` : ''}</span>
                <Badge>{statusOf(id, seller?.absent ?? false)}</Badge>
                <span className="text-xs text-gray-600">{licenseText(view.licenses[id])}</span>
                {p.role !== 'gerente' && <Button variant="danger" aria-label={`Remover PC ${pcLabel(id, view.pcNames)}`} onClick={() => setRemoving({ kind: 'pc', pcId: id, seller })}>Remover PC</Button>}
              </li>
            );
          })}
        </ul>
        {full && view.waiting.length > 0 && (
          <div role="status" className="rounded-md border border-amber-300 bg-amber-100 p-2 text-sm text-amber-900">
            <p className="font-medium">Grupo completo: estes computadores estão esperando uma vaga.</p>
            <ul className="list-disc pl-5">
              {view.waiting.map((j) => <li key={j.pcId}>{j.name} (WhatsApp …{last4(j.waNumber)})</li>)}
            </ul>
            <p>Remova um PC para liberar a vaga.</p>
          </div>
        )}
      </section>

      {adding && (
        <Modal title="Adicionar vendedor" onClose={() => setAdding(false)}>
          <label htmlFor="aa-new-seller" className="block text-sm font-medium">Nome</label>
          <input id="aa-new-seller" className="mb-2 w-full rounded-md border border-gray-300 p-2 text-sm" value={newName} onChange={(e) => setNewName(e.target.value)} />
          <Button disabled={!newName.trim()} onClick={async () => { if (await update((g) => addSeller(g, newName))) setAdding(false); }}>Adicionar</Button>
        </Modal>
      )}
      {editing && (
        <EditSeller seller={editing} state={s} names={view.pcNames} isManager={!!managerPcId && editing.pcId === managerPcId}
          onClose={() => setEditing(null)}
          onSave={async (name, color, perms, pcId) => {
            const ok = await update((g) => {
              let n = updateSeller(g, editing.id, { name, color, ...(perms ? { perms } : {}) });
              if (pcId !== undefined) n = linkPc(n, editing.id, pcId);
              return n;
            });
            if (ok) setEditing(null);
          }} />
      )}
      {removing && (
        <RemoveModal target={removing} state={s} onClose={() => setRemoving(null)}
          onConfirm={async (dest) => {
            const t = removing;
            const ok = await update((g) => {
              if (t.kind === 'seller') return deleteSellerAndPc(g, t.seller.id, dest);
              return t.seller ? deleteSellerAndPc(g, t.seller.id, dest) : removePcOnly(g, t.pcId);
            });
            if (ok) setRemoving(null);
          }} />
      )}
    </main>
  );
}

const removePcOnly = (g: GroupState, pcId: string) => removePc(g, pcId, null);

function RemoveModal({ target, state, onClose, onConfirm }: {
  target: Target; state: GroupState; onClose: () => void; onConfirm: (dest: string | null) => void;
}) {
  const [dest, setDest] = useState('');
  const seller = target.seller;
  const n = seller ? openLeadCount(state, seller.id) : 0;
  const others = state.sellers.filter((x) => x.id !== seller?.id);
  const what = target.kind === 'pc' ? 'Remover este computador do grupo' : `Excluir ${seller!.name}`;
  return (
    <Modal title={what} onClose={onClose}>
      {seller ? (
        <fieldset className="space-y-1">
          <legend className="mb-1 text-sm font-medium">Para onde {n === 1 ? 'vai o 1 lead aberto' : `vão os ${n} leads abertos`}?</legend>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" name="aa-dest" checked={dest === ''} onChange={() => setDest('')} /> Fila sem dono
          </label>
          {others.map((o) => (
            <label key={o.id} className="flex items-center gap-2 text-sm">
              <input type="radio" name="aa-dest" checked={dest === o.id} onChange={() => setDest(o.id)} /> {o.name}
            </label>
          ))}
        </fieldset>
      ) : <p className="text-sm">Este computador não tem vendedor. A vaga será liberada.</p>}
      <div className="mt-3 flex gap-2">
        <Button variant="danger" onClick={() => onConfirm(dest || null)}>Confirmar</Button>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
      </div>
    </Modal>
  );
}

function EditSeller({ seller, state, names, isManager, onClose, onSave }: {
  seller: Seller; state: GroupState; names: Record<string, string>; isManager: boolean; onClose: () => void;
  onSave: (name: string, color: string, perms: Perms | null, pcId: string | null | undefined) => void;
}) {
  const [name, setName] = useState(seller.name);
  const [color, setColor] = useState(seller.color);
  const [perms, setPerms] = useState<Perms>(seller.perms);
  const [pc, setPc] = useState<string>(seller.pcId ?? '');
  const freePcs = Object.entries(state.pcs).filter(([id, p]) => p.approved && p.role !== 'gerente' && (!p.sellerId || p.sellerId === seller.id));
  return (
    <Modal title={`Editar ${seller.name}`} onClose={onClose}>
      <div className="space-y-3">
        <div>
          <label htmlFor="aa-seller-name" className="block text-sm font-medium">Nome</label>
          <input id="aa-seller-name" className="w-full rounded-md border border-gray-300 p-2 text-sm" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="aa-seller-color" className="text-sm font-medium">Cor</label>
          <input id="aa-seller-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} />
        </div>
        {!isManager && (
          <div>
            <label htmlFor="aa-seller-pc" className="block text-sm font-medium">Computador</label>
            <select id="aa-seller-pc" className="w-full rounded-md border border-gray-300 p-2 text-sm" value={pc} onChange={(e) => setPc(e.target.value)}>
              <option value="">Nenhum</option>
              {freePcs.map(([id]) => <option key={id} value={id}>{pcLabel(id, names)}</option>)}
            </select>
          </div>
        )}
        {!isManager && (
          <fieldset className="space-y-1">
            <legend className="text-sm font-medium">O que este vendedor pode fazer</legend>
            {(Object.keys(PERM_LABELS) as (keyof Perms)[]).map((k) => (
              <label key={k} className="flex items-center gap-2 text-sm">
                <input type="checkbox" role="switch" checked={perms[k]} onChange={(e) => setPerms({ ...perms, [k]: e.target.checked })} /> {PERM_LABELS[k]}
              </label>
            ))}
          </fieldset>
        )}
        <div className="flex gap-2">
          <Button disabled={!name.trim()} onClick={() => onSave(name, color, isManager ? null : perms, isManager || pc === (seller.pcId ?? '') ? undefined : pc || null)}>Salvar</Button>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        </div>
      </div>
    </Modal>
  );
}
