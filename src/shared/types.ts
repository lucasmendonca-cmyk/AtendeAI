export type Role = 'gerente' | 'vendedor';
/** Id de uma etapa do funil (o funil é configurado pelo gerente; veja crm/funnel.ts). */
export type Stage = string;

/** Marca da etapa para o Dashboard: em aberto, ganho ou perdido. */
export type StageMark = 'aberto' | 'ganho' | 'perdido';

export interface FunnelStage { id: string; name: string; color: string; mark: StageMark }

export interface Perms {
  transferir: boolean;
  moverFunil: boolean;
  pegarFila: boolean;
  verOutros: boolean;
  etiquetas: boolean;
  importarCsv: boolean;
  dashProprio: boolean;
  dashGeral: boolean;
  distribuir: boolean;
}

export interface Seller {
  id: string;
  name: string;
  color: string;
  pcId: string | null;
  absent: boolean;
  perms: Perms;
}

export type LeadEvent = {
  at: string;
  type: 'atribuido' | 'transferido' | 'bot_transferiu' | 'etapa' | 'bot_saiu'
    | 'followup_enviado' | 'followup_respondido' | 'comunicado_enviado';
  from?: string | null;
  to?: string | null;
  reason?: string;
  blockId?: string;
  /** Campanha de follow-up/comunicado que enviou (followup_enviado, comunicado_enviado). */
  campaignId?: string;
  /** Última tentativa do follow-up: sem resposta até esta data, o gerente conclui o lead. */
  concludeAt?: string;
};

export interface Lead {
  /** = chatId */
  id: string;
  phone: string;
  name: string;
  ownerId: string | null;
  provisional: boolean;
  stage: Stage;
  tags: string[];
  botActive: boolean;
  noAutomation: boolean;
  followupAttempts: number;
  followupLastAt: string | null;
  lastInboundAt: string | null;
  lastOutboundAt: string | null;
  firstResponseMs: number | null;
  history: LeadEvent[];
}

export interface Attachment {
  id: string;
  name: string;
  mime: string;
  size: number;
  blob: Blob;
}

export interface QuickReply {
  id: string;
  shortcut: string;
  text: string;
  attachments: Attachment[];
  order: number;
}

export interface Note {
  id: string;
  leadId: string;
  text: string;
  at: string;
}

/** Horário 'HH:MM' por dia da semana (0 = domingo); null = fechado. */
export type WeekHours = Record<0 | 1 | 2 | 3 | 4 | 5 | 6, { open: string; close: string } | null>;

export interface DistributionConfig {
  mode: 'manual' | 'roleta' | 'porcentagem' | 'fila';
  members: string[];
  weights: Record<string, number>;
  cursor: number;
  assigned: Record<string, number>;
}

export interface Settings {
  role: Role | null;
  pcId: string;
  sellerId: string | null;
  palette: 'brisa' | 'salvia' | 'lavanda';
  botEnabled: boolean;
  retornoDias: number;
  hours: WeekHours;
  awayMessage: string;
  storeContent: boolean;
  distribution: DistributionConfig;
  managerServes: boolean;
  /** Intervalo da sincronização pela pasta, em ms (padrão 3000). */
  syncIntervalMs?: number;
  ai: { provider: 'anthropic' | 'openai' | null; keyEnc: string | null };
}
