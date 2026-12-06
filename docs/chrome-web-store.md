# AtendeAI na Chrome Web Store — guia de publicação

Revisado em 30/11/2026 contra o `dist/manifest.json` da v1.0.0 (build da loja, sem `key`).

## 1. Antes de começar (uma vez só)
1. Crie a conta de desenvolvedor em https://chrome.google.com/webstore/devconsole com o Google `lucasmendonca@gmail.com`. A taxa de registro é única. Confira o valor atual na própria tela.
2. Preencha o perfil do editor: nome público ("Lucas Mendonça"), e-mail de contato verificado e site (`lucasmendonca.ia.br`).
3. Publique a **política de privacidade** em `https://lucasmendonca.ia.br/atendeai/privacidade`. O texto fica em `docs/privacidade.html` e a loja exige o link.

## 2. Gerar o pacote
- `npm run build && npm run zip` → `release/AtendeAI-vX.Y.Z.zip`.
- O build da loja **não leva o campo `key`**, porque a loja recusa com a mensagem "key field is not allowed in manifest". O `npm run build:dev` (com `key`) serve só para testes internos.
- Antes de enviar, confira:
  - `version` maior que a da versão publicada anterior.
  - `description` com no máximo 132 caracteres (a do manifest é o mesmo texto do resumo da listagem abaixo, com exatamente 132).
  - Ícones de 16, 32, 48 e 128 px.
  - Nenhum arquivo `.pem` dentro do ZIP.

## 3. Listagem (textos prontos)
- **Nome:** AtendeAI
- **Resumo (132 caracteres):** Atendimento organizado no WhatsApp Web: chatbot de menus, funil, etiquetas, respostas rápidas e distribuição de leads para a equipe.
- **Categoria:** Produtividade → Ferramentas (ou "Comunicação", conforme as opções disponíveis).
- **Idioma:** Português (Brasil).
- **Descrição longa:** tópicos com chatbot por menus sem programar (desligado até o gerente ativar), painel discreto ao lado do WhatsApp Web (uma faixa de ícones que abre só o que você precisa), respostas rápidas com arquivos, funil com etapas que a própria empresa monta e etiquetas, até 4 computadores no mesmo número (gerente + 3 vendedores), roleta/porcentagem/fila, métricas, teste grátis de 10 dias. Sobre as campanhas, use exatamente esta ideia: **"mensagens para clientes que já conversaram com a empresa"**, com limite por hora, horário programado e palavra de saída. **Nunca** escreva "disparo em massa". Inclua estas frases no fim:
  - "AtendeAI não é afiliado, associado nem endossado pelo WhatsApp ou pela Meta. WhatsApp é marca registrada da Meta Platforms."
  - "Automação não oficial pode levar ao bloqueio do número. Para alto volume, use a API Oficial do WhatsApp."
- **Imagens** (pasta `store/`): ícone 128×128 (`icone-128.png`), capturas 1280×800 com dados fictícios (`01-painel.png`, `02-construtor.png`, `03-dashboard.png`, `04-vendedores.png`) e bloco promocional 440×280 (`bloco-promocional-440x280.png`, só texto, sem logo do WhatsApp). As páginas do app aparecem com o menu lateral à esquerda. A `01-painel.png` mostra o painel de verdade (gaveta Lead aberta e o menu do alto expandido) ao lado de uma **tela simulada** parecida com o WhatsApp Web, sem logo e com contatos fictícios; se preferir, troque por uma captura numa sessão real com contatos fictícios. Mínimo da loja: 1 captura. **Não use o logo do WhatsApp.**

## 4. Aba "Privacidade" do painel do desenvolvedor
**Finalidade única (texto sugerido):** "Organizar o atendimento de empresas no WhatsApp Web: chatbot de menus, CRM com funil e etiquetas, respostas rápidas e distribuição de conversas entre os atendentes da própria empresa."

