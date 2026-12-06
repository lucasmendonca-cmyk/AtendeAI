// "Reparar WhatsApp Web": quando o WhatsApp Web trava sem mostrar o QR code (dados locais do site corrompidos), limpa
// só os dados de https://web.whatsapp.com e recarrega as abas. Nunca toca nos dados da extensão (IndexedDB do
// AtendeAI, chrome.storage): o filtro `origins` restringe a limpeza ao site do WhatsApp.
export const WA_SITE = 'https://web.whatsapp.com';
export const REPAIR_CONFIRM = 'Isso desconecta o WhatsApp deste computador e você vai precisar ler o QR code de novo. Seus dados do AtendeAI (leads, anotações, respostas rápidas) não são apagados.';
export const REPAIR_DONE = 'Pronto. Leia o QR code no WhatsApp Web para conectar de novo.';
export const REPAIR_DENIED = 'O Chrome não liberou a limpeza automática. Nada foi apagado. Faça o reparo à mão:';
export const REPAIR_FAILED = 'Não foi possível limpar os dados do WhatsApp Web. Nada mais foi alterado. Faça o reparo à mão:';
export const REPAIR_MANUAL = [
  'Abra chrome://settings/content/all numa aba nova.',
  'Procure por "whatsapp".',
  'Clique na lixeira ao lado de web.whatsapp.com e confirme.',
  'Abra https://web.whatsapp.com e leia o QR code.',
];

export const REPAIR_TYPES = { cacheStorage: true, indexedDB: true, localStorage: true, serviceWorkers: true, cookies: true } as const;

export type RepairResult = 'ok' | 'negado' | 'falhou';

/** Precisa rodar no clique (o pedido de permissão exige gesto do usuário). */
export async function repairWhatsApp(): Promise<RepairResult> {
  let granted = false;
  try { granted = await chrome.permissions.request({ permissions: ['browsingData'] }); } catch { granted = false; }
  if (!granted) return 'negado';
  try {
    await chrome.browsingData.remove({ origins: [WA_SITE] }, { ...REPAIR_TYPES });
  } catch { return 'falhou'; }
  // Recarrega as abas abertas do WhatsApp Web (a permissão de host já cobre o filtro por url); sem nenhuma, abre uma.
  let ids: number[] = [];
  try { ids = (await chrome.tabs.query({ url: `${WA_SITE}/*` })).map((t) => t.id).filter((id): id is number => id !== undefined); } catch { ids = []; }
  if (!ids.length) { try { await chrome.tabs.create({ url: WA_SITE }); } catch { /* a pessoa abre à mão */ } return 'ok'; }
  for (const id of ids) { try { await chrome.tabs.reload(id); } catch { /* aba fechada no meio */ } }
  return 'ok';
}
