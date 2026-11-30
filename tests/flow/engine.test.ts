import { describe, expect, test } from 'vitest';
import { EXAMPLE_FLOW, type Flow } from '../../src/flow/schema';
import { resumeAfterAi, startSession, step } from '../../src/flow/engine';

const ex3 = EXAMPLE_FLOW;
const P = { x: 0, y: 0 };

test('fluxo de 3 blocos responde corretamente', () => {
  const a = startSession(ex3, 'L', { nome: 'Ana' });
  expect(a.effects).toEqual([{ kind: 'send', text: 'Olá, Ana!', blockId: 'b1' }, { kind: 'send', text: '1 Preços 2 Atendente', blockId: 'b2' }]);
  expect(a.session.at).toBe('b2');
  const b = step(ex3, a.session, '1');
  expect(b.effects).toEqual([{ kind: 'send', text: 'Tabela: ...', blockId: 'b3' }, { kind: 'conclude', blockId: 'b3' }]);
  expect(b.session.done).toBe(true);
});
test('palavra-chave sem acento leva à transferência com motivo e bloco', () => {
  const s = startSession(ex3, 'L', {}).session;
  expect(step(ex3, s, 'quero um ATENDENTE').effects).toContainEqual({ kind: 'transfer', reason: 'Pediu atendente', blockId: 'b4' });
});
test('palavra-chave com acento no fluxo casa com entrada sem acento', () => {
  const s = startSession(ex3, 'L', {}).session;
  expect(step(ex3, s, 'qual o PRECO?').effects).toContainEqual({ kind: 'conclude', blockId: 'b3' });
});
test('fallback repete 2 vezes e depois transfere', () => {
  let s = startSession(ex3, 'L', {}).session;
  const r1 = step(ex3, s, 'xyz');
  expect(r1.effects).toEqual([{ kind: 'send', text: 'Não entendi.', blockId: 'b2' }, { kind: 'send', text: '1 Preços 2 Atendente', blockId: 'b2' }]);
  expect(r1.session.misses).toBe(1);
  s = step(ex3, r1.session, 'xyz').session;
  expect(step(ex3, s, 'xyz').effects).toContainEqual({ kind: 'transfer', reason: 'Não entendeu (fallback)', blockId: 'b2' });
});
test('fallback concluir emite conclude no bloco do menu', () => {
  const f: Flow = { ...ex3, fallback: { repeat: 0, then: 'concluir', message: 'x' } };
  const s = startSession(f, 'L', {}).session;
  const r = step(f, s, 'xyz');
  expect(r.effects).toEqual([{ kind: 'conclude', blockId: 'b2' }]);
  expect(r.session.done).toBe(true);
});
test('sessão encerrada não gera efeitos', () => {
  const s = step(ex3, startSession(ex3, 'L', {}).session, '1').session;
  expect(step(ex3, s, '2').effects).toEqual([]);
});

describe('blocos', () => {
  const flow: Flow = {
    version: 1, id: 'g', name: 'g', startId: 'q',
    fallback: { repeat: 1, then: 'transferir', message: 'n' },
    blocks: [
      { id: 'q', position: P, type: 'pergunta', text: 'Nome?', variable: 'nome', next: 'c' },
      { id: 'c', position: P, type: 'condicao', variable: 'nome', op: 'igual', value: 'jose', yes: 'a1', no: 'v' },
      { id: 'v', position: P, type: 'condicao', variable: 'x', op: 'vazio', value: '', yes: 'a2', no: 'a2' },
      { id: 'a1', position: P, type: 'acao', action: 'etiqueta', value: 'vip', next: 'a3' },
      { id: 'a3', position: P, type: 'acao', action: 'etapa', value: 'atendimento', next: 'a4' },
      { id: 'a4', position: P, type: 'acao', action: 'campo', field: 'cidade', value: 'BH {nome}', next: 'i' },
      { id: 'i', position: P, type: 'ia', prompt: 'Ajude {nome}', next: 'e' },
      { id: 'e', position: P, type: 'conclusao' },
      { id: 'a2', position: P, type: 'transferencia', reason: 'r', text: 'Já te passo, {nome}{x}.' },
    ],
  };
  test('pergunta guarda variável (trim), condição igual normalizada, ações e ia', () => {
    const a = startSession(flow, 'L', {});
    expect(a.effects).toEqual([{ kind: 'send', text: 'Nome?', blockId: 'q' }]);
    const b = step(flow, a.session, '  JOSÉ ');
    expect(b.session.vars.nome).toBe('JOSÉ');
    expect(b.effects).toEqual([
      { kind: 'tag', value: 'vip' }, { kind: 'stage', value: 'atendimento' },
      { kind: 'field', field: 'cidade', value: 'BH JOSÉ' }, { kind: 'ai', prompt: 'Ajude JOSÉ', blockId: 'i' },
    ]);
    expect(b.session.at).toBe('i');
    expect(b.session.done).toBe(false);
    expect(step(flow, b.session, 'oi').effects).toEqual([]);
    const c = resumeAfterAi(flow, b.session, 'i', 'resposta ia');
    expect(c.effects).toEqual([{ kind: 'send', text: 'resposta ia', blockId: 'i' }, { kind: 'conclude', blockId: 'e' }]);
    expect(c.session.done).toBe(true);
  });
  test('vazio e variável inexistente interpolada como vazio; transferência com texto', () => {
    const b = step(flow, startSession(flow, 'L', {}).session, 'maria');
    expect(b.effects).toEqual([
      { kind: 'send', text: 'Já te passo, maria.', blockId: 'a2' },
      { kind: 'transfer', reason: 'r', blockId: 'a2' },
    ]);
  });
  test('resumeAfterAi ignora bloco que não está aguardando a IA', () => {
    const s = startSession(flow, 'L', {}).session;
    expect(resumeAfterAi(flow, s, 'i', 'x').effects).toEqual([]);
  });
  test('contem normalizado', () => {
    const f: Flow = {
      ...flow, startId: 'k',
      blocks: [
        { id: 'k', position: P, type: 'condicao', variable: 'v', op: 'contem', value: 'Ação', yes: 'e', no: 'a2' },
        flow.blocks[7], flow.blocks[8],
      ],
    };
    expect(startSession(f, 'L', { v: 'sua ACAO aqui' }).effects).toEqual([{ kind: 'conclude', blockId: 'e' }]);
  });
});

test('proteção contra loop', () => {
  const f: Flow = {
    version: 1, id: 'l', name: 'l', startId: 'a', fallback: { repeat: 0, then: 'transferir', message: '' },
    blocks: [
      { id: 'a', position: P, type: 'acao', action: 'etiqueta', value: 't', next: 'b' },
      { id: 'b', position: P, type: 'acao', action: 'etiqueta', value: 't', next: 'a' },
    ],
  };
  const r = startSession(f, 'L', {});
  expect(r.effects.at(-1)).toMatchObject({ kind: 'transfer', reason: 'Fluxo em loop' });
  expect(r.effects.filter((e) => e.kind === 'tag').length).toBeLessThanOrEqual(50);
  expect(r.session.done).toBe(true);
});
