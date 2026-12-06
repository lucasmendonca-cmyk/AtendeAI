// Envio de uma edição do gerente ao painel do gerente (no WhatsApp Web), o único escritor do estado.json.
// A página nunca grava na pasta: sem painel respondendo, a edição não é salva e a pessoa pode tentar de novo.
import { stampOp, type GroupOp } from '../sync/manage';

export type OpReply = { ok: boolean; error?: string };
/** Espera pela resposta do painel (uma leitura da pasta no Drive pode levar alguns segundos). */
export const OP_TIMEOUT_MS = 30_000;
export const NEED_WHATSAPP = 'Abra o WhatsApp Web neste computador para salvar esta alteração.';

export interface DispatchDeps {
  /** Envia ao painel; undefined = ninguém respondeu. Padrão: chrome.runtime.sendMessage. */
  send?: (op: GroupOp) => Promise<OpReply | undefined>;
  timeoutMs?: number;
}

const defaultSend = async (op: GroupOp): Promise<OpReply | undefined> => {
  try { return (await chrome.runtime?.sendMessage({ t: 'group:op', op })) as OpReply | undefined; } catch { return undefined; }
};

/**
 * Edições ainda não confirmadas, pelo conteúdo: tentar de novo a mesma edição reaproveita os mesmos ids e opId,
 * então, se a primeira tentativa chegou ao painel depois do prazo, a segunda não a repete.
 */
const unconfirmed = new Map<string, GroupOp>();
const UNCONFIRMED_MAX = 20;

export async function dispatchGroupOp(op: GroupOp, deps: DispatchDeps = {}): Promise<OpReply> {
  const key = JSON.stringify(op);
  const stamped = unconfirmed.get(key) ?? stampOp(op);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<undefined>((r) => { timer = setTimeout(() => r(undefined), deps.timeoutMs ?? OP_TIMEOUT_MS); });
  const reply = await Promise.race([(deps.send ?? defaultSend)(stamped).catch(() => undefined), timeout]);
  clearTimeout(timer);
  if (reply && typeof reply.ok === 'boolean') {
    if (reply.ok) unconfirmed.delete(key);
    else remember(key, stamped);
    return reply;
  }
  remember(key, stamped);
  return { ok: false, error: NEED_WHATSAPP };
}

function remember(key: string, op: GroupOp) {
  unconfirmed.delete(key);
  unconfirmed.set(key, op);
  while (unconfirmed.size > UNCONFIRMED_MAX) unconfirmed.delete(unconfirmed.keys().next().value!);
}
