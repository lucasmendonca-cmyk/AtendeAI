# AtendeAI — Documento de desenho

Data: 29/11/2026 · Autor do produto: Lucas Mendonça · Status: **aprovado pelo Lucas em 29/11/2026**

## 1. Intenção e porquê

AtendeAI é uma extensão do Chrome (Manifest V3) que transforma o WhatsApp Web de uma pequena ou média empresa numa central de atendimento com chatbot, CRM simples e distribuição de leads entre vendedores — **sem trocar de número e sem migrar para a API oficial**.

É um produto **vendido por licença mensal** pelo Lucas, usando o mesmo gerador de licenças dos programas dele (Disparador/Linkador, ImobDesk). O público é leigo em tecnologia: a instalação e o uso precisam ser guiados e à prova de erro.

Cenário-alvo: **um número de WhatsApp, até 4 PCs** na mesma empresa — 1 gerente (PC1) e até 3 vendedores. O WhatsApp permite até 4 aparelhos conectados ao mesmo número, o que dá exatamente esse limite.

## 2. Metas

- Bot que responde automaticamente conforme fluxos montados num construtor visual.
- CRM por contato: etiquetas, funil (novo, em atendimento, aguardando, **perdido**, concluído), anotações internas, histórico de transferências.
- **Follow-up programado** para leads perdidos (seção 7.7.1).
- Respostas rápidas com atalho (`/ola`, `/preco`).
- Gerente distribui leads entre vendedores (manual, roleta sequencial, porcentagem, fila livre) e delega permissões a cada vendedor.
- Métricas básicas: total de conversas, tempo médio de primeira resposta, taxa de transferência para humano, por vendedor e geral.
- Licença mensal + teste grátis de 10 dias automático.
- Tudo roda local. **Só a extensão é instalada.**
- **Publicação na Chrome Web Store** (decisão do Lucas, 29/11). ZIP "carregar sem compactação" fica só para testes internos.

## 3. Não-metas (fora desta versão)

- Servidor próprio, nuvem própria ou "programinha" no PC1 (fica para uma versão futura; o formato de dados já deve permitir isso sem retrabalho).
- Vários números de WhatsApp.
- Mais de 4 PCs.
- Disparo em massa para listas frias (contatos que nunca conversaram). Campanhas existem só para quem já conversou (7.7.1).
- Login de usuários com senha. O papel de cada PC é definido na configuração.

## 4. Anti-metas (seria fracasso mesmo funcionando)

- Bot mandando mensagem duplicada para um cliente.
- Bot respondendo em mais de um PC ao mesmo tempo.
- Dois vendedores atendendo o mesmo lead sem saber.
- O bot mexer na tela do atendente (abrir outra conversa enquanto ele digita).
- Cliente leigo travado numa configuração que exige conhecimento técnico.
- Perder os dados do cliente quando a licença vence ou a extensão é reinstalada.
- Expor chaves de API, conteúdo de conversa ou dados pessoais em logs.

## 5. Restrições

- Chrome MV3: service worker em background; content scripts; sem sockets ou portas de rede abertas pela extensão.
- Extensão não lê hardware diretamente; só o que as APIs `chrome.system.*` e `chrome.runtime.getPlatformInfo` liberam.
- O Chrome pede ao usuário que reautorize o acesso a uma pasta local (File System Access) quando o navegador reinicia, a menos que o usuário marque "permitir sempre".
- Google Drive para computador leva de segundos a ~1 minuto para propagar arquivos.
- `chrome.storage.secure` não existe; segredos vão em `chrome.storage.local` cifrados (AES-GCM via WebCrypto, chave derivada de PIN com PBKDF2).
- Automação não oficial viola os Termos do WhatsApp: risco de banimento do número. Tem que estar claro no README, no primeiro uso e na tela de configurações.
- Lucas não programa: entrega é o ZIP pronto (`dist/`) + código-fonte + manual. Ele não deve precisar rodar build.

## 6. Abordagens consideradas