**Permissões do manifest final** (`dist/manifest.json`): `storage`, `unlimitedStorage`, `system.cpu`, `system.memory`; host `https://web.whatsapp.com/*`; opcionais `https://api.anthropic.com/*` e `https://api.openai.com/*`; permissão opcional `browsingData`. Não há `key`, nem `eval`, nem código remoto.

**Justificativa de cada permissão:**

| Permissão | Justificativa |
|---|---|
| `storage` | Guardar configurações, licença e preferências do usuário. |
| `unlimitedStorage` | Guardar contatos, etiquetas e respostas rápidas com anexos (PDF, imagens) no próprio computador. |
| `system.cpu`, `system.memory` | Gerar a "chave do computador" usada só para validar a licença do produto. Nada é enviado para servidores. |
| `https://web.whatsapp.com/*` | O produto funciona exclusivamente sobre o WhatsApp Web: exibe o painel e envia as mensagens configuradas pelo usuário. É também o único site onde o content script roda. |
| Opcionais `api.anthropic.com` / `api.openai.com` | Só quando o usuário liga a IA e informa a própria chave. Pedidas na hora. |
| Opcional `browsingData` | Opcional, pedida só quando o usuário clica em Reparar WhatsApp Web; limpa apenas os dados de web.whatsapp.com para destravar o carregamento. Nunca apaga outros sites nem os dados da própria extensão. |

**Código remoto:** "Não". Todo o código, incluindo a biblioteca WA-JS, vai dentro do pacote.

**Dados coletados (formulário):**
- Marque **Informações de identificação pessoal** (nome e telefone de contatos) e **Comunicações** (só se o usuário ligar "guardar conversas").
- Declare que os dados ficam no computador e na pasta escolhida pelo cliente, e que **não são vendidos, não são usados para publicidade e não são transferidos** ao desenvolvedor.
- Marque as 3 declarações de uso limitado.

## 5. Distribuição
- Visibilidade: comece como **Não listado** para testar com clientes reais pelo link e depois mude para **Público**.
- Regiões: Brasil, ou todas.
- Preço: gratuito na loja. A licença é vendida por fora, com o teste de 10 dias dentro do app. Isso é permitido desde que o anúncio deixe claro: "Teste grátis de 10 dias; após isso, licença mensal".

## 6. Revisão e riscos
- A revisão costuma levar de alguns dias a semanas. Extensões com permissão de host ampla ou que automatizam sites de terceiros recebem análise mais cuidadosa.
- Motivos comuns de reprovação, já evitados no projeto: código remoto, permissões sem justificativa, falta de política de privacidade, uso de marca de terceiros no nome ou ícone, descrição enganosa e spam. As campanhas de follow-up e comunicado só alcançam contatos que já conversaram com a empresa, têm limite por hora e respeitam a palavra de saída. Descreva-as assim na listagem e **nunca** como "disparo em massa".
- Mesmo aprovada, a loja pode remover a extensão no futuro se o WhatsApp ou a Meta reclamarem. Mantenha o ZIP de teste e a lista de clientes para avisar por fora.

## 7. Atualizações
1. Aumente a `version` no `package.json`.
2. Rode `npm run build && npm run zip`.
3. No painel, abra o item, vá em **Pacote → Enviar novo pacote** e envie para revisão.
4. Depois de aprovada, os clientes recebem a atualização automaticamente em algumas horas.
- A loja atualiza as extensões sozinha. O AtendeAI **não** faz checagem de versão por site nem baixa nada de fora.
- Quando o WhatsApp mudar e o WA-JS quebrar: atualize a dependência `@wppconnect/wa-js`, rode os testes e envie a versão. Na descrição da versão, escreva "Compatibilidade com a atualização do WhatsApp Web".

## 8. Checklist final
- [ ] Política de privacidade publicada e com o link no painel
- [ ] ZIP sem `key` e sem `.pem`
- [ ] Justificativas preenchidas para todas as permissões
- [ ] Capturas sem dados reais de clientes (as 4 de `store/`)
- [ ] Aviso de não afiliação e de riscos na descrição
- [ ] Teste completo do ZIP em um Chrome limpo
