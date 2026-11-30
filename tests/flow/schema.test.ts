import { describe, expect, test } from 'vitest';
import { EXAMPLE_FLOW, validateFlow, type Flow, type Block } from '../../src/flow/schema';

const ex3: Flow = EXAMPLE_FLOW;
const pos = { x: 0, y: 0 };
const fb = { repeat: 2, then: 'transferir' as const, message: 'Não entendi.' };

function menuChain(n: number): Flow {
  const blocks: Block[] = [];
  for (let i = 1; i <= n; i++) {
    blocks.push({
      id: `m${i}`, position: pos, type: 'menu', text: 'Escolha',
      options: [{ key: '1', label: 'Seguir', keywords: ['seguir'], next: i === n ? 'fim' : `m${i + 1}` }],
    });
  }
  blocks.push({ id: 'fim', position: pos, type: 'conclusao' });
  return { version: 1, id: 'c', name: 'Cadeia', startId: 'm1', fallback: fb, blocks };
}

function loopFlow(): Flow {
  return {
    version: 1, id: 'l', name: 'Laço', startId: 'a', fallback: fb,
    blocks: [
      { id: 'a', position: pos, type: 'mensagem', text: 'a', next: 'b' },
      { id: 'b', position: pos, type: 'mensagem', text: 'b', next: 'a' },
      { id: 'fim', position: pos, type: 'conclusao' },
    ],
  };
}

const codes = (r: any) => (r.errors as any[]).map((e) => e.code);

describe('validateFlow', () => {
  test('exemplo válido', () => expect(validateFlow(ex3).ok).toBe(true));
  test('órfão e destino inexistente', () => {
    const f = structuredClone(ex3);
    f.blocks.push({ id: 'x', position: pos, type: 'conclusao' });
    (f.blocks[0] as any).next = 'zz';
    expect(codes(validateFlow(f))).toEqual(expect.arrayContaining(['orfao', 'destino_inexistente']));
  });
  test('sem final', () => {
    const f = structuredClone(ex3);
    f.blocks = f.blocks.filter((b) => b.type !== 'conclusao' && b.type !== 'transferencia');
    expect(codes(validateFlow(f))).toContain('sem_final');
  });
  test('4 níveis de menu é recusado', () => expect((validateFlow(menuChain(4)) as any).errors[0].code).toBe('menu_profundo'));
  test('3 níveis aceito', () => expect(validateFlow(menuChain(3)).ok).toBe(true));
  test('ciclo sem saída', () => expect(codes(validateFlow(loopFlow()))).toContain('caminho_sem_final'));
  test('startId inexistente', () => {
    const f = structuredClone(ex3); f.startId = 'nada';
    expect(codes(validateFlow(f))).toContain('sem_inicio');
  });
  test('ciclo com saída é aceito (voltar ao menu)', () => {
    const f = structuredClone(ex3);
    f.blocks[2] = { id: 'b3', position: pos, type: 'mensagem', text: 'Tabela', next: 'b2' };
    expect(validateFlow(f).ok).toBe(true);
  });
  test('condicao: yes/no inexistentes', () => {
    const f = structuredClone(ex3);
    f.blocks.push({ id: 'c', position: pos, type: 'condicao', variable: 'v', op: 'vazio', value: '', yes: 'b3', no: 'q' });
    f.blocks[0] = { ...f.blocks[0], next: 'c' } as Block;
    const r = validateFlow(f) as any;
    expect(r.errors.find((e: any) => e.code === 'destino_inexistente').blockId).toBe('c');
  });
  test('ação etapa exige etapa válida', () => {
    const f: any = structuredClone(ex3);
    f.blocks[0] = { id: 'b1', position: pos, type: 'acao', action: 'etapa', value: 'xyz', next: 'b2' };
    expect(codes(validateFlow(f))).toContain('etapa_inexistente');
    f.blocks[0].value = 'perdido';
    expect(validateFlow(f).ok).toBe(true);
  });
  test('ação campo exige field', () => {
    const f: any = structuredClone(ex3);
    f.blocks[0] = { id: 'b1', position: pos, type: 'acao', action: 'campo', value: 'x', next: 'b2' };
    expect(codes(validateFlow(f))).toContain('formato');
    f.blocks[0].field = 'cidade';
    expect(validateFlow(f).ok).toBe(true);
  });
  test('todos os tipos de bloco são aceitos', () => {
    const f: Flow = {
      version: 1, id: 't', name: 'Todos', startId: 'a', fallback: fb,
      blocks: [
        { id: 'a', position: pos, type: 'pergunta', text: 'Nome?', variable: 'nome', next: 'b' },
        { id: 'b', position: pos, type: 'condicao', variable: 'nome', op: 'contem', value: 'x', yes: 'c', no: 'd' },
        { id: 'c', position: pos, type: 'acao', action: 'etiqueta', value: 'vip', next: 'd' },
        { id: 'd', position: pos, type: 'ia', prompt: 'Responda', next: 'e' },
        { id: 'e', position: pos, type: 'transferencia', reason: 'fim', text: 'Já vou chamar' },
      ],
    };
    expect(validateFlow(f).ok).toBe(true);
  });
});