### 6.1 Leitura e envio de mensagens
| Opção | Prós | Contras |
|---|---|---|
| A. Só DOM (abre conversa, digita, envia) | sem dependência | só vê prévia; precisa abrir a conversa → atrapalha o atendente; quebra com mudança visual |
| **B. WA-JS (WPPConnect) no contexto da página** ✅ | eventos de mensagem com ID único; envia sem mexer na tela; lista todas as conversas | depende da lib acompanhar updates do WhatsApp → Lucas precisa redistribuir versões |
| C. Híbrido DOM | — | fragilidade de A + complexidade |

**Escolhida: B (decisão do Lucas).** O DOM fica só para injetar o painel e interagir com o atendente humano.

### 6.2 Sincronização entre os 4 PCs
| Opção | Prós | Contras |
|---|---|---|
| **Pasta (rede local `\\PC1\AtendeAI` ou Google Drive para computador)** ✅ | só a extensão; com Drive funciona em nuvem (vendedor remoto) | atraso de segundos (rede) a ~1 min (Drive); reautorização da pasta ao reiniciar o Chrome |
| Programinha servidor no PC1 | instantâneo; sem conflito | instalação extra; só rede local; antivírus; mais um software para manter |

**Escolhida: só pasta (decisão do Lucas).**

### 6.3 Interface
- Painel **injetado** dentro do WhatsApp Web (atendimento do dia a dia) — decisão aprovada.
- **Página da extensão em aba própria** (`app.html`) para construtor de fluxos, dashboard, configurações, gestão de vendedores e licença — o canvas precisa de espaço.
- Não usar `chrome.sidePanel` (não enxerga a página).

## 7. Decisões já tomadas

### 7.1 Stack
React + TypeScript + Tailwind; Vite com build MV3; IndexedDB (via `idb` ou Dexie) para dados locais; Vitest para testes; `@wppconnect/wa-js` injetado no MAIN world; mensagens tipadas entre content script ↔ service worker ↔ páginas.

### 7.2 Papéis e permissões
- Na primeira abertura, assistente pergunta: **Gerente** ou **Vendedor**. Só pode existir 1 gerente por pasta de trabalho.
- Vendedor tem **nome e cor próprios**, editáveis pelo gerente, e um ID gerado; o gerente vê a lista de PCs conectados. A cor identifica o dono do lead no painel e no dashboard.
- **Só o gerente** adiciona, exclui e altera vendedores, a qualquer momento.
- Ao excluir um vendedor com leads em aberto, o gerente escolhe o destino: outro vendedor ou a fila "sem dono". O histórico preserva quem atendeu antes.
- Vendedor pode se marcar como **ausente** (sai da distribuição); o gerente também pode marcar/desmarcar por ele.
- O perfil do vendedor é separado do PC: se o vendedor trocar de máquina, o gerente vincula o perfil ao PC novo (com a licença daquele PC).
- O gerente liga/desliga, por vendedor:
  - transferir atendimento para outro vendedor
  - mover leads no funil
  - pegar lead livre da fila
  - ver leads dos outros (somente leitura)
  - criar/editar etiquetas compartilhadas
  - importar contatos (CSV)
  - ver dashboard próprio / ver dashboard geral
  - distribuir leads manualmente (delegação do papel do gerente)
- Construtor de fluxos e configurações gerais: só o gerente.
- **Respostas rápidas e anotações de contato são locais de cada PC** (cada vendedor e o gerente têm as suas). Não sincronizam e não dependem do gerente.
- **Respostas rápidas aceitam anexos**: PDF, Excel/Word, imagens, vídeo, áudio e outros arquivos, junto com o texto. Tudo editável (texto, atalho, anexos, ordem).
- **Sugestão do gerente**: o gerente envia uma resposta rápida (texto + anexos) como sugestão para um ou mais vendedores. O vendedor vê a sugestão com prévia e **aceita com 1 clique** (entra inteira nas respostas dele) ou recusa. A sugestão trafega pela pasta (`gerente/sugestoes/`), incluindo os arquivos; depois de aceita, fica copiada localmente no vendedor. **Sem limite próprio de tamanho**: vale o limite que o WhatsApp aceita para cada tipo de arquivo (decisão do Lucas; Drive sincroniza rápido o suficiente).

