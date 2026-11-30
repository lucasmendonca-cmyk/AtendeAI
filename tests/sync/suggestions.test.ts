// @vitest-environment node
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test } from 'vitest';
import { db } from '../../src/crm/db';
import { findByShortcut, saveQuickReply } from '../../src/crm/repo';
import type { QuickReply } from '../../src/shared/types';
import { memoryFolder } from '../../src/sync/folder';
import { acceptSuggestion, listSuggestionsFor, rejectSuggestion, sendSuggestion } from '../../src/sync/suggestions';

const att = (name: string, mime = 'application/octet-stream') => ({ id: 'a-' + name, name, mime, size: 3, blob: new Blob(['abc'], { type: mime }) });
const reply = (shortcut: string, attachments: QuickReply['attachments'] = []): QuickReply => ({ id: 'q', shortcut, text: 'Segue', attachments, order: 0 });

beforeEach(async () => { await db.quickReplies.clear(); });

describe('sugestões de resposta', () => {
  test('sugestão com anexos aceita em 1 clique', async () => {
    const f = memoryFolder();
    const id = await sendSuggestion(f, reply('/tabela', [att('tabela.xlsx', 'application/vnd.ms-excel'), att('foto.jpg', 'image/jpeg')]), ['s2']);
    expect(JSON.parse(f.files.get(`gerente/sugestoes/${id}.json`) as string)).toMatchObject({ id, kind: 'resposta', to: ['s2'], shortcut: '/tabela' });
    const [s] = await listSuggestionsFor(f, 's2');
    expect(s.id).toBe(id);
    const q = await acceptSuggestion(f, s, 'pc2');
    expect(q.attachments.map((a) => a.name)).toEqual(['tabela.xlsx', 'foto.jpg']);
    expect(q.attachments[1].blob.type).toBe('image/jpeg');
    expect(await q.attachments[0].blob.text()).toBe('abc');
    expect((await findByShortcut('/tabela'))?.text).toBe('Segue');
    expect((await db.quickReplies.get(q.id))?.attachments).toHaveLength(2);
    expect(await listSuggestionsFor(f, 's2')).toEqual([]);
  });

  test('vendedor só vê o que foi enviado a ele; resposta de um não esconde dos outros', async () => {
    const f = memoryFolder();
    const id = await sendSuggestion(f, reply('/oi'), ['s1', 's2']);
    expect(await listSuggestionsFor(f, 's3')).toEqual([]);
    const [a] = await listSuggestionsFor(f, 's1');
    await rejectSuggestion(f, a, 'pc1');
    expect(await listSuggestionsFor(f, 's1')).toEqual([]);
    expect((await listSuggestionsFor(f, 's2')).map((x) => x.id)).toEqual([id]);
    expect(await findByShortcut('/oi')).toBeUndefined();
    expect(JSON.parse(f.files.get('pcs/pc1/respostas.json') as string).items[0]).toMatchObject({ suggestionId: id, sellerId: 's1', result: 'recusada' });
  });

  test('atalho já existente ganha sufixo', async () => {
    const f = memoryFolder();
    await saveQuickReply({ id: 'local', shortcut: '/tabela', text: 'minha', attachments: [], order: 0 });
    await sendSuggestion(f, reply('/tabela'), ['s2']);
    const [s] = await listSuggestionsFor(f, 's2');
    const q = await acceptSuggestion(f, s, 'pc2');
    expect(q.shortcut).toBe('/tabela-2');
    expect((await findByShortcut('/tabela'))?.text).toBe('minha');
    expect(q.order).toBe(1);
  });

  test('aceitar de novo (resposta não chegou à pasta) não duplica a cópia', async () => {
    const f = memoryFolder();
    await sendSuggestion(f, reply('/x'), ['s2']);
    const [s] = await listSuggestionsFor(f, 's2');
    await acceptSuggestion(f, s, 'pc2');
    f.files.delete('pcs/pc2/respostas.json');
    const q = await acceptSuggestion(f, s, 'pc2');
    expect(q.shortcut).toBe('/x');
    expect(await db.quickReplies.count()).toBe(1);
  });

  test('arquivo com nome estranho ou anexo ausente não quebra', async () => {
    const f = memoryFolder();
    await f.writeText('gerente/sugestoes/..%2Fx.json', '{}');
    await f.writeText('gerente/sugestoes/ruim.json', 'não é json');
    const id = await sendSuggestion(f, reply('/a', [att('a.pdf')]), ['s2']);
    const [s] = await listSuggestionsFor(f, 's2');
    expect(s.id).toBe(id);
    f.files.delete(`gerente/sugestoes/${id}/${s.attachments[0].id}`);
    await expect(acceptSuggestion(f, s, 'pc2')).rejects.toThrow('a.pdf');
    expect(await db.quickReplies.count()).toBe(0);
  });
});

describe('limpeza de sugestões antigas', () => {
  const DAY = 86_400_000;
  test('apaga as com mais de 30 dias respondidas por todos; mantém as recentes e as pendentes', async () => {
    const { purgeSuggestions } = await import('../../src/sync/suggestions');
    const f = memoryFolder();
    const old = await sendSuggestion(f, reply('/a', [att('a.pdf')]), ['s1', 's2']);
    const pending = await sendSuggestion(f, reply('/b'), ['s1']);
    const recent = await sendSuggestion(f, reply('/c'), ['s1']);
    for (const id of [old, pending]) {
      const m = JSON.parse(f.files.get(`gerente/sugestoes/${id}.json`) as string);
      f.files.set(`gerente/sugestoes/${id}.json`, JSON.stringify({ ...m, at: new Date(Date.now() - 31 * DAY).toISOString() }));
    }
    const [a1] = await listSuggestionsFor(f, 's1');
    const forS1 = (await listSuggestionsFor(f, 's1')).find((s) => s.id === old)!;
    const forS2 = (await listSuggestionsFor(f, 's2')).find((s) => s.id === old)!;
    void a1;
    await rejectSuggestion(f, forS1, 'pc1');
    expect(await purgeSuggestions(f, new Date(), ['s1', 's2'])).toBe(0); // s2 ainda não respondeu
    await acceptSuggestion(f, forS2, 'pc2');
    expect(await purgeSuggestions(f, new Date(), ['s1', 's2'])).toBe(1);
    expect([...f.files.keys()].filter((k) => k.includes(old))).toEqual([]);
    expect(f.files.has(`gerente/sugestoes/${pending}.json`)).toBe(true);
    expect(f.files.has(`gerente/sugestoes/${recent}.json`)).toBe(true);
  });
});
