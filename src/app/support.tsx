// Peças compartilhadas entre o onboarding e a tela de licença: chave do PC, contatos e campo do código.
import { useEffect, useState } from 'react';
import { PRODUCT, machineKeyFromRaw, validateLicense } from '../license/core';
import { collectHwRaw } from '../license/hwid';
import { PUBLIC_KEY } from '../license/publicKey';
import { SUPPORT, supportMessage } from '../shared/contacts';
import { Button } from '../ui/components/Button';

export function useMachineKey(): string {
  const [key, setKey] = useState('');
  useEffect(() => {
    let alive = true;
    collectHwRaw().then(machineKeyFromRaw).then((k) => { if (alive) setKey(k); }).catch(() => {});
    return () => { alive = false; };
  }, []);
  return key;
}

export const whatsappUrl = (kind: 'comprar' | 'renovar', key: string) =>
  `https://wa.me/${SUPPORT.whatsapp}?text=${encodeURIComponent(supportMessage(kind, key))}`;

export const mailtoUrl = (kind: 'comprar' | 'renovar', key: string) =>
  `mailto:${SUPPORT.email}?subject=${encodeURIComponent('Licença do AtendeAI')}&body=${encodeURIComponent(supportMessage(kind, key))}`;

export function openWhatsapp(kind: 'comprar' | 'renovar', key: string): void {
  window.open(whatsappUrl(kind, key), '_blank');
}

export function Contacts({ kind, machineKey }: { kind: 'comprar' | 'renovar'; machineKey: string }) {
  return (
    <p className="mt-4 text-center text-xs text-gray-500">
      Dúvidas? WhatsApp{' '}
      <a className="text-primary underline" href={whatsappUrl(kind, machineKey)} target="_blank" rel="noreferrer">{SUPPORT.whatsappDisplay}</a>
      {' · '}
      <a className="text-primary underline" href={mailtoUrl(kind, machineKey)}>{SUPPORT.email}</a>
      {' · '}
      <a className="text-primary underline" href={`https://${SUPPORT.site}`} target="_blank" rel="noreferrer">{SUPPORT.site}</a>
    </p>
  );
}

/** Valida o código neste PC e só então salva. Devolve a mensagem de erro, ou null se salvou. */
export async function activateCode(code: string): Promise<string | null> {
  const lastSeen = ((await chrome.storage.local.get('lastSeen')).lastSeen as string | undefined) ?? null;
  const r = await validateLicense(code.trim(), { publicKey: PUBLIC_KEY, product: PRODUCT, machineRaw: await collectHwRaw(), lastSeen });
  if (!r.ok) return r.message;
  await chrome.storage.local.set({ license: code.trim(), lastSeen: r.lastSeen });
  return null;
}

export function CodeField({ onActivated }: { onActivated: () => void }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit() {
    setBusy(true);
    try {
      const err = await activateCode(code);
      setError(err);
      if (!err) onActivated();
    } catch { setError('Não foi possível validar o código. Tente de novo.'); }
    finally { setBusy(false); }
  }
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium" htmlFor="aa-code">Código da licença</label>
      <textarea id="aa-code" className="h-20 w-full rounded-md border border-gray-300 p-2 text-xs" value={code}
        onChange={(e) => setCode(e.target.value)} placeholder="Cole aqui o código que começa com LIC1." />
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <Button onClick={submit} disabled={busy || !code.trim()}>Ativar</Button>
    </div>
  );
}
