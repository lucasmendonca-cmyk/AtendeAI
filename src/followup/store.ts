// Campanhas de follow-up deste PC (db.kv 'campaigns'). Como as respostas rápidas, nunca vão para a pasta do grupo.
import { db as appDb, type AtendeAIDb } from '../crm/db';
import { normalizeCampaign, type FollowupConfig } from './rules';

export async function loadCampaigns(d: AtendeAIDb = appDb): Promise<FollowupConfig[]> {
  const v = (await d.kv.get('campaigns'))?.value;
  return Array.isArray(v) ? (v as FollowupConfig[]).filter((c) => c && typeof c.id === 'string').map(normalizeCampaign) : [];
}

export async function saveCampaigns(list: FollowupConfig[], d: AtendeAIDb = appDb): Promise<void> {
  await d.kv.put({ key: 'campaigns', value: list.map(normalizeCampaign) });
}

/** Teto de envios por hora do grupo (definido pelo gerente), espelhado em kv('group'); undefined sem grupo. */
export async function groupFollowupCap(d: AtendeAIDb = appDb): Promise<number | undefined> {
  const v = ((await d.kv.get('group'))?.value as { followupMaxPerHour?: unknown } | undefined)?.followupMaxPerHour;
  return typeof v === 'number' && Number.isFinite(v) ? v : undefined;
}
