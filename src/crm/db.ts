import Dexie, { type Table } from 'dexie';
import type { Lead, Note, QuickReply } from '../shared/types';

export interface TagRow { name: string }
export interface BotSessionRow { leadId: string; [k: string]: unknown }
export interface SentKeyRow { key: string; at?: string }
export interface MessageRow { id: string; chatId: string; at: string; [k: string]: unknown }
export interface KvRow { key: string; value: unknown }
export interface OutboxRow { id: string; createdAt: string; [k: string]: unknown }

export class AtendeAIDb extends Dexie {
  leads!: Table<Lead, string>;
  notes!: Table<Note, string>;
  quickReplies!: Table<QuickReply, string>;
  tags!: Table<TagRow, string>;
  botSessions!: Table<BotSessionRow, string>;
  sentKeys!: Table<SentKeyRow, string>;
  messages!: Table<MessageRow, string>;
  kv!: Table<KvRow, string>;
  outbox!: Table<OutboxRow, string>;

  /** `name` só muda nos testes (dois PCs simulados no mesmo processo). */
  constructor(name = 'AtendeAI') {
    super(name);
    this.version(1).stores({
      leads: 'id, ownerId, stage, *tags, lastInboundAt',
      notes: 'id, leadId',
      quickReplies: 'id, shortcut, order',
      tags: 'name',
      botSessions: 'leadId',
      sentKeys: 'key',
      messages: 'id, chatId, at',
      kv: 'key',
      outbox: 'id, createdAt',
    });
  }
}

export const db = new AtendeAIDb();
