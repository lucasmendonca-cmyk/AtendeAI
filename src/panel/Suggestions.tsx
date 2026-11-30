// Painel: avisos de sugestão de resposta (vendedor) e o envio de sugestões (gerente).
import { useCallback, useEffect, useState } from 'react';
import type { QuickReply, Seller } from '../shared/types';
import type { FolderLike } from '../sync/folder';
import { acceptSuggestion, listSuggestionsFor, rejectSuggestion, sendSuggestion, type SuggestionMeta } from '../sync/suggestions';
import { Button } from '../ui/components/Button';
import { Modal } from '../ui/components/Modal';

export const SUGGESTION_POLL_MS = 30_000;

interface Props {
  folder: () => Promise<FolderLike | null>;
  sellerId: string;
  pcId: string;
  /** A resposta aceita já está no banco local: recarrega a lista. */
  onAccepted?: () => void;
  pollMs?: number;
}

export function Suggestions({ folder, sellerId, pcId, onAccepted, pollMs = SUGGESTION_POLL_MS }: Props) {
  const [list, setList] = useState<SuggestionMeta[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const f = await folder();
      if (f) setList(await listSuggestionsFor(f, sellerId));
    } catch { /* pasta fora do ar: tenta de novo no próximo ciclo */ }
  }, [folder, sellerId]);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), pollMs);
    return () => clearInterval(id);
  }, [load, pollMs]);

  async function act(s: SuggestionMeta, accept: boolean) {
    setBusy(s.id); setError(null);
    try {
      const f = await folder();
      if (!f) throw new Error('sem pasta');
      if (accept) { await acceptSuggestion(f, s, pcId); onAccepted?.(); } else await rejectSuggestion(f, s, pcId);
      setList((l) => l.filter((x) => x.id !== s.id));
    } catch (e) {
      setError(accept ? `Não foi possível aceitar: ${(e as Error).message}` : 'Não foi possível recusar. Tente de novo.');
    } finally { setBusy(null); }
  }

  if (!list.length && !error) return null;
  return (
    <section aria-label="Sugestões de resposta" className="space-y-2 border-b border-gray-200 bg-accent/20 px-3 py-2">
      {list.map((s) => (
        <div key={s.id} className="rounded-md border border-gray-200 bg-white p-2 text-sm">
          <p className="font-semibold">Nova sugestão de resposta</p>
          <p className="text-xs text-gray-500">{s.shortcut}</p>
          <p className="line-clamp-3 text-xs text-gray-700">{s.text}</p>
          {s.attachments.length > 0 && <p className="text-xs text-gray-500">Anexos: {s.attachments.map((a) => a.name).join(', ')}</p>}
          <div className="mt-2 flex gap-2">
            <Button disabled={busy === s.id} onClick={() => void act(s, true)}>Aceitar</Button>
            <Button variant="ghost" disabled={busy === s.id} onClick={() => void act(s, false)}>Recusar</Button>
          </div>
        </div>
      ))}
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
    </section>
  );
}

/** Gerente: escolhe os vendedores e envia a resposta rápida como sugestão. */
export function SuggestModal({ reply, sellers, folder, onClose }: {
  reply: QuickReply; sellers: Seller[]; folder: () => Promise<FolderLike | null>; onClose: () => void;
}) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const [sending, setSending] = useState(false);
  async function send() {
    setSending(true); setMsg('');
    try {
      const f = await folder();
      if (!f) throw new Error('sem pasta');
      await sendSuggestion(f, reply, chosen);
      onClose();
    } catch { setMsg('Não foi possível enviar. Confira a pasta de trabalho.'); setSending(false); }
  }
  return (
    <Modal title={`Sugerir ${reply.shortcut}`} onClose={onClose}>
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