### 7.3 Distribuição de leads (configurada no gerente)
- **Manual**: lead novo cai em "sem dono"; gerente (ou vendedor com permissão) atribui.
- **Roleta sequencial**: próximo vendedor ativo na ordem.
- **Porcentagem**: pesos por vendedor (ex.: 50/30/20), distribuição ponderada mantendo a proporção acumulada.
- **Fila livre ("avulsa")**: lead fica disponível; o primeiro que clicar "pegar" fica com ele.
- O gerente define **quem participa da fila/roleta/porcentagem** (lista de membros). **O gerente pode ser membro** como qualquer vendedor.
- Membro marcado como ausente/fora do horário não recebe leads.
- **Cliente antigo que volta** (lead concluído): vai direto ao vendedor anterior se ele estiver ativo e for membro; senão entra na distribuição normal.
- A distribuição acontece **quando o bot transfere para humano** ou quando o fluxo termina sem bot (configurável), não na primeira mensagem.

### 7.4 Quem faz o quê com o mesmo número
- Todos os 4 PCs recebem todas as mensagens.
- **Bot roda só no PC do gerente.** Vendedores nunca respondem automaticamente.
- Cada vendedor vê na lista do painel só os leads dele (e os "sem dono", se tiver permissão de pegar).
- Se o PC do gerente estiver desligado (modo contingência): bot parado; aviso "Gerente offline — bot pausado" no painel do vendedor; **todos os membros da fila veem os leads novos numa fila "sem dono"** e podem pegá-los como **provisórios**. Quando o gerente volta, confirma; se dois pegaram o mesmo lead, vale o pedido mais antigo e o outro é avisado.

### 7.4.1 Quando a conversa é do bot ou de uma pessoa
- **Bot desligado por padrão.** Só age depois que o gerente ativa e configura um fluxo.
- **O bot só entra** na **primeira mensagem de um contato novo** ou quando o **lead volta depois de muito tempo sem conversa** (limite configurável; padrão 30 dias — decisão do construtor, ajustável). Nunca entra numa conversa em andamento.
- **O bot não precisa de IA.** Fluxos são regras (menus, palavras-chave, perguntas, condições). IA é opcional, só se o gerente ligar.
- Vendedor/gerente digitou manualmente com o cliente, em qualquer PC → o bot sai daquela conversa na hora e não volta (até o próximo gatilho acima).
- Lead "concluído" e o cliente escreve de novo → o bot recomeça apenas se valer o gatilho de "voltou depois de muito tempo"; antes disso a conversa vai para o dono anterior.
- Mensagem fora do horário → mensagem de ausência uma única vez por período; o lead fica na fila para o próximo horário.

### 7.5 Sincronização por pasta (protocolo)
- O gerente escolhe uma pasta de trabalho (rede local ou Google Drive). Vendedores apontam para a mesma pasta.
- **Ao iniciar**, a extensão pede a pasta; se já houver uma escolhida antes, **adota a última** automaticamente. Se o Chrome exigir reautorização, mostra um botão único "Reconectar pasta" (sem refazer configuração).
- **Cada PC escreve apenas nos próprios arquivos.** Ninguém edita arquivo de outro PC → elimina conflitos e cópias "(1)" do Drive.
- **O gerente é a autoridade**: vendedores gravam *pedidos* (pegar lead, transferir, mover no funil, nova etiqueta); o gerente valida contra as permissões, aplica e publica o estado oficial. Exemplo: dois vendedores pedem o mesmo lead → gerente confirma o primeiro pedido (por horário de criação e, empate, por ID) e o outro recebe "já atribuído".
- **O que sincroniza**: contato (nome, telefone), dono, etapa do funil, etiquetas, histórico de transferências, métricas, permissões, membros da fila, fluxos. **Nunca sincroniza**: texto de conversas (mesmo com consentimento), respostas rápidas e anotações (locais de cada PC).
- Leitura por polling (intervalo configurável; padrão 3 s em rede local, 15 s em Drive).
- Estrutura proposta (detalhe fica com o construtor):
  - `atendeai.json` — identificador da pasta (empresa, ID do grupo, versão do formato)
  - `gerente/estado.json` — estado oficial publicado (leads, donos, funil, etiquetas, permissões, membros da fila, fluxos ativos)
  - `gerente/licenca.json` — licenças do grupo e data de início do teste
  - `pcs/<id-pc>/pedidos-*.json` — pedidos do vendedor
  - `pcs/<id-pc>/presenca.json` — heartbeat (online, ausente)
  - `backup/` — backups datados
