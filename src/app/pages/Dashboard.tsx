import { useEffect, useMemo, useState } from 'react';
import { db } from '../../crm/db';
import { funnelOf } from '../../crm/funnel';
import { computeMetrics, formatFirstResponse, periodRange, type Period } from '../../metrics/compute';
import { getSettings } from '../../shared/settings';
import type { FunnelStage, Lead, Seller } from '../../shared/types';

const PERIODS: { id: Period; label: string }[] = [{ id: 'hoje', label: 'Hoje' }, { id: '7d', label: '7 dias' }, { id: '30d', label: '30 dias' }];
export const NO_OWNER_LABEL = 'Sem dono';
export const NO_OWNER_COLOR = '#9CA3AF';
export const NO_ACCESS = 'Você não tem acesso ao dashboard.';

interface Bar { label: string; value: number; color: string }

/** Barras horizontais em SVG simples. */
function Bars({ title, bars }: { title: string; bars: Bar[] }) {
  const max = Math.max(1, ...bars.map((b) => b.value));
  const row = 28;
  return (
    <section className="rounded-lg border border-gray-200 bg-white p-4">
      <h2 className="mb-2 text-sm font-medium">{title}</h2>
      {bars.length === 0 ? <p className="text-sm text-gray-500">Sem conversas neste período.</p> : (
        <svg role="img" aria-label={title} width="100%" viewBox={`0 0 400 ${bars.length * row}`}>
          {bars.map((b, i) => (
            <g key={b.label} transform={`translate(0 ${i * row})`}>
              <text x="0" y="17" fontSize="12" fill="#374151">{b.label}</text>
              <rect data-testid={`bar-${b.label}`} x="130" y="4" height="16" rx="3" width={Math.max(2, (b.value / max) * 230)} fill={b.color} />
              <text x={130 + Math.max(2, (b.value / max) * 230) + 6} y="17" fontSize="12" fill="#374151">{b.value}</text>
            </g>
          ))}
        </svg>
      )}
    </section>
  );
}

const Card = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-lg border border-gray-200 bg-white p-4">
    <p className="text-xs text-gray-500">{label}</p>
    <p className="mt-1 text-2xl font-semibold">{value}</p>
  </div>
);

type Access = { kind: 'loading' } | { kind: 'none' } | { kind: 'all' } | { kind: 'own'; sellerId: string };

export function Dashboard() {
  const [period, setPeriod] = useState<Period>('7d');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [funnel, setFunnel] = useState<FunnelStage[]>(() => funnelOf(null));
  const [access, setAccess] = useState<Access>({ kind: 'loading' });

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const [{ role }, settings, group, all] = await Promise.all([
        chrome.storage.local.get('role') as Promise<{ role?: string }>, getSettings(), db.kv.get('group'), db.leads.toArray(),
      ]);
      if (!alive) return;
      const g = group?.value as { sellers?: Seller[]; funnel?: unknown } | undefined;
      const sl = g?.sellers ?? [];
      const mine = settings.sellerId;
      const me = sl.find((s) => s.id === mine);
      setSellers(sl);
      setFunnel(funnelOf(g));
      setLeads(all);
      if (role === 'gerente') setAccess({ kind: 'all' });
      else if (me?.perms.dashGeral) setAccess({ kind: 'all' });
      else if (me?.perms.dashProprio) setAccess({ kind: 'own', sellerId: me.id });
      else setAccess({ kind: 'none' });
    };
    void load();
    const id = setInterval(() => void load(), 5000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  const m = useMemo(
    () => computeMetrics(leads, periodRange(period), access.kind === 'own' ? access.sellerId : undefined, funnel),
    [leads, period, access, funnel],
  );

  if (access.kind === 'loading') return <main className="p-6 text-sm text-gray-500">Carregando…</main>;
  if (access.kind === 'none') return <main role="alert" className="p-6 text-center text-sm text-gray-600">{NO_ACCESS}</main>;

  // Na ordem e na cor do funil.
  const stageBars: Bar[] = funnel.map((s) => ({ label: s.name, value: m.byStage[s.id] ?? 0, color: s.color }));
  const sellerBars: Bar[] = m.bySeller.map((r) => {
    const s = sellers.find((x) => x.id === r.sellerId);
    return r.sellerId === null
      ? { label: NO_OWNER_LABEL, value: r.total, color: NO_OWNER_COLOR }
      : { label: s?.name ?? 'Vendedor removido', value: r.total, color: s?.color ?? NO_OWNER_COLOR };
  });

  return (
    <main className="mx-auto max-w-2xl space-y-5 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <div role="group" aria-label="Período" className="flex gap-1">
          {PERIODS.map((p) => (
            <button key={p.id} type="button" aria-pressed={period === p.id} onClick={() => setPeriod(p.id)}
              className={`rounded-md border px-3 py-1 text-sm ${period === p.id ? 'border-primary bg-primary text-white' : 'border-gray-300 bg-white'}`}>{p.label}</button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card label="Conversas" value={String(m.total)} />
        <Card label="Tempo médio de 1ª resposta" value={formatFirstResponse(m.avgFirstResponseMs)} />
        <Card label="Passou para humano" value={`${Math.round(m.transferRate * 100)}%`} />
        <Card label="Conversão (ganhos ÷ ganhos + perdidos)" value={m.conversion === null ? '—' : `${Math.round(m.conversion * 100)}%`} />
      </div>
      <section aria-label="Follow-up" className="space-y-2">
        <h2 className="text-sm font-medium">Follow-up</h2>
        <div className="grid grid-cols-3 gap-3">
          <Card label="Follow-ups enviados" value={String(m.followupSent)} />
          <Card label="Clientes que responderam" value={String(m.followupReplied)} />
          <Card label="Recuperados" value={`${Math.round(m.recoveryRate * 100)}%`} />
        </div>
      </section>
      <Bars title="Conversas por etapa" bars={stageBars} />
      {access.kind === 'all' && <Bars title="Conversas por vendedor" bars={sellerBars} />}
    </main>
  );
}
