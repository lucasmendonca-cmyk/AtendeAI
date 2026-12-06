# Limitações conhecidas e próximos passos (v1.0.0)

## O que o AtendeAI não faz nesta versão
- **Sem servidor.** Não existe nuvem nem "programinha" no PC1; a sincronização é só pela pasta compartilhada.
- **Um número de WhatsApp** por empresa. Número diferente bloqueia o PC.
- **No máximo 4 PCs** por pasta (1 gerente + 3), e **1 gerente** por pasta.
- **Sem disparo em massa para listas frias.** Campanhas só alcançam quem já conversou com a empresa.
- **Sem login com senha.** O papel (gerente ou vendedor) é definido na configuração do PC.
- **Só conversas individuais.** O bot não responde em grupos nem a status.
- O texto das conversas, as respostas rápidas e as anotações **não sincronizam** entre os PCs.

## Limitações técnicas e de uso
- **Depende do WA-JS.** A leitura e o envio usam a biblioteca `@wppconnect/wa-js`. Quando o WhatsApp Web muda, ela pode quebrar até sair uma versão nova; é preciso atualizar a dependência, testar e publicar.
- **Risco nos Termos do WhatsApp.** Automação não oficial pode levar ao bloqueio do número. Em escala, use a API Oficial.
- **O bot e as campanhas só enviam com o PC ligado e o WhatsApp Web aberto.** Bot: só no PC do gerente. Campanha: só no PC do dono do contato. Com o PC desligado, o envio espera a próxima janela.
- **Reparar WhatsApp Web** pede a permissão opcional `browsingData` na hora do clique. Se o Chrome negar, o reparo tem de ser feito à mão (chrome://settings/content/all → whatsapp → lixeira). O reparo desconecta o WhatsApp Web deste PC (precisa ler o QR code de novo); os dados do AtendeAI ficam.
- **Reautorização da pasta.** O Chrome pode pedir de novo a permissão da pasta depois de reiniciar. O botão **Reconectar pasta** resolve, sem refazer a configuração.
- **PCs idênticos podem compartilhar licença.** A chave do PC usa modelo da CPU, SO/arquitetura/memória e placa de vídeo, mais um ID de instalação. Dois computadores de modelo idêntico podem aceitar o mesmo código. Risco aceito.
- **O backup diário na pasta compartilhada contém as respostas rápidas e as anotações daquele PC.** Quem tem acesso à pasta consegue ler esses arquivos. Evite guardar dados sensíveis nelas, ou restrinja o acesso à pasta `backup/`.
- **Envio incerto nunca é repetido.** Se não der para saber se uma mensagem do bot ou de campanha saiu (por exemplo, falha de rede no meio do envio), o AtendeAI **não reenvia**. Raramente uma mensagem pode faltar; **nunca** é enviada em duplicidade.
- **Edição simultânea do mesmo campo:** se o gerente e um vendedor mudam o mesmo campo ao mesmo tempo, **vale o pedido do vendedor**.
- **Atraso do Google Drive.** Os arquivos podem levar de segundos a cerca de 1 minuto para chegar aos outros PCs.
- A automação "Cliente sem responder → mover para [etapa]" só move contatos quando o gerente tem uma campanha de follow-up ligada.
- **A aba de Configurações só salva com o WhatsApp Web aberto no PC do gerente.** Quem grava a pasta é o painel do gerente; sem ele, a alteração não é salva e a tela avisa.
- **Trocar o PC do gerente exige o antigo desligado.** O PC novo só assume a vaga quando o antigo está parado há mais de 5 minutos (ou 6× o intervalo de sincronização, se for maior).
- **Várias abas do WhatsApp Web:** só uma sincroniza com a pasta; as outras só mostram os dados e repassam as ações.
- **O painel fica por cima da borda direita do WhatsApp Web.** Com a gaveta aberta ele cobre cerca de 360 px; recolhido, só a faixa de ícones (48 px). O WhatsApp Web em si não é redimensionado.

## Próximos passos
- "Programinha" no PC1 (processo sempre ligado) para o bot não depender do navegador aberto; o formato de dados já permite isso.
- Vários números de WhatsApp.
- Atalhos de menu e melhorias de navegação.
- Mais de 4 PCs.
- Integração com a API Oficial do WhatsApp para clientes de alto volume.

## Verificado em
Última verificação automatizada: 05/12/2026.

| Verificação | Resultado |
|---|---|
| `npm run typecheck` | sem erros |
| `npx vitest run` | 58 arquivos, 554 testes, todos passando (duas rodadas seguidas) |
| `npm run build` (loja) | sem erros; manifest sem `key`; sem `eval` no código gerado |
| `npm run zip` | `release/AtendeAI-v1.0.0.zip` criado (15 arquivos, sem `.pem`) |
| Capturas da loja | painel (com tela simulada do WhatsApp Web), construtor, dashboard e vendedores geradas com dados fictícios, no Chrome, renderizando os componentes reais com o menu lateral |

### Ainda NÃO verificado (pendente: teste manual do Lucas no Chrome real)
Nada abaixo foi testado em navegador real com WhatsApp Web. O **canvas do construtor de fluxos** foi só renderizado em captura de tela, e **toda a integração com o WhatsApp** (WA-JS, painel dentro do WhatsApp Web, leitura de conversas, envio) **não foi verificada** num navegador de verdade.

Checklist com dois perfis do Chrome apontando para a mesma pasta local (um gerente e um vendedor):
- [ ] Instala sem erro de manifest.
- [ ] O painel lista as conversas.
- [ ] O fluxo de exemplo responde.
- [ ] `/ola` funciona.
- [ ] A etiqueta persiste depois do F5.
- [ ] O dashboard mostra números.
- [ ] A roleta entrega o contato ao vendedor certo (com o bot desligado, já na primeira mensagem).
- [ ] Com a aba de Configurações aberta e o WhatsApp Web fechado, salvar mostra "Abra o WhatsApp Web neste computador para salvar esta alteração"; com ele aberto, salva.
- [ ] Duas abas do WhatsApp Web no mesmo PC: só uma sincroniza; ao fechá-la, a outra assume.
- [ ] Vendedor com licença vencida (relógio simulado) aparece offline e não recebe contatos.
- [ ] **Reparar WhatsApp Web**: o Chrome pede a permissão; depois de confirmar, o WhatsApp Web recarrega pedindo o QR code e os contatos do AtendeAI continuam lá.
- [ ] Gerente reinstalado: com o antigo aberto, "Já existe um gerente ativo nesta pasta"; com o antigo fechado, o novo assume a vaga.
- [ ] Na transferência entre vendedores, só um ganha o pedido simultâneo.
- [ ] Teste grátis com relógio simulado: alerta no 8º dia e bloqueio no 11º.
- [ ] Uma licença real do gerador é aceita e uma de outro produto é recusada.
- [ ] Faixa de ícones: cada ícone abre a gaveta, clicar de novo (ou em **Recolher**) estreita o painel para a faixa e devolve o espaço ao WhatsApp; o estado volta igual depois do F5.
- [ ] Topo do painel: **AtendeAI** expande; **Configurações** abre a aba do app; bot liga/desliga só no gerente.
- [ ] Menu lateral das páginas por papel; recolher e reabrir a aba mantém o menu recolhido.

Registre o resultado aqui quando fizer.

### Itens da loja pendentes
- A captura `store/01-painel.png` usa o painel real ao lado de uma **tela simulada** parecida com o WhatsApp Web (sem logo, contatos fictícios). Se quiser, troque por uma captura numa sessão real com contatos fictícios.
- Conferir no Chrome limpo o ZIP final antes de enviar.
