// Envio automático (bot e follow-up) pela ponte com o WhatsApp: sai como 'bot' e classifica o resultado.
import { logger } from '../shared/logger';
import type { WaCommandInput, WaResult } from '../shared/messages';

export interface BotBridge { send(cmd: WaCommandInput): Promise<WaResult> }

/** Só um código curto vai para o log (nunca o texto cru do erro). */
export const errCode = (e: unknown) => (e instanceof Error ? e.name : 'erro');
export const bridgeCode = (s: string | undefined) => (s && /^[\w:-]{1,24}$/.test(s) ? s : 'erro');

/**
 * Erros que garantem que nada saiu (a página recusou antes de enviar). Qualquer outro resultado
 * (tempo esgotado, erro do WhatsApp no meio do envio) é incerto: conta como enviado e não se repete.
 */
export const NOT_SENT = new Set(['offline', 'nada para enviar']);

export type BotPart = { text: string } | { attachment: { name: string; mime: string; dataUrl: string } };
export type BotSendResult = { status: 'ok' } | { status: 'not_sent' | 'uncertain'; error: string };

/** Envia uma parte (texto ou anexo) com origin 'bot'. Exceção da ponte = o comando nem chegou à página (não saiu). */
export async function sendAsBot(bridge: BotBridge, chatId: string, part: BotPart): Promise<BotSendResult> {
  let r: { ok: boolean; error?: string };
  try { r = await bridge.send({ t: 'wa:send', origin: 'bot', chatId, ...part }); } catch (e) {
    r = { ok: false, error: 'offline' };
    logger.warn('Ponte recusou o envio', { error: errCode(e) });
  }
  if (r.ok) return { status: 'ok' };
  return { status: NOT_SENT.has(r.error ?? '') ? 'not_sent' : 'uncertain', error: bridgeCode(r.error) };
}

/** Aviso de digitação; a página não responde a wa:typing, então não esperamos. */
export const botTyping = (bridge: BotBridge, chatId: string, on: boolean) => {
  bridge.send({ t: 'wa:typing', chatId, on }).catch(() => {});
};

/** Blob → data URL (base64), sem FileReader. */
export async function blobToDataUrlB64(blob: Blob, mime: string): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return `data:${mime || 'application/octet-stream'};base64,${btoa(bin)}`;
}
