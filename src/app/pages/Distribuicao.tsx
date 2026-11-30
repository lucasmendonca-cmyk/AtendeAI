import { useEffect, useState } from 'react';
import type { DistributionConfig } from '../../shared/types';
import { managerSeller, setDistribution } from '../../sync/manage';
import { Button } from '../../ui/components/Button';
import { useGroup, type UseGroupOpts } from '../useGroup';

type Mode = DistributionConfig['mode'];
const MODES: { id: Mode; label: string; help: string }[] = [
  { id: 'manual', label: 'Manual', help: 'Os contatos novos ficam sem dono até alguém pegar ou você distribuir.' },
  { id: 'roleta', label: 'Roleta', help: 'Um contato para cada vendedor, em ordem.' },
  { id: 'porcentagem', label: 'Porcentagem', help: 'Cada vendedor recebe a parte que você definir.' },
  { id: 'fila', label: 'Fila', help: 'Os contatos novos ficam na fila e o primeiro vendedor que pegar atende.' },
];

export const weightsMessage = (sum: number) => `Os pesos somam ${sum}%. Ajuste para 100%.`;

export function Distribuicao({ opts }: { opts?: UseGroupOpts }) {
  const { view, update } = useGroup(opts);
  const s = view.state;
  const [mode, setMode] = useState<Mode>('manual');
  const [members, setMembers] = useState<string[]>([]);
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [managerServes, setManagerServes] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);

  // Preenche o formulário uma vez, com o que está gravado.
  useEffect(() => {
    if (!s || loaded) return;
    setMode(s.distribution.mode);
    setMembers(s.distribution.members);
    setWeights(s.distribution.weights);
    setManagerServes(s.managerServes);
    setLoaded(true);
  }, [s, loaded]);

  if (!s || !loaded) {
    return (
      <main className="mx-auto max-w-lg p-6">
        <h1 className="text-xl font-semibold">Distribuição</h1>
        {view.error ? <p role="alert" className="mt-3 text-sm text-red-700">{view.error}</p> : <p className="mt-3 text-sm text-gray-500">Carregando…</p>}
      </main>
    );
  }

  const mgr = managerSeller(s);
  const sum = members.reduce((a, m) => a + (Number(weights[m]) || 0), 0);
  const weighted = mode === 'porcentagem';
  const invalid = weighted && sum !== 100;
  const toggle = (id: string, on: boolean) => { setSaved(false); setMembers(on ? [...members, id] : members.filter((m) => m !== id)); };

  return (
    <main className="mx-auto max-w-lg space-y-5 p-6">
      <h1 className="text-xl font-semibold">Distribuição</h1>
      {view.error && <p role="alert" className="text-sm text-red-700">{view.error}</p>}

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Como os contatos novos são distribuídos</legend>
        {MODES.map((m) => (
          <label key={m.id} className="block text-sm">
            <input type="radio" name="aa-mode" className="mr-2" checked={mode === m.id} onChange={() => { setSaved(false); setMode(m.id); }} />
            <span className="font-medium">{m.label}</span>
            <span className="block pl-6 text-xs text-gray-600">{m.help}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Quem entra na distribuição</legend>
        {s.sellers.length === 0 && <p className="text-sm text-gray-500">Cadastre vendedores primeiro.</p>}
        {s.sellers.map((x) => {
          const on = members.includes(x.id);
          return (
            <div key={x.id} className="flex items-center gap-2 text-sm">
              <label className="flex flex-1 items-center gap-2">
                <input type="checkbox" checked={on} onChange={(e) => toggle(x.id, e.target.checked)} />
                {x.name}{mgr?.id === x.id ? ' (gerente)' : ''}
              </label>
              {weighted && on && (
                <label className="flex items-center gap-1">
                  <span className="sr-only">Peso de {x.name}</span>
                  <input type="number" min={0} max={100} aria-label={`Peso de ${x.name}`} className="w-16 rounded-md border border-gray-300 p-1 text-right"
                    value={weights[x.id] ?? 0} onChange={(e) => { setSaved(false); setWeights({ ...weights, [x.id]: Math.max(0, Math.round(Number(e.target.value) || 0)) }); }} />
                  %
                </label>
              )}
            </div>
          );
        })}
        {weighted && <p role="status" className={`text-sm ${invalid ? 'text-red-700' : 'text-green-700'}`}>{invalid ? weightsMessage(sum) : 'Os pesos somam 100%.'}</p>}
      </fieldset>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" role="switch" checked={managerServes} onChange={(e) => { setSaved(false); setManagerServes(e.target.checked); }} />
        Gerente também atende
      </label>

      <div className="flex items-center gap-3">
        <Button disabled={invalid} onClick={async () => { if (await update((g) => setDistribution(g, { mode, members, weights, managerServes }))) setSaved(true); }}>Salvar</Button>
        {saved && <span role="status" className="text-sm text-green-700">Salvo.</span>}
      </div>
    </main>
  );
}
