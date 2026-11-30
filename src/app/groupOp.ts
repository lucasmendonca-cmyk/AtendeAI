// Envio de uma edição do gerente: primeiro ao painel do gerente (único escritor do estado.json); sem resposta em 2 s, direto na pasta.
import type { FolderLike } from '../sync/folder';
import { applyGroupOp, updateGroupInFolder, type GroupOp } from '../sync/manage';

export type OpReply = { ok: boolean; error?: string };
export const OP_TIMEOUT_MS = 2000;

export interface DispatchDeps {
  folder: () => Promise<FolderLike | null>;
  /** Envia ao painel; undefined = ninguém respondeu. Padrão: chrome.runtime.sendMessage. */
  send?: (op: GroupOp) => Promise<OpReply | undefined>;
  timeoutMs?: number;
}

const defaultSend = async (op: GroupOp): Promise<OpReply | undefined> => {
  try { return (await chrome.runtime?.sendMessage({ t: 'group:op', op })) as OpReply | undefined; } catch { return undefined; }
};

export async function dispatchGroupOp(op: GroupOp, deps: DispatchDeps): Promise<OpReply> {
  const timeout = new Promise<undefined>((r) => setTimeout(() => r(undefined), deps.timeoutMs ?? OP_TIMEOUT_MS));
  const reply = await Promise.race([(deps.send ?? defaultSend)(op).catch(() => undefined), timeout]);
  if (reply && typeof reply.ok === 'boolean') return reply;
  // Sem painel aberto não há outro escritor: aplica direto na pasta.
  try {
    const f = await deps.folder();
    if (!f) return { ok: false, error: 'A pasta de trabalho não está conectada.' };
    await updateGroupInFolder(f, (s) => applyGroupOp(s, op));
    return { ok: true };
  } catch (e) { return { ok: false, error: (e as Error).message }; }
}