- **Backup das configurações** em todos os PCs:
  - Gerente: configurações do grupo (vendedores, cores, permissões, fila, fluxos, etiquetas, horários) + dados locais dele.
  - Vendedor: respostas rápidas (com anexos), anotações e preferências locais.
  - Botão "Fazer backup agora" (salva na pasta `backup/<pc>/` e oferece download do arquivo) e botão "Restaurar".
  - Backup automático diário na pasta, mantendo os últimos 7 (decisão do construtor).

### 7.6 Licença (mesmo gerador, sem alterar o gerador)
- Formato do gerador atual: Ed25519, código `LIC1.<payload>.<assinatura>`, payload com `product`, `name`, `doc` mascarado, `issued`, `expires`, `hw` (4 hashes).
- Chave do PC `PC1-...` (4 componentes de 8 bytes, salt `afiliado-suite/hwid/v1`, SHA-256). Validação exige 3 componentes iguais (ou todos os não-zero se houver menos de 3).
- Na extensão, os 4 componentes viram:
  - `cpu` ← `chrome.system.cpu` (modelo + nº de núcleos)
  - `board` ← SO + arquitetura (`getPlatformInfo`) + memória total (`chrome.system.memory`)
  - `disk` ← identificação da placa de vídeo (renderer WebGL) — mais estável que monitor (decisão do construtor)
  - `guid` ← ID de instalação aleatório
  - Consequência: reinstalar muda só o `guid` → a licença continua valendo (3 de 4 batem). Dois PCs de modelo idêntico podem compartilhar licença — risco aceito.
- Produto no gerador: **`atendeai`** (Lucas cadastra o app no gerador).
- Pacote "até 4 PCs" = **4 códigos emitidos de uma vez**, um por chave de PC, mesmo vencimento. Cada PC insere o seu; o gerente vê todos.
- Licença paga: **mensal (30 dias)**.
- Verificação da assinatura: WebCrypto Ed25519 com fallback `@noble/ed25519`. Chave pública embutida (lida do `keys.json` do gerador — só o campo público).
- Trava de relógio: grava a última data de uso; data do sistema anterior à última vista → bloqueia com aviso de relógio.
- **Teste grátis**: botão "Teste grátis 10 dias", sem contato. Início = data do clique; bloqueia ao fim do 10º dia. Vale para o grupo (gerente ativa; vendedores na mesma pasta herdam). Data de início gravada em 3 lugares (`chrome.storage.local`, `chrome.storage.sync`, pasta de trabalho); vale a mais antiga encontrada.
- **Alerta 3 dias antes** do vencimento (teste e licenças pagas, inclusive já emitidas): banner + botões WhatsApp / e-mail com mensagem pronta contendo a chave do PC.
- **Vencida**: bot e painel bloqueados; dados preservados; tela de licença com a chave do PC e campo para colar o código novo.
- Tela inicial (igual aos outros produtos): **Teste grátis 10 dias · Comprar licença · Já tenho licença**, com contatos abaixo.

### 7.7 Regras de negócio do bot
- Nunca mensagem duplicada: cada envio tem chave de idempotência (`id da mensagem recebida + id do bloco`), registrada antes de enviar; reenvio só se a anterior falhou comprovadamente.
- Toda transferência para humano registra motivo e bloco de origem no histórico do lead.
- Fluxo precisa ter ao menos um bloco final (conclusão ou transferência) e todo caminho termina num final; validação no construtor impede salvar/ativar fluxo inválido.
- Máximo de 3 níveis de menu aninhado.
- Blocos: mensagem, menu de opções, pergunta (grava resposta em variável), condição, ação (etiqueta, mover funil, salvar campo), transferência para humano, conclusão.
- Gatilhos: palavra-chave e opção de menu; fallback configurável quando não entende (repetir menu N vezes, depois transferir).
- Horário de atendimento + mensagem de ausência.
- IA opcional (chave do usuário, cifrada) — usada só no bloco/fallback que o gerente habilitar. Provedor à escolha: **Claude (Anthropic) ou OpenAI**.
- Bot não responde em grupos, nem a status, nem a contatos marcados "não automatizar".
- Atraso humano aleatório antes de enviar (ex.: 1,5–4 s + "digitando…") para reduzir risco de detecção.

