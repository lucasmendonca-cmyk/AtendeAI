import { getLead, upsertLead } from '../crm/repo';
import { isIndividualChat } from '../shared/ids';
import type { Lead } from '../shared/types';

/**
 * Contato da conversa aberta, se já existir. Não cria nada ao navegar; só completa o nome vazio.
 * Grupos, status e listas de transmissão nunca têm contato.
 */
export async function resolveActiveLead(chatId: string | null, chatName: string): Promise<Lead | null> {
  if (!chatId || !isIndividualChat(chatId)) return null;
  const lead = await getLead(chatId);
  if (!lead) return null;
  if (!lead.name && chatName) return upsertLead({ id: chatId, name: chatName });
  return lead;
}
