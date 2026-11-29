import { useCallback, useEffect, useState } from 'react';
import { computeStatus, type LicStatus } from '../../license/status';
import { collectHwRaw } from '../../license/hwid';
import { Button } from '../../ui/components/Button';
import { CodeField, Contacts, openWhatsapp, useMachineKey } from '../support';

export function Licenca() {
  const machineKey = useMachineKey();
  const [status, setStatus] = useState<LicStatus | null>(null);
  const [copied, setCopied] = useState(false);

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
          <Button onClick={() => openWhatsapp('renovar', machineKey)}>Renovar</Button>
        </section>
      )}
      <section>
        <CodeField onActivated={() => { load().catch(() => {}); }} />
      </section>
      <Contacts kind="renovar" machineKey={machineKey} />
    </main>
  );
}
