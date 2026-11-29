import type { WaClient } from './useWa';
import type { QuickReply } from '../shared/types';

const normShortcut = (s: string) => s.trim().replace(/^\//, '').toLowerCase();

/** O texto termina em `/xxx` e `xxx` bate exatamente com o atalho de uma resposta. */
export function expandShortcut(input: string, list: QuickReply[]): QuickReply | null {
  const m = /(?:^|\s)\/([^\s/]+)$/.exec(input.trim());
  if (!m) return null;
  const key = m[1].toLowerCase();
  return list.find((q) => normShortcut(q.shortcut) === key) ?? null;
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error ?? new Error('Falha ao ler o arquivo'));
    r.readAsDataURL(blob);
  });
}

export type SendDraft = Pick<QuickReply, 'text' | 'attachments'>;

/** Envia primeiro o texto e depois cada anexo, em ordem; para no primeiro erro. */
export async function sendReply(wa: WaClient, chatId: string, q: SendDraft): Promise<{ ok: boolean; error?: string }> {
  try {
    if (q.text.trim()) {
      const r = await wa.send({ t: 'wa:send', chatId, text: q.text });
      if (!r.ok) return { ok: false, error: r.error };
    }
    for (const a of q.attachments) {
      const dataUrl = await blobToDataUrl(a.blob);
      const r = await wa.send({ t: 'wa:send', chatId, attachment: { name: a.name, mime: a.mime || 'application/octet-stream', dataUrl } });
      if (!r.ok) return { ok: false, error: r.error };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Falha ao enviar' };
  }
}
