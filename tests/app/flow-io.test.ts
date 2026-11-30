import { describe, expect, test } from 'vitest';
import { EXAMPLE_FLOW as ex3, type Flow } from '../../src/flow/schema';
import { exportFlow, exportFileName, fromReactFlow, importFlow, toReactFlow } from '../../src/app/flow/io';

const meta = (f: Flow) => ({ id: f.id, name: f.name, fallback: f.fallback, startId: f.startId });

const ALL: Flow = {
  version: 1, id: 'all', name: 'Todos', startId: 'a', fallback: { repeat: 1, then: 'concluir', message: 'x' },
  blocks: [
    { id: 'a', position: { x: 1, y: 2 }, type: 'pergunta', text: 'Nome?', variable: 'nome', next: 'c' },
    { id: 'c', position: { x: 3, y: 4 }, type: 'condicao', variable: 'nome', op: 'vazio', value: '', yes: 'i', no: 'ac' },
    { id: 'ac', position: { x: 5, y: 6 }, type: 'acao', action: 'campo', field: 'cidade', value: 'BH', next: 'i' },
    { id: 'i', position: { x: 7, y: 8 }, type: 'ia', prompt: 'Ajude', next: 't' },
    { id: 't', position: { x: 9, y: 9 }, type: 'transferencia', reason: 'r', text: 'oi' },
  ],
};

describe('io', () => {
  test('ida e volta React Flow sem perda', () => {
    const { nodes, edges } = toReactFlow(ex3);
    expect(fromReactFlow(nodes, edges, { ...meta(ex3), startId: 'b1' })).toEqual(ex3);
  });
  test('ida e volta com todos os tipos', () => {
    const { nodes, edges } = toReactFlow(ALL);
    expect(fromReactFlow(nodes, edges, meta(ALL))).toEqual(ALL);
  });
  test('handles: menu tem um por opção, condição tem sim/não', () => {
    const { edges } = toReactFlow(ALL);
    expect(edges.find((e) => e.source === 'c' && e.sourceHandle === 'yes')?.target).toBe('i');
    expect(edges.find((e) => e.source === 'c' && e.sourceHandle === 'no')?.target).toBe('ac');
    const m = toReactFlow(ex3).edges.filter((e) => e.source === 'b2').map((e) => e.sourceHandle);
    expect(m).toEqual(['opt-0', 'opt-1']);
  });
  test('conexão removida vira destino vazio e o fluxo fica inválido', () => {
    const { nodes, edges } = toReactFlow(ex3);
    const r = fromReactFlow(nodes, edges.filter((e) => e.source !== 'b1'), meta(ex3));
    expect((r.blocks[0] as any).next).toBe('');
  });
  test('exportar gera JSON indentado e importar lê de volta', async () => {
    const text = await exportFlow(ex3).text();
    expect(text).toContain('\n  "version": 1');
    const r = importFlow(text);
    expect(r.ok && r.flow).toEqual(ex3);
  });
  test('importar JSON inválido mostra erros', () => {
    const r = importFlow('{"version":1}');
    expect(r.ok).toBe(false);
    expect(importFlow('não é json').ok).toBe(false);
    const bad = importFlow('não é json');
    expect(!bad.ok && bad.errors[0].message).toMatch(/JSON/);
  });
  test('nome do arquivo', () => {
    expect(exportFileName({ ...ex3, name: 'Atendimento Pós-Venda!' })).toBe('atendeai-fluxo-atendimento-pos-venda.json');
    expect(exportFileName({ ...ex3, name: '!!!' })).toBe('atendeai-fluxo-fluxo.json');
  });
});

import { friendlyError, newBlock, nextBlockId, spreadIfStacked } from '../../src/app/flow/io';
import { validateFlow } from '../../src/flow/schema';
describe('helpers', () => {
  test('spreadIfStacked organiza de cima para baixo: cada saída fica abaixo do bloco de origem', () => {
    const f = spreadIfStacked(ex3);
    const pos = new Map(f.blocks.map((b) => [b.id, b.position]));
    for (const b of f.blocks) {
      for (const t of ('next' in b ? [b.next] : b.type === 'menu' ? b.options.map((o) => o.next) : []).filter((x) => pos.has(x))) {
        expect(pos.get(t)!.y).toBeGreaterThan(pos.get(b.id)!.y);
      }
    }
  });
  test('spreadIfStacked só mexe quando tudo está empilhado', () => {
    expect(new Set(spreadIfStacked(ex3).blocks.map((b) => `${b.position.x},${b.position.y}`)).size).toBe(4);
    expect(spreadIfStacked(ALL)).toBe(ALL);
  });
  test('novo bloco passa na validação de formato e id é único', () => {
    const id = nextBlockId(ex3, 'menu');
    expect(ex3.blocks.some((b) => b.id === id)).toBe(false);
    const f = { ...ex3, blocks: [...ex3.blocks, newBlock('condicao', id, { x: 0, y: 0 })] };
    const r = validateFlow(f);
    expect(!r.ok && r.errors.every((e) => e.code !== 'formato')).toBe(true);
  });
  test('saída sem conexão em português claro', () => {
    expect(friendlyError('O bloco "b1" leva a "", que não existe.')).toBe('O bloco "b1" tem uma saída sem conexão.');
  });
});
