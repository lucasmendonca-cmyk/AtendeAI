import { useCallback, useEffect, useState } from 'react';
import { addNote, deleteNote, listNotes } from '../crm/repo';
import type { Note } from '../shared/types';
import { Button } from '../ui/components/Button';

/** Anotações locais da conversa: ficam só neste computador. */
export function Notes({ leadId, ensure }: { leadId: string | null; ensure: () => Promise<string> }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [text, setText] = useState('');
  const load = useCallback(() => { if (leadId) void listNotes(leadId).then(setNotes); else setNotes([]); }, [leadId]);
  useEffect(load, [load]);

  const add = async () => {
    if (!text.trim()) return;
    await addNote(leadId ?? await ensure(), text.trim());
    setText('');
    load();
  };

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold uppercase text-gray-500">Anotações (só neste computador)</h3>
      <ul className="space-y-1">
        {notes.map((n) => (
          <li key={n.id} className="flex items-start justify-between gap-2 rounded-md bg-white p-2 text-xs">
            <span className="whitespace-pre-wrap">{n.text}</span>
            <button type="button" aria-label="Excluir anotação" onClick={async () => { await deleteNote(n.id); load(); }}>×</button>
          </li>
        ))}
      </ul>
      <textarea aria-label="Nova anotação" className="w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm" rows={2} value={text} onChange={(e) => setText(e.target.value)} />
      <Button variant="ghost" onClick={add}>Adicionar anotação</Button>
    </div>
  );
}
