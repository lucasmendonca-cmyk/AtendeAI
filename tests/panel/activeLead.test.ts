// @vitest-environment node
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test } from 'vitest';
import { db } from '../../src/crm/db';
import { ensureLead, upsertLead } from '../../src/crm/repo';
import { resolveActiveLead } from '../../src/panel/activeLead';

beforeEach(async () => { await db.delete(); await db.open(); });

describe('resolveActiveLead', () => {
  test('grupo e status não criam contato', async () => {
    expect(await resolveActiveLead('123@g.us', 'Grupo')).toBeNull();
    expect(await resolveActiveLead('status@broadcast', '')).toBeNull();
    expect(await db.leads.count()).toBe(0);
  });
  test('navegar para conversa individual não cria contato', async () => {
    expect(await resolveActiveLead('5531@c.us', 'Ana')).toBeNull();
    expect(await db.leads.count()).toBe(0);
  });
  test('completa o nome vazio de contato existente', async () => {
    await upsertLead({ id: '5531@c.us', phone: '5531' });
    expect((await resolveActiveLead('5531@c.us', 'Ana'))?.name).toBe('Ana');
    expect((await db.leads.get('5531@c.us'))?.name).toBe('Ana');
  });
});

describe('ensureLead', () => {
  test('cria na primeira ação e preenche nome depois', async () => {
    expect((await ensureLead('5531@c.us', '')).phone).toBe('5531');
    expect((await ensureLead('5531@c.us', 'Ana')).name).toBe('Ana');
    expect((await ensureLead('5531@c.us', 'Outro')).name).toBe('Ana');
    expect(await db.leads.count()).toBe(1);
  });
});
