# Formato dos fluxos (JSON)

Um fluxo é o roteiro do robô de atendimento: uma lista de blocos ligados entre si. Este documento descreve o arquivo JSON usado para importar e exportar fluxos.

## Estrutura do fluxo

| Campo | Tipo | Descrição |
|---|---|---|
| `version` | número | Sempre `1`. |
| `id` | texto | Identificador do fluxo. |
| `name` | texto | Nome do fluxo, como aparece na lista. |
| `startId` | texto | `id` do bloco por onde a conversa começa. |
| `blocks` | lista | Os blocos do fluxo (veja abaixo). |
| `fallback` | objeto | O que fazer quando o cliente responde algo que o robô não entende. |

### `fallback`

| Campo | Tipo | Descrição |
|---|---|---|
| `repeat` | número inteiro (0 ou mais) | Quantas vezes o robô repete a pergunta antes de desistir. |
| `then` | `"transferir"` ou `"concluir"` | O que fazer depois de esgotar as repetições. |
| `message` | texto | Mensagem enviada ao cliente quando não entendeu. |

## Campos comuns a todo bloco

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | texto | Único dentro do fluxo. |
| `position` | `{ "x": número, "y": número }` | Posição do bloco no editor visual. |
| `type` | texto | Tipo do bloco (veja abaixo). |

## Tipos de bloco

### `mensagem`
Envia um texto e segue adiante.
- `text` (texto): mensagem. Pode usar variáveis como `{nome}`.
- `next` (texto): `id` do próximo bloco.

### `menu`
Mostra opções e segue conforme a escolha do cliente.
- `text` (texto): mensagem com as opções.
- `options` (lista, ao menos 1 item), cada uma com:
  - `key` (texto): o que o cliente digita, por exemplo `"1"`.
  - `label` (texto): nome da opção.
  - `keywords` (lista de textos): palavras que também escolhem a opção.
  - `next` (texto): `id` do bloco para onde a opção leva.

### `pergunta`
Pergunta algo e guarda a resposta.
- `text` (texto): a pergunta.
- `variable` (texto): nome da variável onde a resposta fica guardada.
- `next` (texto): próximo bloco.

### `condicao`
Escolhe o caminho conforme o valor de uma variável.
- `variable` (texto): variável a conferir.
- `op`: `"igual"`, `"contem"` ou `"vazio"`.
- `value` (texto): valor de comparação (ignorado em `"vazio"`, mas o campo deve existir).
- `yes` (texto): bloco se a condição for verdadeira.
- `no` (texto): bloco se for falsa.

### `acao`
Faz uma alteração no contato e segue adiante.
- `action`: `"etiqueta"` (aplica uma etiqueta), `"etapa"` (muda a etapa do contato) ou `"campo"` (preenche um campo).
- `value` (texto): a etiqueta, a etapa ou o valor do campo.
  - Em `"etapa"`, o valor precisa ser uma destas etapas: `novo`, `atendimento`, `aguardando`, `perdido`, `concluido`.
- `field` (texto): nome do campo. Obrigatório quando `action` é `"campo"`.
- `next` (texto): próximo bloco.

### `ia`
Deixa a IA responder usando uma instrução.
- `prompt` (texto): instrução para a IA.
- `next` (texto): próximo bloco.

### `transferencia` (final)
Passa a conversa para uma pessoa.
- `reason` (texto): motivo, mostrado ao atendente.
- `text` (texto, opcional): mensagem enviada ao cliente.

### `conclusao` (final)
Encerra o atendimento automático.
- `text` (texto, opcional): mensagem final enviada ao cliente.

## Regras de validação

Se alguma regra for quebrada, o fluxo é recusado com uma mensagem em português dizendo o que corrigir.

1. **Formato** (`formato`): o JSON precisa ter todos os campos acima com o tipo certo, sem ids repetidos, sem tipo de bloco desconhecido e com pelo menos uma opção em cada menu.
2. **Início** (`sem_inicio`): o `startId` precisa ser o `id` de um bloco existente.
3. **Destinos** (`destino_inexistente`): todo `next`, `yes`, `no` e `next` de opção de menu precisa apontar para um bloco que existe.
4. **Blocos soltos** (`orfao`): todo bloco precisa ser alcançável a partir do início.
5. **Final** (`sem_final`): precisa existir pelo menos um bloco `transferencia` ou `conclusao`.
6. **Todo caminho termina** (`caminho_sem_final`): de qualquer bloco alcançável tem de existir um caminho até uma `transferencia` ou `conclusao`. Isso impede laços sem saída. Voltar a um bloco anterior (por exemplo, ao menu) é permitido, desde que haja uma saída.
7. **Menus aninhados** (`menu_profundo`): o cliente nunca precisa passar por mais de 3 menus para chegar a qualquer ponto do fluxo. Conta-se o menor número de menus entre o início e cada bloco; voltar a um menu anterior não aumenta essa conta.

O código `ciclo_sem_saida` está reservado no tipo de erro, mas hoje laços sem saída são reportados como `caminho_sem_final`.

## Exemplo completo

Um fluxo com 4 blocos: uma saudação, um menu e dois finais.

```json
{
  "version": 1,
  "id": "f",
  "name": "Exemplo",
  "startId": "b1",
  "fallback": { "repeat": 2, "then": "transferir", "message": "Não entendi." },
  "blocks": [
    { "id": "b1", "position": { "x": 0, "y": 0 }, "type": "mensagem", "text": "Olá, {nome}!", "next": "b2" },
    {
      "id": "b2", "position": { "x": 0, "y": 0 }, "type": "menu", "text": "1 Preços 2 Atendente",
      "options": [
        { "key": "1", "label": "Preços", "keywords": ["preço", "valor"], "next": "b3" },
        { "key": "2", "label": "Atendente", "keywords": ["atendente", "humano"], "next": "b4" }
      ]
    },
    { "id": "b3", "position": { "x": 0, "y": 0 }, "type": "conclusao", "text": "Tabela: ..." },
    { "id": "b4", "position": { "x": 0, "y": 0 }, "type": "transferencia", "reason": "Pediu atendente" }
  ]
}
```
