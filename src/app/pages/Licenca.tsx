import { useCallback, useEffect, useState } from 'react';
import { computeStatus, type LicStatus } from '../../license/status';
import { collectHwRaw } from '../../license/hwid';
import { Button } from '../../ui/components/Button';
import { CodeField, Contacts, openWhatsapp, useMachineKey } from '../support';
import { licenseText } from '../license-text';
import { useGroup } from '../useGroup';

/** Gerente: licença de cada computador do grupo (os vendedores gravam só vencimento e situação na pasta). */
function GroupLicenses() {
  const { view } = useGroup();
  if (!view.state) return null;
  const sellerOf = (id: string) => view.state!.sellers.find((x) => x.id === view.state!.pcs[id].sellerId);
  return (
    <section aria-label="Licenças do grupo" className="space-y-1">
      <h2 className="text-sm font-medium">Licenças do grupo</h2>
      <ul className="space-y-1 text-sm">
        {Object.entries(view.state.pcs).filter(([, p]) => p.approved).map(([id, p]) => (
          <li key={id} className="flex justify-between gap-2 rounded-md bg-gray-100 p-2">
            <span>{sellerOf(id)?.name ?? (p.role === 'gerente' ? 'Gerente' : view.pcNames[id] ?? `PC …${id.slice(-4)}`)}</span>
            <span className="text-gray-600">{licenseText(view.licenses[id])}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Licenca() {
  const machineKey = useMachineKey();
  const [status, setStatus] = useState<LicStatus | null>(null);
  const [copied, setCopied] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  useEffect(() => { chrome.storage.local.get('role').then((r) => setRole((r.role as string | undefined) ?? null)).catch(() => {}); }, []);

  const load = useCallback(async () => {
    const s = await chrome.storage.local.get(['license', 'trialStart', 'lastSeen']);
    const st = await computeStatus({ license: (s.license as string | undefined) ?? null, trialStart: (s.trialStart as string | undefined) ?? null, machineRaw: await collectHwRaw(), now: new Date(), lastSeen: (s.lastSeen as string | undefined) ?? null });
    await chrome.storage.local.set({ lastSeen: st.lastSeen });
    setStatus(st);
  }, []);
  useEffect(() => { load().catch(() => {}); }, [load]);

  async function copy() {
    await navigator.clipboard.writeText(machineKey);
    setCopied(true);
  }

  return (
    <main className="mx-auto max-w-md space-y-5 p-6">
      <h1 className="text-xl font-semibold">Licença</h1>
      <section className="space-y-1">
        <p className="text-sm font-medium">Chave deste computador</p>
        <div className="flex items-center gap-2">
          <code className="flex-1 rounded-md bg-gray-100 p-2 text-xs">{machineKey || '...'}</code>
          <Button variant="ghost" onClick={copy} disabled={!machineKey}>{copied ? 'Copiado' : 'Copiar'}</Button>
        </div>
      </section>
      {status && (
        <section className="space-y-1">
          <p className="text-sm"><span className="font-medium">Situação:</span> {status.message}</p>
          {status.expires && <p className="text-sm"><span className="font-medium">Vencimento:</span> {status.expires}</p>}
          <Button disabled={!machineKey} onClick={() => openWhatsapp('renovar', machineKey)}>Renovar</Button>
        </section>
      )}
      <section>
        <CodeField onActivated={() => { load().catch(() => {}); }} />
      </section>
      {role === 'gerente' && <GroupLicenses />}
      <Contacts kind="renovar" machineKey={machineKey} />
    </main>
  );
}