### 7.7.1 Follow-up de leads perdidos (decisões do Lucas, 29/11)
- **Etapa "Perdido"** no funil. Um lead em aberto vai **sozinho** para "Perdido" quando o cliente não responde há **X dias** desde a última mensagem da empresa (X configurável); o vendedor também pode marcar manualmente.
- **Página de Follow-up** em cada PC: até **4 mensagens** (texto + anexos opcionais), uma sorteada a cada envio. Cada vendedor tem as suas (locais); o gerente pode **enviar sugestão** de mensagens de follow-up e o vendedor **aprova com 1 clique** (mesmo mecanismo das respostas rápidas).
- **Todos os vendedores (e o gerente) enviam** follow-up, **somente para leads em "Perdido" dos quais são donos**. O envio é feito **pelo PC do dono** — como cada lead tem um dono só, não há envio duplicado. Leads "Perdido" sem dono: só o gerente.
- **Tudo programado**: dias da semana, janela de horário (ex.: 9h–17h), intervalo mínimo/máximo entre envios (aleatório dentro da faixa), **intervalo de X dias entre tentativas**, **até 3 tentativas** por lead; sem resposta após a 3ª → lead vai para "Concluído (sem retorno)" e para de receber.
- Para imediatamente se o cliente responder (volta para "Em atendimento" com o mesmo dono) ou se alguém escrever manualmente.
- **Proteções**: só para contatos que já conversaram com a empresa; palavra de saída ("SAIR", "PARAR", "não quero") → nunca mais recebe follow-up (marca "não automatizar"); limite de envios por hora **por PC** (padrão 10/h, ajustável pelo gerente até um teto de 30/h); "digitando…" antes de enviar; só dentro do horário programado.
- Se o PC do dono estiver desligado, o envio daquela tentativa acontece na próxima janela em que ele estiver ligado.
- Métricas: follow-ups enviados, respondidos e taxa de recuperação (no dashboard).
- Não é disparo em massa: só para quem já conversou, só leads do próprio vendedor, com limite e saída.
- **Campanhas por etiqueta** (Lucas, 29/11): a página vira uma lista de **campanhas**. Cada campanha tem tipo **Follow-up** (leads em "Perdido", até 3 tentativas) ou **Comunicado** (1 envio por contato, qualquer etapa), e um filtro de **1 ou mais etiquetas selecionáveis** (contato com qualquer uma delas entra). No Follow-up as etiquetas são opcionais e só restringem; no Comunicado são obrigatórias. Mesmas 4 mensagens sorteadas, mesma programação e as mesmas proteções (só quem já conversou, só leads do próprio dono, limite por hora compartilhado entre as campanhas do PC, palavra de saída).

### 7.8 Privacidade
- Conteúdo de conversa só é gravado com consentimento explícito ligado em Configurações. Sem consentimento: só metadados (contato, etiqueta, status, horários, dono).
- Logs nunca contêm texto de mensagem, telefone completo ou chaves.
- Permissões do manifest mínimas: `storage`, `unlimitedStorage`, `system.cpu`, `system.memory`, host `https://web.whatsapp.com/*`; host da API de IA só como permissão opcional pedida quando ligar a IA.

