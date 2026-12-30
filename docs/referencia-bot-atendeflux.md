# Tela de configurações do bot do AtendeFlux

Referência para refazer a tela na AtendeAI (extensão do Chrome).

- **Origem:** código do AtendeFlux 0.9.0 (branch `main`, commit `2b5cc13`). O documento saiu da leitura do código; nenhuma tela foi aberta para escrevê-lo. O fluxo e a automação do exemplo passaram nos validadores do próprio AtendeFlux.
- **Nomes:** textos entre aspas são os que aparecem na tela. Nomes em `código` são os campos reais.
- **Exemplos:** todos os dados são fictícios. Não há chaves, licenças nem dados de clientes.
- **Fatos e sugestões:** as seções 1 a 6 descrevem o que existe hoje. As sugestões para a AtendeAI estão só na seção 7.

## Sumário

- [Visão geral](#visão-geral)
- [1. Estrutura e navegação](#1-estrutura-e-navegação)
- [2. Campos e opções](#2-campos-e-opções)
- [3. Fluxos e automações](#3-fluxos-e-automações)
- [4. Regras do bot](#4-regras-do-bot)
- [5. Visual e usabilidade](#5-visual-e-usabilidade)
- [6. Dados](#6-dados)
- [7. O que aproveitar na AtendeAI](#7-o-que-aproveitar-na-atendeai)

---

## Visão geral

No AtendeFlux o "bot" não é uma tela só. São três peças que respondem o cliente, mais uma chave na conversa:

| Peça | Onde fica | O que faz |
|---|---|---|
| **Agentes de IA** | `/agents` | Tela principal. IA que conversa, regras de passagem ao humano e Kanban |
| **Fluxos** | `/flows` | Roteiro fixo com menus, perguntas e ramificações |
| **Automações** | `/automations` | "Quando acontecer X, faça Y", com espera e condição de horário |
| **Chave Bot/Humano** | Topo da conversa, na Caixa de entrada | Liga ou pausa o bot naquela conversa |

### Quem responde primeiro

Cada mensagem recebida passa por esta ordem. Quem "consome" a mensagem impede os seguintes de responder:

1. **Número principal** (o seu): a mensagem é tratada como comando, não como cliente.
2. **Fluxo** em andamento, ou fluxo cujo gatilho casou.
3. **Automação** parada em "Aguardar resposta antes de continuar".
4. **Automações** cujo gatilho casou.
5. **IA**, se nada acima respondeu.

### O que não existe hoje

Para você não procurar na hora de refazer:

- Horário de funcionamento próprio do bot. Só dá para simular com uma Automação (ver [4.1](#41-horário-e-mensagem-fora-do-horário)).
- Variável com o nome do cliente em Fluxos e Automações, e saudação automática (bom dia, boa tarde, boa noite).
- Simulador de Fluxos. A Área de testes testa apenas a IA.
- Botão de duplicar em Fluxos (Automações tem).
- Tela para exportar ou importar a configuração.

---

## 1. Estrutura e navegação

### 1.1 Como chegar

Menu lateral, grupo "Principal": Painel, Caixa de entrada, Notificações, Contatos, Pipelines, Tempo de atendimento, Disparos, **Automações**, **Fluxos** (selo "Beta"), **Agentes de IA**, Configurações, Origem dos leads. O usuário pode arrastar os itens para mudar a ordem.

| Tela | Rota |
|---|---|
| Agentes de IA | `/agents` |
| Lista de fluxos | `/flows` |
| Editor de um fluxo | `/flows/[id]` |
| Execuções de um fluxo | `/flows/[id]/runs` |
| Lista de automações | `/automations` |
| Nova automação | `/automations/new` (aceita `?template=out_of_office`) |
| Editar automação | `/automations/[id]/edit` |
| Registros da automação | `/automations/[id]/logs` |
| Horário de atendimento | `/settings?tab=hours` |

### 1.2 Agentes de IA: abas em ordem

Título "Agentes de IA", com a descrição "Seu agente de IA com chave própria — configure-o e experimente na Área de testes antes que ele responda aos clientes na caixa de entrada."

| Ordem | Aba | Ícone | Conteúdo |
|---|---|---|---|
| 1 | **Área de testes** (`playground`) | Sparkles | Chat para testar a IA |
| 2 | **Configuração** (`setup`) | Settings2 | Todos os campos do bot |
| 3 | **Uso** (`usage`) | BarChart3 | Consumo de tokens. Só proprietário e administrador |

A tela abre em **Configuração** se a IA ainda não foi configurada. Depois disso, abre em **Área de testes**.

### 1.3 Aba Configuração: seções em ordem

```text
Configuração do agente
┌──────────────────────┐  ┌──────────────────────┐
│ IA principal         │  │ IA secundária        │
└──────────────────────┘  └──────────────────────┘
┌────────────────────────────────────────────────┐
│ Comportamento                                  │
└────────────────────────────────────────────────┘
┌────────────────────────────────────────────────┐
│ Base de conhecimento                           │
└────────────────────────────────────────────────┘
  Remover                              Salvar tudo
┌────────────────────────────────────────────────┐
│ Bot do WhatsApp                     Salvar bot │
│   Atendimento humano                           │
│   Kanban                                       │
└────────────────────────────────────────────────┘
```

Os cartões são recolhíveis. Quando a parte já está configurada, o cartão abre fechado e mostra um resumo de uma linha:

- IA principal: "Provedor · Modelo"
- IA secundária: "… · ligada" ou "… · desligada"
- Comportamento: "Assistente ligado · Resposta automática ligada · Prompt com 1840 caracteres"
- Bot do WhatsApp: "Avisos no seu número: sim · Kanban: ligado"

### 1.4 Quem pode mexer

| Ação | Papel mínimo |
|---|---|
| Alterar a configuração da IA e do bot | Administrador |
| Revelar a chave de API salva | Proprietário |
| Usar a Área de testes | Agente |
| Criar e editar fluxos | Agente |

Quem não pode editar vê os campos desabilitados e o aviso "Somente administradores e proprietários podem alterar a configuração de IA."

---

## 2. Campos e opções

Os valores padrão são os de uma conta nova.

### 2.1 IA principal

Texto do cartão: "Chave criptografada. Só o proprietário da conta pode exibi-la."

| Campo | Nome no código | Tipo | Padrão | O que faz | Depende de |
|---|---|---|---|---|---|
| Provedor | `provider` | Lista | OpenAI | Define qual serviço de IA responde. Trocar escolhe o primeiro modelo da lista e limpa a chave digitada | Nada |
| Modelo | `model` | Lista, com "Outro modelo (digitar)" | `gpt-5.4-mini` | Modelo usado nas respostas | Provedor |
| Nome técnico do modelo | `model` | Texto | Vazio | Permite usar um modelo fora da lista | "Outro modelo (digitar)" |
| Endereço da API (URL base) | `base_url` | Texto | Vazio, exemplo `https://api.exemplo.com/v1` | Endereço do serviço | Só aparece em Ollama e Outro |
| Chave de API | `api_key` | Senha, com olho para mostrar | Vazio | Chave do provedor. Depois de salva aparece como `••••` | Provedor. Trocar provedor ou endereço exige digitar a chave de novo |
| Chave de embeddings (opcional, busca semântica) | `embeddings_api_key` | Senha, em área recolhida | Vazio | Melhora a busca na Base de conhecimento. Usa `text-embedding-3-small`, da OpenAI | Nada |

**Provedores e modelos da lista:**

| Provedor na tela | Valor de `provider` | Modelos sugeridos |
|---|---|---|
| NVIDIA | `openai_compatible` | `nvidia/nemotron-3.5-lightning-30b-a3b`, `nvidia/nemotron-3-ultra-550b-a55b`, `openai/gpt-oss-20b` |
| Google Gemini | `openai_compatible` | `gemini-3.5-flash-lite`, `gemini-3.8-flash` |
| OpenAI (ChatGPT) | `openai` | `gpt-5.4-mini`, `gpt-5.4-nano` |
| Anthropic (Claude) | `anthropic` | `claude-haiku-5-5`, `claude-sonnet-5-6` |
| Ollama (no seu computador) | `openai_compatible` | `nemotron-3-nano:4b` |
| Outro (compatível com OpenAI) | `openai_compatible` | Digitado pelo usuário |

NVIDIA, Gemini e Ollama são atalhos: a tela preenche o `base_url` e grava `openai_compatible`.

**Botões:**

- **Testar chave:** faz uma chamada real ao provedor, sem salvar.
- **Salvar principal:** salva só provedor, modelo e chaves. Não mexe no prompt.
- Link "Não tem chave? Gere uma em {provedor}".

Se a credencial mudou, o servidor testa a chave antes de gravar. Chave inválida não é salva.

### 2.2 IA secundária

Texto do cartão: "Assume se a principal falhar ou demorar mais de 15 segundos." Começa só com o botão "Adicionar IA secundária".

| Campo | Nome na API | Tipo | Padrão | O que faz | Depende de |
|---|---|---|---|---|---|
| Provedor e modelo | `base_url`, `model` | Listas | Vazio | IA de reserva. A lista não traz OpenAI nem Anthropic | Nada |
| Chave (o Ollama não precisa) | `api_key` | Senha | Vazio | Chave da reserva | Provedor |
| Usar a IA secundária | `enabled` | Liga/desliga | Ligado ao adicionar | Ativa a reserva sem apagar os dados | Provedor e modelo preenchidos |

Botões: "Testar", "Salvar secundária", "Remover" (se já salva) ou "Cancelar" (se nova).

### 2.3 Comportamento

| Campo | Nome no código | Tipo | Padrão | O que faz | Depende de |
|---|---|---|---|---|---|
| Contexto do negócio e instruções | `system_prompt` | Texto longo | Vazio | O prompt: quem é a empresa, tom, regras, quando mover card | Nada |
| Ativar assistente de IA | `is_active` | Liga/desliga | Desligado | Controle geral. Também libera o botão de rascunho com IA na Caixa de entrada | IA principal configurada |
| Responder automaticamente a mensagens recebidas | `auto_reply_enabled` | Liga/desliga | Desligado | O bot responde sozinho | `is_active` ligado |
| Máximo de respostas automáticas por conversa | `auto_reply_max_per_conversation` | Número, 0 a 1000 | 3 | Depois do limite o bot se cala na conversa. 0 = ilimitado | `auto_reply_enabled` |
| Transferir para | `handoff_agent_id` | Lista de membros | "Fila sem atribuição (qualquer agente pode assumir)" | Quem recebe a conversa quando a IA pede um humano | `auto_reply_enabled` |

Prompt longo recolhe para três linhas, com a contagem de caracteres abaixo.

> **Para o bot responder são duas chaves:** `is_active` **e** `auto_reply_enabled`. Com só a primeira, a IA apenas sugere rascunhos para o atendente.

**Exemplo de prompt:**

```text
Você atende pela Oficina Exemplo. Responda só o que foi perguntado, em até 3 frases.
Horário da loja: segunda a sexta, 8h às 18h.
Não informe preço de serviço: diga que o orçamento depende de avaliação.
Quando pedir orçamento, mova para Proposta.
Se o cliente reclamar ou pedir uma pessoa, transfira.
```

### 2.4 Base de conhecimento

Lista de documentos que a IA consulta antes de responder.

| Campo | Nome | Tipo | Padrão | O que faz |
|---|---|---|---|---|
| Título | `title` | Texto, obrigatório | Vazio | Identifica o documento |
| Conteúdo | `content` | Texto longo, 8 linhas, obrigatório | Vazio | Texto de perguntas e respostas, políticas, tabela de serviços |

- **Ações:** "Adicionar documento", editar (lápis), excluir (lixeira, sem confirmação), "Reindexar" (só com chave de embeddings).
- **Funcionamento:** o texto é dividido em blocos de até 1200 caracteres, respeitando parágrafos. Sem chave de embeddings, a busca é por palavra-chave.

### 2.5 Bot do WhatsApp: Atendimento humano

| Campo | Nome no código | Tipo | Padrão | O que faz |
|---|---|---|---|---|
| Seu número principal (recebe avisos e comandos) | `admin_phone` | Telefone, só números, com DDI e DDD | Vazio | Recebe o alerta quando um cliente pede um humano e aceita comandos |
| Bot continua em conversas atribuídas | `reply_when_assigned` | Liga/desliga | Ligado | A intenção é que atribuir a conversa a alguém não cale o bot. Ver o problema em [4.6](#46-pontos-em-que-a-tela-e-o-código-divergem) |
| Minutos sem resposta sua até o bot voltar | `human_idle_minutes` | Número, 0 a 10080 | 30 | Tempo de silêncio do bot após uma resposta humana. 0 = só volta manualmente |
| Lembrete a cada (minutos) | `reminder_interval_minutes` | Número, 1 a 1440 | 10 | Intervalo entre lembretes no seu número |
| Quantidade de lembretes | `reminder_max` | Número, 0 a 50 | 5 | Quantos lembretes, no máximo. Param quando alguém responde |
| Texto do aviso | `handoff_alert_template` | Texto | `🙋 {nome} quer falar com um humano` | Alerta enviado ao seu número. Aceita `{nome}` e `{telefone}` |
| Mensagem ao cliente quando pede humano | `handoff_customer_message` | Texto, 2 linhas | `Certo! Vou chamar um atendente, só um instante 🙂` | O que o cliente lê na transferência |
| Mensagem quando você manda #bot (todos ocupados) | `busy_message` | Texto, 3 linhas | `No momento todos os atendentes estão ocupados 🙏 Posso ir tirando suas dúvidas por aqui, e assim que possível um atendente entra na conversa.` | Enviada quando você devolve a conversa ao bot |

**Detalhes que valem copiar:**

- Lembretes e texto do aviso só têm efeito com `admin_phone` preenchido.
- Texto em branco volta ao padrão. Cada texto aceita até 2000 caracteres.
- Número fora da faixa é ajustado pelo servidor para o limite mais próximo, sem erro.

### 2.6 Bot do WhatsApp: Kanban

| Campo | Nome no código | Tipo | Padrão | O que faz | Depende de |
|---|---|---|---|---|---|
| Bot pode mover cards | `kanban_enabled` | Liga/desliga | Ligado | O bot cria ou move o card do contato e aplica tags, conforme o prompt | Haver um pipeline |
| Pipeline | `default_pipeline_id` | Lista | O primeiro | Em qual funil o bot trabalha. Trocar desmarca as etapas | `kanban_enabled` |
| Etapas que o bot pode usar (nenhuma marcada = todas) | `allowed_stage_ids` | Caixas de marcar, até 100 | Nenhuma | Limita para onde o bot move | `kanban_enabled` e Pipeline |

Sem pipeline, a tela mostra "Crie um pipeline em Pipelines para liberar esta opção."

### 2.7 Horário de atendimento (não controla o bot)

Fica em Configurações. Tem dias da semana com até 3 intervalos (padrão 08:00 a 18:00), fuso (padrão `America/Sao_Paulo`), feriados e meta de resposta de 15 minutos. Serve **apenas** para medir o tempo de resposta do vendedor.

---

## 3. Fluxos e automações

### 3.1 Fluxos: criar, editar, ordenar e apagar

**Criar**

1. Clique em "Novo fluxo". Abre o diálogo "Criar um novo fluxo".
2. Escolha um modelo, ou digite um nome e clique em "Criar fluxo em branco".
3. O fluxo nasce como **Rascunho** e não responde ninguém até ser ativado.

| Modelo | Gatilho | O que faz |
|---|---|---|
| Menu de boas-vindas (`welcome_menu`) | Palavras `suporte`, `ajuda`, `oi` | Pergunta se já é cliente e transfere com a nota certa |
| Bot de perguntas frequentes (`faq_bot`) | Palavras `faq`, `dúvida`, `info` | Lista de tópicos, responde e encerra |
| Captura de leads (`lead_capture`) | Primeira mensagem | Pede nome, e-mail e empresa e transfere |

**Editar**

- Duas visões do mesmo fluxo: **Diagrama** (nós arrastáveis e ligados por linhas) e **Lista** (cartões expansíveis). No celular só há a Lista.
- "Adicionar nó" cria uma etapa. Clicar no nó abre o formulário dele.
- Salvar é manual. Com alterações pendentes aparece "Editado", e o navegador avisa ao fechar a página.
- "Ativar" salva e valida antes. Um fluxo ativo com erro não pode ser salvo.
- "Pausar" volta para Rascunho e cancela as execuções em andamento.

**Ordenar**

- **Dentro do fluxo:** não há numeração. A ordem é a ligação entre os nós, campo `next_node_key`.
- **Entre fluxos:** não há campo de prioridade. Se dois casam com a mesma mensagem, vence o **criado primeiro**.

**Apagar**

- **Fluxo:** pede confirmação. "Excluir "{nome}"? Todas as execuções ativas terminam imediatamente. Não é possível desfazer."
- **Nó:** botão "Excluir nó", ou teclas Delete e Backspace no diagrama. As ligações que apontavam para ele são limpas.

### 3.2 Gatilhos

| O que você pediu | Em Fluxos | Em Automações |
|---|---|---|
| Primeira mensagem | `first_inbound_message` | `first_inbound_message` |
| Palavra-chave | `keyword` | `keyword_match` |
| Horário | Não existe | Condição `time_of_day`. O gatilho `time_based` aparece na tela, mas nada no código o dispara |
| Retorno depois de X tempo | Não existe | Etapa `wait` seguida de `send_message` |

**Fluxos têm três gatilhos:**

- "Uma mensagem contém uma palavra-chave": lista separada por vírgula. Não diferencia maiúsculas e acha trechos, então `oi` também casa com "c**oi**sa".
- "Primeira mensagem recebida do cliente".
- "Somente manual (sem acionamento automático)": hoje não há nada que o inicie.

**Automações têm oito na lista:**

| Gatilho | Valor | Funciona hoje? |
|---|---|---|
| Nova mensagem recebida | `new_message_received` | Sim |
| Primeira mensagem do contato | `first_inbound_message` | Sim |
| Palavra-chave (Contém, Palavra inteira ou Exata) | `keyword_match` | Sim |
| Resposta de botão / lista | `interactive_reply` | Só na API oficial da Meta. Por QR não há toque em botão |
| Novo contato criado | `new_contact_created` | Sim |
| Tag adicionada | `tag_added` | Sim |
| Conversa atribuída | `conversation_assigned` | Não achei nada no código que o dispare |
| Por horário | `time_based` | Não achei nada no código que o dispare |

### 3.3 Tipos de resposta (nós do fluxo)

| Nó | Valor | Campos principais | Limites |
|---|---|---|---|
| Início | `start` | `next_node_key` | |
| Enviar mensagem | `send_message` | `text`, `next_node_key` | |
| Enviar botões | `send_buttons` | `text`, `footer_text`, `buttons[]` com `reply_id`, `title`, `next_node_key` | 1 a 3 botões, título até 20, rodapé até 60 |
| Enviar lista | `send_list` | `text`, `button_label`, `sections[].rows[]` | 1 a 10 linhas no total, título até 24 |
| Enviar mídia | `send_media` | `media_type` (`image`, `video`, `document`), `media_url`, `caption`, `filename` | 16 MB, legenda até 1024 |
| Coletar resposta | `collect_input` | `prompt_text`, `var_key`, `next_node_key` | `var_key` só com letras, números e sublinhado |
| Se / senão | `condition` | `subject`, `subject_key`, `operator`, `value`, `true_next`, `false_next` | |
| Marcar contato | `set_tag` | `mode` (`add`, `remove`), `tag_id`, `next_node_key` | |
| Transferir para agente | `handoff` | `note` | Encerra o fluxo |
| Fim | `end` | Nenhum | Encerra o fluxo |

A condição testa `var` (resposta capturada), `tag` ou `contact_field` (`name`, `email`, `phone`, `company`), com `equals`, `contains`, `present` ou `absent`. Ela diferencia maiúsculas.

**Menu numerado (atenção)**

Na conexão por QR, botões e listas saem como texto:

```text
Olá! 👋 Você já é cliente ou é novo por aqui?

1. Já sou cliente
2. Sou novo cliente

_Responda com o número da opção._
```

O cliente responde "1", que chega como texto comum. O motor de Fluxos só avança com o toque no botão (`interactive_reply`), e não encontrei no código nada que converta "1" na opção. Resultado: o menu é repetido duas vezes e depois a conversa é transferida. A correção sugerida está na [seção 7](#7-o-que-aproveitar-na-atendeai).

### 3.4 Variáveis

| Onde | Variável | Exemplo |
|---|---|---|
| Fluxos | `{{vars.chave}}`, capturada em "Coletar resposta" | `Obrigado, {{vars.name}}!` |
| Automações | `{{ message.text }}` e `{{ vars.chave }}` | `Recebemos: {{ message.text }}` |
| Aviso no seu número | `{nome}` e `{telefone}` | `🙋 {nome} quer falar com um humano` |
| Prompt da IA | Nenhuma | O texto vai como foi escrito |

- **Nome do cliente:** o cadastro do contato não vira variável em Fluxos. É preciso perguntar com "Coletar resposta".
- **Saudação:** não há variável de bom dia, boa tarde ou boa noite.
- **Variável inexistente:** sai vazia, sem erro.
- **Nota da transferência:** `{{vars.x}}` não é substituído ali, apesar de a ajuda da tela dizer que sim.

### 3.5 Automações: criar, editar, ordenar e apagar

- **Criar:** "Criar automação" ou um dos quatro modelos, que aparecem enquanto houver menos de 3 automações.
- **Editar:** cartão de gatilho no topo e etapas em coluna. O botão "+" entre elas adiciona outra. "Condição (Se/Senão)" abre dois ramos, Sim e Não.
- **Ordenar:** botões "Mover para cima" e "Mover para baixo". O ícone de arrastar é só decorativo.
- **Apagar etapa:** "Excluir", sem confirmação. **Apagar automação:** menu de três pontos, com diálogo de confirmação.
- **Outras ações:** ligar/desligar na lista, duplicar e ver registros.

| Etapa | Valor | Configuração inicial |
|---|---|---|
| Enviar mensagem | `send_message` | `{ "text": "" }` |
| Enviar botões, Enviar lista | `send_buttons`, `send_list` | Opção "Aguardar resposta antes de continuar", até 24 h |
| Enviar modelo | `send_template` | Só na API oficial da Meta |
| Adicionar tag, Remover tag | `add_tag`, `remove_tag` | `{ "tag_id": "" }` |
| Atribuir conversa | `assign_conversation` | `{ "mode": "round_robin" }` |
| Atualizar campo do contato | `update_contact_field` | `{ "field": "name", "value": "" }` |
| Criar card | `create_deal` | Pipeline, etapa, título e valor |
| Aguardar | `wait` | `{ "amount": 1, "unit": "hours" }`. Aceita `minutes`, `hours`, `days` |
| Condição (Se/Senão) | `condition` | `tag_presence`, `contact_field`, `message_content`, `time_of_day` |
| Enviar webhook | `send_webhook` | URL e corpo |
| Fechar conversa | `close_conversation` | Nenhuma |

**Modelos prontos:**

| Modelo | Gatilho | Etapas |
|---|---|---|
| Mensagem de boas-vindas | Primeira mensagem | Envia saudação e adiciona tag |
| Fora do expediente | Nova mensagem | Se estiver entre `18:00-09:00`, envia o aviso |
| Qualificador de leads | `preço`, `orçamento`, `comprar` | Pergunta, espera 10 minutos e atribui |
| Lembrete de acompanhamento | Nova mensagem | Espera 1 dia e envia o lembrete |

---

## 4. Regras do bot

### 4.1 Horário e mensagem fora do horário

A IA responde 24 horas. A mensagem fora do horário só existe como Automação:

1. Gatilho `new_message_received`.
2. Condição `time_of_day`, com `18:00-09:00` e o fuso. A faixa pode atravessar a meia-noite.
3. No ramo **Sim**, `send_message` com o aviso.

Limitações desse caminho:

- **Cala a IA o dia todo.** Se existir qualquer automação ativa com gatilho "Nova mensagem recebida" ou "Palavra-chave", a IA não responde ninguém na conta, mesmo quando a condição dá "Não".
- O aviso se repete a cada mensagem do cliente.
- A condição não olha dia da semana nem feriado.

### 4.2 Quando a IA entra

Ela responde quando **todas** estas condições são verdadeiras:

- `is_active` e `auto_reply_enabled` ligados.
- A mensagem tem texto e nenhum fluxo ou automação a consumiu.
- Não há automação ativa de nova mensagem ou palavra-chave.
- O contato não está marcado como "Não comercial".
- O bot não está pausado nem desligado na conversa.
- A conversa não passou do máximo de respostas.
- A conta está abaixo de 30 respostas automáticas por minuto.

Ela lê as 20 últimas mensagens de texto, consulta a Base de conhecimento, mostra "digitando…" e responde. Grupos, status e canais são ignorados.

### 4.3 Quando para e passa para o humano

| Situação | O que acontece |
|---|---|
| Cliente pede uma pessoa, reclama, ou a IA não sabe responder | A IA devolve `[[HANDOFF]]`. O bot avisa o cliente, para, atribui a conversa e alerta o seu número |
| As duas IAs falham | Mesma transferência, com o alerta "⚠️ IA fora do ar: {nome} está esperando resposta" |
| Você responde pelo CRM ou pelo celular | O bot pausa por `human_idle_minutes`. Responder pelo CRM também encerra o fluxo ativo daquele contato |
| Você clica em "Humano conversando" | O bot pausa e a conversa é atribuída a você |
| Limite de respostas atingido | O bot fica em silêncio, **sem** avisar ninguém |
| Fluxo chega em "Transferir para agente" | A conversa vira pendente e o fluxo encerra. **Não** envia alerta no WhatsApp |

**Alerta que chega no seu número:**

```text
#2 · 🙋 Maria Exemplo quer falar com um humano
wa.me/5500000000000
“Quero falar com uma pessoa”
Responda citando esta mensagem ou use o número: #2 texto = vai pro cliente · #bot 2 · #pausar 2 · #pausar todos · #ajuda
```

### 4.4 Como ligar e desligar

| Alcance | Como |
|---|---|
| Conta inteira | "Ativar assistente de IA" e "Responder automaticamente a mensagens recebidas" |
| Uma conversa | Chave "Bot conversando / Humano conversando" no topo |
| Um fluxo | "Ativar" e "Pausar" no editor |
| Uma automação | Liga/desliga na lista |
| Um contato (só a IA) | Marcar como "Não comercial" |
| Pelo seu WhatsApp | Comandos abaixo |

> **A pausa vale só para a IA.** Fluxos e Automações não consultam a pausa, a atribuição nem a marca "Não comercial". Mesmo com "Humano conversando", uma palavra-chave ainda pode iniciar um fluxo.

| Comando | Efeito |
|---|---|
| Responder citando o alerta, ou `#2 texto` | O texto vai para o cliente |
| `#bot` ou `#bot 2` | Devolve ao bot, zera o contador e envia `busy_message` |
| `#pausar`, `#pausar 2`, `#pausar todos` | Pausa até você mandar `#bot` |
| `#status` | Lista quem está esperando |
| `#ajuda` | Lista os comandos |

### 4.5 Limites e proteções

| Proteção | Valor |
|---|---|
| Respostas automáticas por conversa | `auto_reply_max_per_conversation`, padrão 3 |
| Respostas automáticas por conta | 30 por minuto |
| Área de testes | 20 mensagens por minuto por usuário |
| Tempo máximo da IA | 30 s, ou 15 s para a principal quando há secundária |
| Tamanho da resposta | 4096 tokens |
| Rajada de mensagens | Só responde à última. Se chegar outra enquanto a IA pensa, a resposta antiga é descartada |
| Fluxo por contato | Um ativo por vez |
| Passos seguidos sem esperar o cliente | No máximo 24. Ciclo sem espera impede a ativação |
| Resposta não reconhecida no menu | Repete 2 vezes e transfere (`fallback_policy`) |
| Fluxo parado | Encerra após 24 h sem resposta |
| Mensagem repetida | O mesmo id não é processado duas vezes |
| Eco do próprio envio | Espera 2,5 s e ignora texto idêntico enviado pelo sistema nos últimos 2 minutos, para o bot não se pausar sozinho |
| Injeção de prompt | O prompt fixo manda tratar a mensagem do cliente como conteúdo, nunca como instrução |

Esperas, lembretes e tempo esgotado dependem de uma tarefa que roda a cada minuto. Por isso podem atrasar até cerca de um minuto.

### 4.6 Pontos em que a tela e o código divergem

Vale não copiar estes comportamentos:

1. **"Bot continua em conversas atribuídas" parece não funcionar.** A tela libera, mas a função do banco que reserva a resposta (`claim_ai_reply_slot`, migration 053) exige conversa sem dono. Pelo código, a IA gera o texto e não envia.
2. **Menu numerado por QR** não avança com o número digitado.
3. **"Por horário" e "Conversa atribuída"** aparecem como gatilhos, mas não disparam.
4. **Limite de respostas atingido** não transfere, embora a ajuda de "Transferir para" diga que sim.
5. **"Rodízio"** na prática escolhe sempre o primeiro membro.
6. **Nota de transferência do fluxo** guarda `{{vars.x}}` sem substituir.
7. **Pausar a conversa** não segura Fluxos nem Automações.

Os itens saíram da leitura do código, sem teste em uma conta real.

---

## 5. Visual e usabilidade

### 5.1 Layout

- **Configuração:** cartões empilhados, com 16 px entre eles. IA principal e secundária ficam lado a lado quando o espaço passa de 768 px.
- **Cartão:** cantos de 14 px, borda fina, 16 px de respiro interno, título de 16 px com ícone de 16 px à esquerda e seta de recolher à direita.
- **Linha de liga/desliga:** título e explicação à esquerda, chave à direita. Em Comportamento, dentro de uma caixa com borda e 12 px de respiro.
- **Campos numéricos:** curtos, de 80 a 96 px.
- **Explicações:** texto de 12 px, cinza, abaixo do rótulo.

### 5.2 Botões

| Tipo | Uso | Aparência |
|---|---|---|
| Principal | Salvar tudo, Salvar bot, Novo fluxo | Fundo na cor primária |
| Contorno | Testar chave, Adicionar IA secundária | Borda, fundo neutro |
| Discreto | Cancelar, Remover (texto vermelho) | Sem fundo |
| Destrutivo | Excluir | Vermelho |

Altura padrão de 32 px, pequeno 28 px, grande 36 px, cantos de 10 px, texto de 14 px. Durante a ação, o botão fica desabilitado e mostra um ícone girando. A chave liga/desliga tem 36 × 20 px, usa a cor primária ligada e cinza desligada.

### 5.3 Cores

Tema padrão "Sálvia", com modo escuro e claro. Outras paletas: Azul petróleo, Esmeralda, Cobalto e Âmbar. Fonte de ícones: Lucide.

| Uso | Variável | Escuro | Claro |
|---|---|---|---|
| Fundo | `--background` | `oklch(0.155 0.01 260)` | `oklch(0.975 0.003 260)` |
| Cartão | `--card` | `oklch(0.205 0.01 260)` | `oklch(1 0 0)` |
| Texto | `--foreground` | `oklch(0.97 0 0)` | `oklch(0.17 0.01 260)` |
| Texto secundário | `--muted-foreground` | `oklch(0.8 0.01 260)` | `oklch(0.4 0.015 260)` |
| Borda | `--border` | `oklch(0.36 0.01 260)` | `oklch(0.86 0.006 260)` |
| Primária | `--primary` | `oklch(0.76 0.07 150)` | `oklch(0.46 0.07 150)` |
| Texto sobre a primária | `--primary-foreground` | `oklch(0.16 0.02 150)` | `oklch(0.985 0 0)` |
| Erro e exclusão | `--destructive` | `oklch(0.577 0.245 27.325)` | igual |

**Cores dos nós do fluxo** (ícone na cor cheia, fundo do ícone com 14% de opacidade):

| Nó | Cor | Ícone |
|---|---|---|
| Início | `oklch(0.62 0.13 162)` | PlayCircle |
| Enviar mensagem | `oklch(0.6 0.18 293)` | MessageCircle |
| Enviar botões | `oklch(0.62 0.16 254)` | ListChecks |
| Enviar lista | `oklch(0.62 0.15 277)` | ListPlus |
| Enviar mídia | `oklch(0.65 0.12 210)` | Paperclip |
| Coletar resposta | `oklch(0.65 0.1 185)` | Inbox |
| Se / senão | `oklch(0.72 0.15 65)` | GitFork |
| Marcar contato | `oklch(0.65 0.15 350)` | Tag |
| Transferir para agente | `oklch(0.65 0.17 16)` | UserPlus |
| Fim | `oklch(0.55 0.01 260)` | Flag |

### 5.4 Editor de fluxos

- **Barra superior:** voltar, nome editável, selo de situação e "Editado". À direita: Execuções, Excluir, Ativar ou Pausar, Salvar.
- **Diagrama:** fundo pontilhado, minimapa, zoom de 20% a 150%. Nós de 220 a 260 px. O formulário abre em um painel à direita.
- **Validação no rodapé:** "Nenhum problema. Pronto para ativar." em verde, ou a contagem, como "2 erros, 1 aviso". Clicar em um erro leva ao nó, que pisca por 1,6 s.
- **Execuções:** as 50 mais recentes, com situação (Ativa, Concluída, Transferida, Tempo esgotado, Pausada pelo agente, Cancelada, Falhou), etapas e variáveis capturadas.

### 5.5 Editor de automações

- Coluna central de cartões com 320 px, ligados por linhas verticais e botões "+" redondos tracejados.
- Faixa de 4 px à esquerda indica o tipo: azul no gatilho, cor primária nas ações, âmbar na condição, cinza na espera.
- Ramo "Sim" na cor primária e ramo "Não" em rosa, lado a lado quando cabe.

### 5.6 Área de testes

- Chat com 60% da altura da tela (mínimo de 420 px). Cliente à direita na cor primária, bot à esquerda em cinza.
- Enter envia, Shift+Enter quebra a linha, "Reiniciar" limpa a conversa.
- Usa a configuração **salva**, então é preciso salvar antes de testar. Funciona mesmo com o assistente desligado e não envia nada pelo WhatsApp.
- Avisos em âmbar: "Aqui a conversa seria transferida para um atendente" e "A IA principal falhou ({motivo}). Quem respondeu foi a secundária: {modelo}."
- Em caso de erro, o texto digitado volta para o campo.

### 5.7 Chave na conversa

- Dois lados: "Bot conversando" e "Humano conversando".
- Dicas: "O bot responde sozinho. Clique em Humano para assumir." e "Bot pausado. Clique em Bot para ele voltar a responder."
- Quando há prazo, mostra "Bot volta às 14:35". Quando o cliente pediu, mostra "Cliente pediu humano".

### 5.8 Mensagens

Aparecem como aviso flutuante no canto superior direito.

| Situação | Sucesso | Erro |
|---|---|---|
| Testar chave | "A chave funciona — o provedor respondeu." | "O provedor rejeitou a solicitação." / "Não foi possível conectar ao provedor." |
| Salvar IA principal | "IA principal salva." | "Falha ao salvar." |
| Salvar tudo | "Assistente de IA salvo." | "Falha ao salvar." |
| Remover IA | "Configuração de IA removida." | "Falha ao remover." |
| IA secundária | "IA secundária salva." / "A IA secundária respondeu." / "IA secundária removida." | "Cole a chave da IA secundária." / "Preencha a URL e o modelo da IA secundária." |
| Salvar bot | "Configurações do bot salvas" | "Falha ao salvar" |
| Base de conhecimento | "Documento adicionado." / "Documento atualizado." / "Documento removido." | "Título e conteúdo são obrigatórios." |
| Fluxo | "Salvo." / "Fluxo ativado." / "Salvo como rascunho." | "Corrija os problemas abaixo antes de ativar." |
| Automação | "Automação salva" / "Automação ativada" / "Automação pausada" | "Falha ao salvar" |
| Conversa | "Você assumiu esta conversa." / "IA retomada." | "Não foi possível atualizar o assistente de IA." |

Campos obrigatórios: "Informe o nome de um modelo.", "Informe sua chave de API.", "Informe a URL base da API compatível com OpenAI."

**Pedem confirmação:** excluir fluxo e excluir automação. **Não pedem:** remover a IA, remover a secundária, excluir documento, excluir nó e excluir etapa.

---

## 6. Dados

### 6.1 Onde fica cada coisa

Banco Postgres (Supabase). A tela conversa com uma API em JSON.

| Conteúdo | Tabela | API |
|---|---|---|
| IA principal e Comportamento | `ai_configs` (uma linha por conta) | `GET`, `POST`, `DELETE /api/ai/config` |
| IA secundária | `bot_settings`, colunas `fallback_*` | `GET`, `PUT`, `DELETE /api/ai/fallback` |
| Bot do WhatsApp | `bot_settings` (uma linha por conta) | `GET`, `PUT /api/bot/settings` |
| Base de conhecimento | Documentos e blocos (`ai_knowledge_chunks`) | `GET`, `POST /api/ai/knowledge` |
| Fluxos | `flows`, `flow_nodes` | `/api/flows`, `/api/flows/[id]`, `/api/flows/[id]/activate` |
| Execuções | `flow_runs`, `flow_run_events` | Página Execuções |
| Automações | `automations`, `automation_steps` | `/api/automations`, `/api/automations/[id]` |
| Estado do bot em cada conversa | `conversations` | `POST /api/ai/autoreply/[conversationId]` |

### 6.2 Como salva

- **Cada parte salva separada:** "Salvar principal", "Salvar secundária", "Salvar tudo" e "Salvar bot".
- **Chaves de API:** criptografadas (AES-256-GCM) e nunca devolvidas na leitura. A API responde só `has_key: true`. Campo não enviado mantém a chave atual.
- **Fluxo:** cada gravação substitui todos os nós de uma vez.

**Estado por conversa** (colunas de `conversations`):

| Coluna | Significado |
|---|---|
| `ai_autoreply_disabled` | Bot desligado nesta conversa |
| `ai_paused_until` | Pausado até esta data e hora |
| `ai_reply_count` | Quantas respostas automáticas já enviou |
| `human_requested_at` | Quando o cliente pediu um humano |
| `human_last_reply_at` | Última resposta humana |
| `handoff_reminders_sent`, `handoff_last_alert_at` | Controle dos lembretes |
| `ai_handoff_summary` | Nota-resumo para o atendente |
| `admin_ref` | Número curto do alerta, como o 2 em `#2` |

### 6.3 Exemplo de configuração completa

O AtendeFlux não gera este arquivo único: aqui juntei as partes em um JSON, com os nomes reais dos campos. As chaves externas (`ai_config`, `ai_fallback`, `bot_settings`, `knowledge`, `flows`, `automations`) são só agrupadores. Identificadores, telefone e textos são fictícios.

```json
{
  "ai_config": {
    "provider": "openai",
    "model": "gpt-5.4-mini",
    "base_url": null,
    "has_key": true,
    "has_embeddings_key": false,
    "system_prompt": "Você atende pela Oficina Exemplo. Responda só o que foi perguntado, em até 3 frases. Quando pedir orçamento, mova para Proposta. Se o cliente reclamar ou pedir uma pessoa, transfira.",
    "is_active": true,
    "auto_reply_enabled": true,
    "auto_reply_max_per_conversation": 20,
    "handoff_agent_id": null
  },
  "ai_fallback": {
    "enabled": true,
    "base_url": "http://host.docker.internal:11434/v1",
    "model": "nemotron-3-nano:4b"
  },
  "bot_settings": {
    "admin_phone": "5500000000000",
    "reply_when_assigned": true,
    "human_idle_minutes": 30,
    "reminder_interval_minutes": 10,
    "reminder_max": 5,
    "handoff_alert_template": "🙋 {nome} quer falar com um humano",
    "handoff_customer_message": "Certo! Vou chamar um atendente, só um instante 🙂",
    "busy_message": "No momento todos os atendentes estão ocupados 🙏 Posso ir tirando suas dúvidas por aqui, e assim que possível um atendente entra na conversa.",
    "kanban_enabled": true,
    "default_pipeline_id": "pipeline-exemplo",
    "allowed_stage_ids": ["etapa-novo", "etapa-proposta"]
  },
  "knowledge": [
    {
      "title": "Horário e endereço",
      "content": "Atendemos de segunda a sexta, das 8h às 18h, na Rua Exemplo, 100."
    }
  ],
  "flows": [
    {
      "name": "Menu de boas-vindas",
      "description": "Separa orçamento de dúvidas",
      "status": "active",
      "trigger_type": "keyword",
      "trigger_config": { "keywords": ["menu", "ajuda"], "match_type": "contains" },
      "entry_node_id": "start",
      "fallback_policy": {
        "on_unknown_reply": "reprompt",
        "max_reprompts": 2,
        "on_timeout_hours": 24,
        "on_exhaust": "handoff"
      },
      "nodes": [
        {
          "node_key": "start",
          "node_type": "start",
          "config": { "next_node_key": "menu" },
          "position_x": 0,
          "position_y": 0
        },
        {
          "node_key": "menu",
          "node_type": "send_buttons",
          "config": {
            "text": "Olá! 👋 Como posso ajudar?",
            "footer_text": "Escolha uma opção.",
            "buttons": [
              { "reply_id": "orcamento", "title": "Orçamento", "next_node_key": "pede_nome" },
              { "reply_id": "horario", "title": "Horário", "next_node_key": "horario" },
              { "reply_id": "humano", "title": "Falar com atendente", "next_node_key": "atendente" }
            ]
          },
          "position_x": 0,
          "position_y": 160
        },
        {
          "node_key": "pede_nome",
          "node_type": "collect_input",
          "config": {
            "prompt_text": "Qual é o seu nome?",
            "var_key": "nome",
            "next_node_key": "confirma"
          },
          "position_x": -300,
          "position_y": 340
        },
        {
          "node_key": "confirma",
          "node_type": "send_message",
          "config": {
            "text": "Obrigado, {{vars.nome}}! Já vou chamar alguém para o seu orçamento.",
            "next_node_key": "atendente"
          },
          "position_x": -300,
          "position_y": 500
        },
        {
          "node_key": "horario",
          "node_type": "send_message",
          "config": {
            "text": "Atendemos de segunda a sexta, das 8h às 18h.",
            "next_node_key": "fim"
          },
          "position_x": 0,
          "position_y": 340
        },
        {
          "node_key": "atendente",
          "node_type": "handoff",
          "config": { "note": "Cliente veio do menu de boas-vindas." },
          "position_x": 300,
          "position_y": 660
        },
        {
          "node_key": "fim",
          "node_type": "end",
          "config": {},
          "position_x": 0,
          "position_y": 500
        }
      ]
    }
  ],
  "automations": [
    {
      "name": "Fora do expediente",
      "description": "Avisa o cliente fora do horário",
      "trigger_type": "new_message_received",
      "trigger_config": {},
      "is_active": false,
      "steps": [
        {
          "step_type": "condition",
          "step_config": {
            "subject": "time_of_day",
            "operand": "18:00-08:00",
            "timezone": "America/Sao_Paulo"
          },
          "branches": {
            "yes": [
              {
                "step_type": "send_message",
                "step_config": {
                  "text": "Estamos fora do horário. Atendemos de segunda a sexta, das 8h às 18h, e respondemos assim que possível."
                }
              }
            ],
            "no": []
          }
        }
      ]
    }
  ]
}
```

Neste exemplo a automação está com `is_active: false` de propósito: ligada, ela calaria a IA (ver [4.1](#41-horário-e-mensagem-fora-do-horário)).

---

## 7. O que aproveitar na AtendeAI

Esta seção é sugestão minha, não descrição do AtendeFlux. Não analisei o código da AtendeAI.

### 7.1 Copiar como está

- Cartões que recolhem e mostram um resumo de uma linha.
- "Testar chave" ao lado do salvar.
- Área de testes com o aviso de quando a conversa seria transferida.
- Chave "Bot conversando / Humano conversando", com a hora em que o bot volta.
- Pausa automática quando um humano responde.
- Responder só à última mensagem de uma rajada.

### 7.2 Fazer diferente

| Hoje no AtendeFlux | Sugestão |
|---|---|
| Menu não entende "1" digitado | Aceitar o número, o título da opção ou parte dele |
| Sem horário próprio | Seção "Horário do bot": dias, intervalos, feriados, mensagem fora do horário e intervalo mínimo entre avisos ao mesmo cliente |
| Sem nome nem saudação | Variáveis `{{nome}}`, `{{primeiro_nome}}` e `{{saudacao}}`, com botão para inserir |
| Limite de respostas cala o bot sem aviso | Ao atingir o limite, transferir e avisar |
| Pausa só segura a IA | Com humano na conversa, nada automático responde |
| Automação ativa cala a IA inteira | Calar só quando a automação realmente respondeu |
| Palavra-chave acha trechos | Usar "Palavra inteira" como padrão |
| Prioridade pela data de criação | Lista arrastável de prioridade |
| Remover IA e documentos sem confirmar | Confirmar toda exclusão |

### 7.3 Ordem sugerida para uma extensão

1. **Geral:** liga/desliga do bot e situação atual.
2. **IA:** provedor, modelo, chave e teste.
3. **Comportamento:** prompt e limite de respostas.
4. **Horário:** funcionamento e mensagem fora do horário.
5. **Atendimento humano:** pausa, mensagens e aviso.
6. **Respostas e menus:** gatilhos e fluxos, só em lista. O diagrama ocupa espaço demais para um painel de extensão.
7. **Testar:** chat de teste.

### 7.4 Cuidados de extensão

- **Configuração:** `chrome.storage.local` guarda bem um JSON como o da seção 6.3. Botões de exportar e importar esse arquivo resolvem backup e troca de computador, sem incluir a chave de API.
- **Chave de API:** não coloque em `chrome.storage.sync` nem no arquivo exportado. No AtendeFlux ela fica criptografada no servidor; em uma extensão, fica no computador do usuário.
- **Esperas e lembretes:** use `chrome.alarms`, porque o service worker da extensão é encerrado quando fica parado. Com o navegador fechado, nada dispara.
