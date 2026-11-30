import { useState } from 'react';
import { deleteQuickReply } from '../crm/repo';
import type { QuickReply } from '../shared/types';
import { Button } from '../ui/components/Button';
import { Empty } from '../ui/components/Empty';
import { Modal } from '../ui/components/Modal';
import type { Seller } from '../shared/types';
import type { FolderLike } from '../sync/folder';
import { QuickReplyEditor } from './QuickReplyEditor';
import { SuggestModal } from './Suggestions';
import { expandShortcut, sendReply } from './sendReply';
import type { WaClient } from './useWa';

export { expandShortcut };

interface Props {
  wa: WaClient;
  chatId: string | null;
  list: QuickReply[];
  onChanged: () => void;
  /** Gerente com pasta: habilita "Sugerir" nas respostas. */
  suggest?: { sellers: Seller[]; folder: () => Promise<FolderLike | null> };
}

export function QuickReplies({ wa, chatId, list, onChanged, suggest }: Props) {
  const [input, setInput] = useState('');
  const [editing, setEditing] = useState<QuickReply | 'new' | null>(null);
  const [suggesting, setSuggesting] = useState<QuickReply | null>(null);
  const [msg, setMsg] = useState('');
  const [sending, setSending] = useState(false);

  const run = async (q: QuickReply) => {
    if (sending) return;
    if (!chatId) return setMsg('Abra uma conversa no WhatsApp primeiro.');
    setMsg('Enviando...');
    setSending(true);
    const r = await sendReply(wa, chatId, q);
    setSending(false);
    setMsg(r.ok ? 'Enviado.' : 'Não foi possível enviar. Tente de novo.');
  };

  const onEnter = async () => {
    const q = expandShortcut(input, list);
    if (!q) return setMsg('Nenhuma resposta com esse atalho.');
    setInput('');
    await run(q);
  };

  return (
    <section aria-label="Respostas rápidas" className="space-y-2 p-3">
      <input
        aria-label="Atalho rápido"
        className="w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm"
        placeholder="Digite /atalho e Enter para enviar"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') void onEnter(); }}
      />
      {msg && <p role="status" className="text-xs text-gray-600">{msg}</p>}
      {list.length === 0 ? <Empty>Nenhuma resposta rápida ainda.</Empty> : (
        <ul className="space-y-1">
          {list.map((q) => (
            <li key={q.id} className="rounded-md border border-gray-200 bg-white p-2">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-sm">{q.shortcut}</strong>
                <span className="flex gap-1">
                  <Button onClick={() => void run(q)} disabled={!chatId || sending}>Enviar</Button>
                  <Button variant="ghost" onClick={() => setEditing(q)}>Editar</Button>
                  {suggest && <Button variant="ghost" aria-label={`Sugerir ${q.shortcut}`} onClick={() => setSuggesting(q)}>Sugerir</Button>}
                  <Button variant="danger" aria-label={`Excluir ${q.shortcut}`} onClick={async () => { await deleteQuickReply(q.id); onChanged(); }}>Excluir</Button>
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-gray-600">{q.text}</p>
              {q.attachments.length > 0 && <p className="text-xs text-gray-500">{q.attachments.length} anexo(s)</p>}
            </li>
          ))}
        </ul>
      )}
      <Button variant="ghost" onClick={() => setEditing('new')}>Nova resposta</Button>
      {suggest && suggesting && <SuggestModal reply={suggesting} sellers={suggest.sellers} folder={suggest.folder} onClose={() => setSuggesting(null)} />}
      {editing && (
        <Modal title={editing === 'new' ? 'Nova resposta rápida' : 'Editar resposta rápida'} onClose={() => setEditing(null)}>
          <QuickReplyEditor
            wa={wa}
            chatId={chatId}
            order={list.length}
            initial={editing === 'new' ? undefined : editing}
            onSaved={() => { setEditing(null); onChanged(); }}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </section>
  );
}