### 7.9 Visual
- Identidade própria do AtendeAI (não Tema Vulcão).
- 3 paletas suaves com botão de troca: **Brisa** (azul-céu #5B8DEF + menta #7FD1B9, padrão), **Sálvia** (#6B9080 + areia #D9B98C), **Lavanda** (#8B7FD4 + pêssego #F4B8A0).
- Contatos do Lucas discretos no rodapé e na tela de licença: WhatsApp (31) 99798-0757, e-mail lucasmendonca@gmail.com, site lucasmendonca.ia.br.

### 7.9.1 Atualizações e detalhes de licença
- Com a Chrome Web Store, **atualizações são automáticas** e o ID é o da loja (estável). Aviso de versão pelo site foi removido.
- Build de teste (ZIP) usa `key` fixa no manifest para ter ID estável; o build da loja **não** inclui `key` (a loja recusa).
- Implementação da licença segue byte a byte o `license-core.js` do gerador (payload JSON → base64url, texto assinado `LIC1.<payload>`, chave `PC1-` em base32 com byte de verificação, hashes `sha256(salt|nome|valor-minúsculo)` com 8 bytes). Teste automatizado com uma licença real emitida pelo gerador.

### 7.9.2 Limite de 4 PCs e número da empresa (confirmado pelo Lucas)
- O grupo tem **4 vagas** (gerente + 3). Um PC novo que aponta para a pasta **entra sozinho se houver vaga** (registra nome, chave do PC e número logado); o gerente vê o PC novo na lista e pode removê-lo.
- Grupo cheio (4/4): o PC novo vê "Grupo completo (4 de 4). Peça ao gerente para liberar uma vaga." O gerente libera removendo um PC (os leads do vendedor seguem a regra de exclusão).
- **Número da empresa**: o gerente fixa o número na criação do grupo (lido do WhatsApp logado, `WPP.conn.getMyUserId`). Cada PC informa na presença o número logado. Número diferente → painel e sincronização daquele PC **bloqueados** com aviso "Este WhatsApp (…0757) não é o número da empresa (…1234)". Bot nunca roda com número divergente.
- Se o próprio gerente logar com outro número: aviso e confirmação explícita para trocar o número da empresa (todos os vendedores passam a ser bloqueados até relogarem no número novo).

### 7.9.3 Chrome Web Store
- Nome "AtendeAI" sem "WhatsApp" no nome/ícone; descrição pode citar "para WhatsApp Web" (uso descritivo) com aviso de que não é afiliado.
- Sem código remoto: WA-JS empacotado no build; nada de `eval`/script baixado.
- Política de privacidade publicada em `lucasmendonca.ia.br/atendeai/privacidade` (exigida pela loja), declarando: dados ficam no PC e na pasta escolhida pelo cliente; leitura de dados de hardware só para licença; IA só com chave do próprio cliente.
- Justificativa escrita para cada permissão (`storage`, `unlimitedStorage`, `system.cpu`, `system.memory`, host do WhatsApp Web, hosts opcionais de IA).
- Licença própria (a loja não cobra por você): listagem gratuita com teste de 10 dias e venda por fora.
- Risco de reprovação/remoção existe por automatizar serviço de terceiro; mitigação: propósito único claro, campanhas só para quem já conversou com limite por hora e palavra de saída, aviso de riscos visível. **Atenção:** a função de Comunicado é a mais sensível na revisão — descrever na listagem como "mensagens para clientes que já conversaram com a empresa".
- Documento `docs/chrome-web-store.md` com o passo a passo completo (conta de desenvolvedor, taxa única de US$ 5, textos da listagem, capturas, justificativas, privacidade, envio, atualização).

### 7.12 Funil livre e interface "atuar × configurar" (Lucas, 30/11)
**Funil**
- Um funil por empresa, com etapas que o **gerente** cria, renomeia, recolore, reordena e exclui (vendedor só move leads entre etapas). Vale para os 4 PCs pela pasta (estado do gerente).
- Cada etapa tem nome, cor e uma marca opcional para o Dashboard: **em aberto**, **ganho** ou **perdido**. Taxa de conversão = ganho ÷ (ganho + perdido).
- Lead novo entra na **primeira etapa** da lista. Precisa existir pelo menos uma etapa.
- Excluir etapa com leads: o gerente escolhe a **etapa de destino** antes; os leads vão para ela (histórico registra). Fluxos do bot que apontam para a etapa excluída ficam inválidos até serem corrigidos (o bot não ativa fluxo inválido).
- Funil inicial (pode ser todo alterado): Novo, Em atendimento, Aguardando, Perdido (perdido), Sem retorno (perdido), Concluído (ganho).
- **Follow-up deixa de depender de "Perdido" fixo**: cada campanha de Follow-up escolhe **uma etapa existente**; entram os leads do dono que estão nela. As automações também apontam para etapas escolhidas nas configurações de follow-up do gerente: (a) "sem resposta há X dias → mover para [etapa]" (pode ficar desligada); (b) "esgotou as tentativas → mover para [etapa]"; (c) "cliente respondeu → voltar para [etapa]". Padrões: Perdido, Sem retorno, Em atendimento. Se a etapa escolhida for excluída, a automação desliga e aparece aviso.
- Vendedores e cores: gerente adiciona, edita e exclui a qualquer momento (já previsto em 7.2).

**Interface**
- **No WhatsApp (atuar)**: faixa lateral à direita, só ícones, retrátil, apenas ações rápidas — lead (dono, etapa, etiquetas), mover etapa, respostas rápidas, anotações, transferir, bot neste lead, sugestões. No topo do painel, um menu **recolhido** com botão de expandir para ajustes gerais menos usados (bot ligado/desligado, status de licença, paleta) e o botão **Configurações**, que abre a configuração completa em **nova aba** do navegador.
- **Reparar WhatsApp Web** (Lucas, 05/12): em Configurações → "Solução de problemas" (gerente e vendedor), com confirmação, pede a permissão opcional `browsingData` no clique e limpa só os dados de `https://web.whatsapp.com` (cache, IndexedDB, localStorage, service workers, cookies), recarregando as abas do WhatsApp Web; nunca toca nos dados da extensão. Negada a permissão, mostra o passo a passo manual.
- **Configurações (configurar)**: página grande em aba própria, com menu lateral esquerdo retrátil (estado lembrado no PC): Início, Licença, Fluxos, Funil, Vendedores, Distribuição, Follow-up, Dashboard, Configurações gerais, Backup (vendedor vê só o que lhe cabe).

### 7.10 Entregáveis
1. ZIP com `dist/` pronto para "Carregar sem compactação".
2. Código-fonte completo (estrutura modular), testes Vitest do motor de fluxo, distribuição e licença.
3. README (instalação, build, uso, riscos dos Termos do WhatsApp, recomendação de API oficial em escala).
4. Documentação do formato JSON dos fluxos.
5. Manual rápido para o cliente leigo (gerente e vendedor, incluindo como criar a pasta compartilhada / Drive).
6. Lista de limitações conhecidas e próximos passos.
7. Guia de publicação na Chrome Web Store + textos da listagem + política de privacidade pronta para publicar.

### 7.11 Critérios de aceite
- Instala no Chrome sem erros de manifest.
- Painel abre no WhatsApp Web e lista as conversas.
- Fluxo de exemplo de 3 blocos executa e responde corretamente (testado no motor e manualmente).
- Respostas rápidas funcionam por atalho.
- Etiquetas persistem após recarregar.
- Dashboard mostra métricas calculadas dos dados locais.
- Gerente + 1 vendedor na mesma pasta: lead distribuído pela roleta aparece só para o vendedor certo; transferência entre vendedores funciona; dois pedidos simultâneos do mesmo lead → só um ganha.
- Teste grátis ativa, alerta aparece 3 dias antes e bloqueia no vencimento (testado com relógio simulado).
- Licença emitida pelo gerador atual para o produto `atendeai` é aceita; de outro produto ou outro PC é recusada.

## 8. Deixado para o construtor
- Estrutura exata de pastas do código e nomes de arquivos.
- Formato interno detalhado dos arquivos de sincronização (respeitando: um escritor por arquivo, gerente como autoridade, versão do formato).
- Escolha entre `idb` e Dexie; biblioteca do canvas (ex.: React Flow).
- Layout fino das telas, dentro das paletas definidas.
- Estratégia de seletores DOM para injetar o painel (centralizados num arquivo).
- Intervalos de polling e heartbeat, desde que respeitem os padrões acima.
