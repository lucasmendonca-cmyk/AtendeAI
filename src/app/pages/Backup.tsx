import { useRef, useState } from 'react';
import { createBackup, restoreBackup, INVALID_BACKUP, type BackupFile } from '../../backup/backup';
import { openSavedFolder } from '../../sync/folder';
import { PATHS } from '../../sync/protocol';
import type { Role } from '../../shared/types';
import { Button } from '../../ui/components/Button';

export const CONFIRM_RESTORE = 'Isso substitui os dados deste PC. Continuar?';

const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

async function myRole(): Promise<Role> {
  const s = await chrome.storage.local.get('role');
  return s.role === 'gerente' ? 'gerente' : 'vendedor';
}

export function Backup() {
  const [msg, setMsg] = useState<{ kind: 'ok' | 'erro'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function backupNow() {
    setBusy(true); setMsg(null);
    try {
      const b = await createBackup(await myRole());
      const text = JSON.stringify(b);
      const day = localDay();
      let saved = false;
      try {
        const f = await openSavedFolder();
        if (f && b.pcId) { await f.writeText(PATHS.backup(b.pcId, day), text); saved = true; }
      } catch { /* pasta fora do ar: o download abaixo ainda vale */ }
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url; a.download = `atendeai-backup-${day}.json`; a.click();
      URL.revokeObjectURL(url);
      setMsg({ kind: 'ok', text: saved ? 'Backup feito: salvo na pasta de trabalho e baixado.' : 'Backup baixado. (A pasta de trabalho não está disponível agora.)' });
    } catch { setMsg({ kind: 'erro', text: 'Não foi possível fazer o backup.' }); }
    finally { setBusy(false); }
  }

  async function restore(file: File | undefined) {
    if (!file) return;
    setMsg(null);
    let b: BackupFile;
    try { b = JSON.parse(await file.text()) as BackupFile; } catch { setMsg({ kind: 'erro', text: INVALID_BACKUP }); if (fileRef.current) fileRef.current.value = ''; return; }
    if (fileRef.current) fileRef.current.value = '';
    if (!window.confirm(CONFIRM_RESTORE)) return;
    setBusy(true);
    try {
      await restoreBackup(b, { folder: await openSavedFolder().catch(() => null) });
      setMsg({ kind: 'ok', text: 'Backup restaurado.' });
    } catch (e) {
      setMsg({ kind: 'erro', text: (e as Error).message === INVALID_BACKUP ? INVALID_BACKUP : 'Não foi possível restaurar o backup.' });
    } finally { setBusy(false); }
  }

  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-xl font-semibold">Backup</h1>
      <p className="text-sm text-gray-600">
        O backup guarda suas configurações, respostas rápidas (com anexos), anotações, etiquetas e fluxos. Um backup automático é feito
        todo dia na pasta de trabalho, e os 7 mais recentes são mantidos. A licença não entra no backup.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void backupNow()} disabled={busy}>Fazer backup agora</Button>
        <Button variant="ghost" onClick={() => fileRef.current?.click()} disabled={busy}>Restaurar de arquivo…</Button>
        <input ref={fileRef} type="file" accept="application/json,.json" aria-label="Arquivo de backup" className="hidden" onChange={(e) => void restore(e.target.files?.[0])} />
      </div>
      {msg && <p role={msg.kind === 'erro' ? 'alert' : 'status'} className={`text-sm ${msg.kind === 'erro' ? 'text-red-700' : 'text-green-700'}`}>{msg.text}</p>}
    </main>
  );
}
