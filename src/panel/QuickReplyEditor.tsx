import { useRef, useState } from 'react';
import { saveQuickReply } from '../crm/repo';
import { newId } from '../shared/ids';
import type { Attachment, QuickReply } from '../shared/types';
import { Button } from '../ui/components/Button';
import { sendReply } from './sendReply';
import type { WaClient } from './useWa';

interface Props {
  wa: WaClient;
  /** Conversa aberta; sem ela o botão Enviar fica desligado. */
  chatId: string | null;
  order: number;
  initial?: QuickReply;
  onSaved?: (q: QuickReply) => void;
  onCancel?: () => void;
}

export function QuickReplyEditor({ wa, chatId, order, initial, onSaved, onCancel }: Props) {
  const id = useRef(initial?.id ?? newId());
  const [shortcut, setShortcut] = useState(initial?.shortcut ?? '');
  const [text, setText] = useState(initial?.text ?? '');
  const [attachments, setAttachments] = useState<Attachment[]>(initial?.attachments ?? []);
  const [msg, setMsg] = useState('');
  const [sending, setSending] = useState(false);

  const draft = (): QuickReply => {
    const s = shortcut.trim().replace(/^\/+/, '');
    return { id: id.current, shortcut: s ? `/${s}` : '', text, attachments, order: initial?.order ?? order };
  };

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const added = Array.from(files).map((f): Attachment => ({ id: newId(), name: f.name, mime: f.type, size: f.size, blob: f }));
    setAttachments((cur) => [...cur, ...added]);
  };

  const save = async () => {
    const q = draft();
    if (!q.shortcut) return setMsg('Digite um atalho, por exemplo /ola.');
    if (!q.text.trim() && q.attachments.length === 0) return setMsg('Escreva uma mensagem ou anexe um arquivo.');
    await saveQuickReply(q);
    setMsg('Salvo.');
    onSaved?.(q);
  };

  const send = async () => {
    if (!chatId || sending) return;
    setMsg('Enviando...');
    setSending(true);
    const r = await sendReply(wa, chatId, draft());
    setSending(false);
    setMsg(r.ok ? 'Enviado.' : 'Não foi possível enviar. Tente de novo.');
  };

  const field = 'w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm';
  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium">Atalho
        <input aria-label="Atalho" className={field} placeholder="/ola" value={shortcut} onChange={(e) => setShortcut(e.target.value)} />
      </label>
      <label className="block text-xs font-medium">Mensagem
        <textarea aria-label="Mensagem" className={field} rows={4} value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <label className="block text-xs font-medium">Anexar arquivos
        <input aria-label="Anexar arquivos" type="file" multiple className="block w-full text-xs"
          onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
      </label>
      {attachments.length > 0 && (
        <ul className="space-y-1">
          {attachments.map((a) => (
            <li key={a.id} className="flex items-center justify-between text-xs">
              <span className="truncate">{a.name}</span>
              <button type="button" aria-label={`Remover ${a.name}`} onClick={() => setAttachments((cur) => cur.filter((x) => x.id !== a.id))}>×</button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <Button onClick={save}>Salvar</Button>
        <Button variant="ghost" onClick={send} disabled={!chatId || sending} title={chatId ? undefined : 'Abra uma conversa para enviar'}>Enviar</Button>
        {onCancel && <Button variant="ghost" onClick={onCancel}>Fechar</Button>}
      </div>
      {msg && <p role="status" className="text-xs text-gray-600">{msg}</p>}
    </div>
  );
}
