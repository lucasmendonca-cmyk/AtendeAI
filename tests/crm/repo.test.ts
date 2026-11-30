// @vitest-environment node
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test } from 'vitest';
import { db } from '../../src/crm/db';
import {
  addNote, addTag, deleteNote, deleteQuickReply, findByShortcut, getLead, listLeads, listNotes,
  listQuickReplies, removeTag, saveQuickReply, setStage, upsertLead,
} from '../../src/crm/repo';

beforeEach(async () => {
  await db.delete();
  await db.open();
});

describe('leads', () => {
  test('insert preenche todos os padrões', async () => {
    const l = await upsertLead({ id: '553199@c.us', phone: '553199' });
    expect(l).toEqual({
      id: '553199@c.us', phone: '553199', name: '', ownerId: null, provisional: false, stage: 'novo',
      tags: [], botActive: false, lastInboundAt: null, lastOutboundAt: null, firstResponseMs: null,
      history: [], noAutomation: false, followupAttempts: 0, followupLastAt: null,
    });
  });
  test('update faz merge sem perder campos', async () => {
    await upsertLead({ id: 'a', phone: '1', name: 'Ana', tags: ['x'] });
    const l = await upsertLead({ id: 'a', stage: 'atendimento' });
    expect(l.name).toBe('Ana');
    expect(l.tags).toEqual(['x']);
    expect(l.stage).toBe('atendimento');
    expect((await db.leads.toArray()).length).toBe(1);
  });
  test('etiquetas persistem e filtro funciona', async () => {
    await upsertLead({ id: '553199@c.us', phone: '553199', name: 'Ana', stage: 'novo' });
    await addTag('553199@c.us', 'vip');
    await addTag('553199@c.us', 'vip');
    expect((await listLeads({ tag: 'vip' })).map(l => l.id)).toEqual(['553199@c.us']);
    expect((await db.leads.get('553199@c.us'))!.tags).toEqual(['vip']);
    expect((await db.tags.toArray()).map(t => t.name)).toEqual(['vip']);
    await removeTag('553199@c.us', 'vip');
    expect(await listLeads({ tag: 'vip' })).toEqual([]);
  });
  test('setStage registra etapa no histórico', async () => {
    await upsertLead({ id: 'a', phone: '1' });
    await setStage('a', 'perdido');
    const l = (await db.leads.get('a'))!;
    expect(l.stage).toBe('perdido');
    expect(l.history.at(-1)).toMatchObject({ type: 'etapa', from: 'novo', to: 'perdido' });
  });
  test('filtros por dono, etapa e busca', async () => {
    await upsertLead({ id: 'a', phone: '5531111', name: 'Ana Silva', ownerId: 's1', stage: 'novo' });
    await upsertLead({ id: 'b', phone: '5532222', name: 'Bruno', ownerId: null, stage: 'perdido' });
    await upsertLead({ id: 'c', phone: '5533333', name: 'Carla', ownerId: 's1', stage: 'perdido' });
    expect((await listLeads({ ownerId: 's1' })).map(l => l.id).sort()).toEqual(['a', 'c']);
    expect((await listLeads({ ownerId: null })).map(l => l.id)).toEqual(['b']);
    expect((await listLeads({ stage: 'perdido' })).map(l => l.id).sort()).toEqual(['b', 'c']);
    expect((await listLeads({ ownerId: 's1', stage: 'perdido' })).map(l => l.id)).toEqual(['c']);
    expect((await listLeads({ search: 'silva' })).map(l => l.id)).toEqual(['a']);
    expect((await listLeads({ search: '5532' })).map(l => l.id)).toEqual(['b']);
    expect((await listLeads({})).length).toBe(3);
  });
});

describe('notas', () => {
  test('adicionar, listar e apagar', async () => {
    const n = await addNote('a', 'oi');
    await addNote('b', 'outra');
    expect((await listNotes('a')).map(x => x.text)).toEqual(['oi']);
    await deleteNote(n.id);
    expect(await listNotes('a')).toEqual([]);
  });
});

describe('respostas rápidas', () => {
  test('atalho com e sem barra', async () => {
    await saveQuickReply({ id: 'q1', shortcut: '/ola', text: 'Olá!', attachments: [], order: 0 });
    expect((await findByShortcut('OLA'))?.id).toBe('q1');
    expect((await findByShortcut('/ola'))?.id).toBe('q1');
    expect(await findByShortcut('nada')).toBeUndefined();
  });
  test('ordena por order e apaga', async () => {
    await saveQuickReply({ id: 'q2', shortcut: 'b', text: 'b', attachments: [], order: 2 });
    await saveQuickReply({ id: 'q1', shortcut: 'a', text: 'a', attachments: [], order: 1 });
    expect((await listQuickReplies()).map(q => q.id)).toEqual(['q1', 'q2']);
    await deleteQuickReply('q1');
    expect((await listQuickReplies()).map(q => q.id)).toEqual(['q2']);
  });
  test('anexo Blob sobrevive ao armazenamento', async () => {
    const blob = new Blob(['conteudo-do-anexo'], { type: 'text/plain' });
    await saveQuickReply({
      id: 'q1', shortcut: '/doc', text: 't', order: 0,
      attachments: [{ id: 'x', name: 'a.txt', mime: 'text/plain', size: blob.size, blob }],
    });
    const q = (await listQuickReplies())[0];
    const att = q.attachments[0];
    expect(att.name).toBe('a.txt');
    expect(att.blob).toBeInstanceOf(Blob);
    expect(att.blob.size).toBe(blob.size);
    expect(att.blob.type).toBe('text/plain');
    expect(await att.blob.text()).toBe('conteudo-do-anexo');
  });
});

test('entrar em "perdido" zera o ciclo de follow-up', async () => {
  await upsertLead({ id: 'fu@c.us', stage: 'atendimento', followupAttempts: 2, followupLastAt: '2026-12-01T10:00:00Z' });
  await setStage('fu@c.us', 'perdido');
  expect(await getLead('fu@c.us')).toMatchObject({ stage: 'perdido', followupAttempts: 0, followupLastAt: null });
});