// O nível de um menu é o MENOR número de menus até ele: D é alcançável por S->A->C->D (3 menus), então é aceito.
test('nível de menu usa o caminho mais curto (S/A/B/C/D aceito)', () => {
  const m = (id: string, ...nexts: string[]): Block => ({
    id, position: pos, type: 'menu', text: 't',
    options: nexts.map((n, i) => ({ key: String(i + 1), label: n, keywords: [], next: n })),
  });
  const f: Flow = {
    version: 1, id: 'r', name: 'R', startId: 'S', fallback: fb,
    blocks: [
      { id: 'S', position: pos, type: 'condicao', variable: 'v', op: 'vazio', value: '', yes: 'A', no: 'B' },
      m('A', 'B', 'C'), m('B', 'A', 'fim'), m('C', 'D'), m('D', 'fim'),
      { id: 'fim', position: pos, type: 'conclusao' },
    ],
  };
  const r = validateFlow(f) as any;
  expect(r.ok).toBe(true);
});

test('voltar ao menu não aumenta o nível', () => {
  const f = structuredClone(menuChain(3));
  (f.blocks[2] as any).options.push({ key: '2', label: 'Voltar', keywords: [], next: 'm1' });
  expect(validateFlow(f).ok).toBe(true);
});

test('cadeia longa de condições que se juntam valida rápido', () => {
  const blocks: Block[] = [
    { id: 'm', position: pos, type: 'menu', text: 't', options: [{ key: '1', label: 'a', keywords: [], next: 'c0' }] },
  ];
  for (let i = 0; i < 100; i++) {
    const nx = i === 99 ? 'fim' : `c${i + 1}`;
    blocks.push({ id: `c${i}`, position: pos, type: 'condicao', variable: 'v', op: 'vazio', value: '', yes: nx, no: nx });
  }
  blocks.push({ id: 'fim', position: pos, type: 'conclusao' });
  const f: Flow = { version: 1, id: 'p', name: 'P', startId: 'm', fallback: fb, blocks };
  const t0 = performance.now();
  expect(validateFlow(f).ok).toBe(true);
  expect(performance.now() - t0).toBeLessThan(200);
});

describe('validateFlow: formato', () => {
  const bad = (v: unknown) => {
    const r = validateFlow(v) as any;
    expect(r.ok).toBe(false);
    expect(new Set(codes(r))).toEqual(new Set(['formato']));
    return r;
  };
  test.each([null, undefined, 42, 'x', []])('entrada inválida %p não lança', (v) => { bad(v); });
  test('sem blocks', () => {
    const f: any = structuredClone(ex3); delete f.blocks;
    expect(bad(f).errors.map((e: any) => e.message)).toContain('O fluxo precisa de uma lista de blocos ("blocks").');
  });
  test('tipo de bloco desconhecido', () => { const f: any = structuredClone(ex3); f.blocks[0].type = 'foo'; bad(f); });
  test('menu sem opções', () => {
    const f: any = structuredClone(ex3); f.blocks[1].options = [];
    const r = bad(f);
    expect(r.errors).toEqual([{ code: 'formato', blockId: 'b2', message: 'O menu "b2" precisa de pelo menos uma opção.' }]);
  });
  test('menu sem texto e com opção inválida reporta os dois', () => {
    const f: any = structuredClone(ex3); delete f.blocks[1].text; f.blocks[1].options[0] = { key: 1 };
    const r = bad(f);
    expect(r.errors).toHaveLength(2);
    expect(r.errors.every((e: any) => e.blockId === 'b2')).toBe(true);
  });
  test('mais de 300 blocos', () => {
    const f: any = structuredClone(ex3);
    for (let i = 0; i < 300; i++) f.blocks.push({ id: `x${i}`, position: pos, type: 'conclusao' });
    expect(bad(f).errors[0].message).toBe('Fluxo grande demais (máximo 300 blocos).');
  });
  test('ids duplicados', () => {
    const f: any = structuredClone(ex3); f.blocks[1].id = 'b1';
    expect(bad(f).errors).toEqual([{ code: 'formato', blockId: 'b1', message: 'Há mais de um bloco com o id "b1".' }]);
  });
  test('versão errada', () => { const f: any = structuredClone(ex3); f.version = 2; bad(f); });
  test('fallback inválido', () => { const f: any = structuredClone(ex3); f.fallback.then = 'x'; bad(f); });
  test('position inválida', () => { const f: any = structuredClone(ex3); f.blocks[0].position = { x: 'a', y: 0 }; bad(f); });
  test('mensagem sem next string', () => { const f: any = structuredClone(ex3); f.blocks[0].next = 5; bad(f); });
  test('JSON round-trip do exemplo', () => expect(validateFlow(JSON.parse(JSON.stringify(ex3))).ok).toBe(true));
});
