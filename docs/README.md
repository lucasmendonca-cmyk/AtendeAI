# AtendeAI — guia para quem desenvolve

Extensão do Chrome (Manifest V3) de CRM e atendimento sobre o WhatsApp Web, para pequenas equipes: chatbot de menus, funil, etiquetas, respostas rápidas, distribuição de contatos entre até 4 computadores, follow-up e métricas. Tudo roda no navegador; não há servidor.

> **Leia antes de vender ou usar: risco com os Termos do WhatsApp.** Veja a seção [Riscos](#riscos-termos-do-whatsapp-e-api-oficial).

## Instalar para testar (sem a loja)
Requisitos: Node 22.18 ou mais novo e Google Chrome.

1. `npm ci`
2. `npm run build:dev` (gera `dist/` **com** o campo `key`, para o ID da extensão ser sempre o mesmo).
3. No Chrome, abra `chrome://extensions`, ligue o **Modo do desenvolvedor** e clique em **Carregar sem compactação**.
4. Escolha a pasta `dist/` e abra `https://web.whatsapp.com`.

## Gerar o pacote da loja
1. `npm run build` (sem `key`: a Chrome Web Store recusa esse campo).
2. `npm run zip` → `release/AtendeAI-v1.0.0.zip` (a versão vem do `package.json`).
3. Siga o passo a passo em [chrome-web-store.md](chrome-web-store.md).

## Testes
- `npm run typecheck` — TypeScript sem emitir arquivos.
- `npx vitest run` — todos os testes (motor de fluxo, distribuição, sincronização, licença, páginas e painel).
- Não existe teste automatizado contra o WhatsApp Web real. Veja [limitacoes.md](limitacoes.md).

## Arquitetura em uma página
| Peça | Onde | O que faz |
|---|---|---|
| Content script | `src/content` | Roda no WhatsApp Web, injeta o painel (iframe) e conversa com a ponte. Ajusta a largura do iframe quando o painel pede (`panel:layout`): cheia com a gaveta aberta, só a faixa de ícones (48 px) com ela recolhida. |
| Ponte WA-JS | `src/wa`, `injected.js` | Roda no contexto da página, usa a biblioteca `@wppconnect/wa-js` (empacotada, sem `eval`) para listar conversas, abrir chats e enviar mensagens. Comunica-se por mensagens com o content script. |
| Painel | `src/panel`, `panel.html` | **Para atuar.** Faixa de ícones à direita (Lead, Respostas rápidas, Anotações, Transferir, Bot neste lead, Sugestões, Conversas); cada ícone abre uma gaveta, e o estado aberto/recolhido fica em `kv('ui').panelOpen`. No alto, um menu recolhido com bot liga/desliga (só gerente), licença, paleta e o botão **Configurações** (abre a aba do app). É também onde roda a sincronização e o bot do PC. |
| Páginas do app | `src/app`, `app.html` | **Para configurar.** Aba própria com menu lateral esquerdo retrátil (ícone + texto; recolhido = só ícones; lembrado no `localStorage`). Gerente: Início, Licença, Fluxos, Funil, Vendedores, Distribuição, Follow-up, Dashboard, Configurações, Backup. Vendedor: Licença, Follow-up, Dashboard, Configurações, Backup. |
| Background | `src/background` | Service worker: abre as páginas do app, responde sobre licença e executa as edições do grupo. |
| Sincronização | `src/sync` | Protocolo por pasta (abaixo). |
| Licença | `src/license` | Chave do PC, verificação do código e teste grátis (abaixo). |
| Fluxos e bot | `src/flow` | Esquema, validação, motor e execução dos fluxos. Formato em [fluxos-json.md](fluxos-json.md). |
| CRM local | `src/crm`, `src/metrics` | Dados no IndexedDB (Dexie) e cálculo do dashboard. |

### Protocolo da pasta de trabalho
- O gerente escolhe uma pasta (rede local ou Google Drive para computador); os vendedores apontam para a mesma pasta.
- O **funil é livre**: as etapas (nome, cor, marca em aberto/ganho/perdido, ordem) ficam no `gerente/estado.json` e só o gerente edita. Cada campanha de follow-up escolhe a sua etapa, e as três automações (sem resposta → etapa, esgotou as tentativas → etapa, respondeu → etapa) apontam para etapas escolhidas pelo gerente. Não existe mais etapa "Perdido" fixa.
- **Cada PC escreve só nos próprios arquivos** (`pcs/<id-pc>/...`). O gerente é a autoridade: vendedores gravam *pedidos* (pegar contato, transferir, mover no funil), o gerente valida, aplica e publica `gerente/estado.json`.
- Dois pedidos para o mesmo contato: vale o que o gerente processar primeiro (entre os pedidos lidos na mesma rodada, pelo horário do pedido e, em empate, pelo menor ID); o outro recebe "já atribuído". Com o Google Drive, o pedido que chega antes à pasta pode vencer um mais antigo que ainda não chegou.
- **Um só escritor do `gerente/estado.json`:** o painel do gerente no WhatsApp Web. A página de Configurações nunca grava a pasta; ela envia a alteração ao painel e, sem o WhatsApp Web aberto no PC do gerente, mostra "Abra o WhatsApp Web neste computador para salvar esta alteração". Cada alteração leva um `opId` (reaplicar não duplica), e o painel só confirma depois de gravar. Com várias abas do WhatsApp Web, só uma sincroniza (`navigator.locks`); as outras só leem e repassam ao escritor as ações e o número do WhatsApp logado nelas.
- **Distribuição:** contato novo sem dono é distribuído na primeira mensagem quando o bot não vai atendê-lo (bot desligado, sem fluxo válido, "não automatizar" ou fora do horário); com o bot atendendo, na transferência para humano. O gerente recebe contatos se estiver entre os membros. Grupo só com o PC do gerente: o contato fica com o gerente. PC com licença bloqueada aparece offline e não recebe contatos.
- **Gerente reinstalado ou em PC novo:** com o número da empresa, assume a vaga do gerente antigo quando a presença dele está parada há mais de 5 minutos (ou 6× o intervalo de sincronização, se for maior), lida na hora; com o antigo ainda ativo, fica bloqueado com "Já existe um gerente ativo nesta pasta". Restaurar backup mantém as vagas, os PCs removidos e as respostas aos pedidos atuais.
- Leitura por polling: 3 s em rede local, 15 s no Drive.
- **Nunca vai para a pasta:** texto de conversas, respostas rápidas e anotações. O backup diário de cada PC (pasta `backup/`, últimos 7) é a exceção de propósito e contém as respostas rápidas e anotações daquele PC.
- Detalhes e decisões: [2026-11-29-atendeai-design.md](2026-11-29-atendeai-design.md).

### Licença
- Mesmo gerador de licenças dos outros programas, sem alterar o gerador. Código `LIC1.<payload>.<assinatura>` (Ed25519); chave do PC no formato `PC1-...` (salt `afiliado-suite/hwid/v1`).
- Produto: **`atendeai`**. Licença paga dura 30 dias; vitalícia usa `2099-12-31`.
- Teste grátis: 10 dias a partir do clique, sem contato. Alerta 3 dias antes do vencimento (teste e licenças pagas).
- A loja atualiza a extensão sozinha; não existe checagem de versão por site.

#### Cadastrar o produto `atendeai` no gerador
1. Abra o gerador de licenças e cadastre um novo app/produto com o identificador exatamente `atendeai`.
2. Confira que ele usa o mesmo par de chaves já embutido na extensão (`src/license/publicKey.ts`). Se criar um par novo, troque a chave pública e rode os testes.

#### Emitir o pacote de 4 PCs
O pacote "até 4 PCs" são **4 códigos emitidos de uma vez**, um por chave de PC, todos com o mesmo vencimento.
1. Peça ao cliente a chave (`PC1-...`) de cada computador. Ela aparece em **Licença → Chave deste computador**.
2. No gerador, emita um código para cada chave: produto `atendeai`, nome do cliente, vencimento (30 dias, ou `2099-12-31` para vitalícia).
3. Envie cada código ao dono da chave correspondente. Cada PC cola o seu em **Licença → Já tenho licença**. O gerente vê a situação de todos em **Licenças do grupo**.
4. Para renovar, repita com as mesmas chaves e novo vencimento.

## Riscos: Termos do WhatsApp e API Oficial
**O AtendeAI automatiza o WhatsApp Web, e isso não é um uso oficial.** Os Termos do WhatsApp proíbem automação não oficial. O número da empresa pode ser **limitado ou banido**, mesmo com os cuidados do produto (bot desligado por padrão, atraso humano, só responde quem escreveu primeiro, campanhas só para quem já conversou com a empresa, limite por hora e palavra de saída).

- Avise isso ao cliente antes da venda, no primeiro uso e nas configurações.
- Use um número que a empresa aceite arriscar. Não use o número principal se o risco for inaceitável.
- **Recomendação em escala:** para alto volume, muitos contatos novos ou operação crítica, use a **API Oficial do WhatsApp (WhatsApp Business Platform)**. O AtendeAI atende bem equipes pequenas com conversas iniciadas pelo cliente.
- A extensão não é afiliada, associada nem endossada pelo WhatsApp ou pela Meta.

## Outros documentos
- [manual-cliente.md](manual-cliente.md) — passo a passo para gerente e vendedor.
- [limitacoes.md](limitacoes.md) — limitações, próximos passos e o que foi verificado.
- [chrome-web-store.md](chrome-web-store.md) — publicação na loja.
- [privacidade.html](privacidade.html) — política de privacidade para publicar.
- [fluxos-json.md](fluxos-json.md) — formato dos fluxos.
