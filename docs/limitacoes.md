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
- **Reautorização da pasta.** O Chrome pode pedir de novo a permissão da pasta depois de reiniciar. O botão **Reconectar pasta** resolve, sem refazer a configuração.
- **PCs idênticos podem compartilhar licença.** A chave do PC usa modelo da CPU, SO/arquitetura/memória e placa de vídeo, mais um ID de instalação. Dois computadores de modelo idêntico podem aceitar o mesmo código. Risco aceito.
- **O backup diário na pasta compartilhada contém as respostas rápidas e as anotações daquele PC.** Quem tem acesso à pasta consegue ler esses arquivos. Evite guardar dados sensíveis nelas, ou restrinja o acesso à pasta `backup/`.
- **Envio incerto nunca é repetido.** Se não der para saber se uma mensagem do bot ou de campanha saiu (por exemplo, falha de rede no meio do envio), o AtendeAI **não reenvia**. Raramente uma mensagem pode faltar; **nunca** é enviada em duplicidade.
- **Edição simultânea do mesmo campo:** se o gerente e um vendedor mudam o mesmo campo ao mesmo tempo, **vale o pedido do vendedor**.
- **Atraso do Google Drive.** Os arquivos podem levar de segundos a cerca de 1 minuto para chegar aos outros PCs.
- Leads só viram "Perdido" automaticamente quando o gerente tem uma campanha de follow-up ligada.

## Próximos passos
- "Programinha" no PC1 (processo sempre ligado) para o bot não depender do navegador aberto; o formato de dados já permite isso.
- Vários números de WhatsApp.
- Atalhos de menu e melhorias de navegação.
- Mais de 4 PCs.
- Integração com a API Oficial do WhatsApp para clientes de alto volume.

## Verificado em
Última verificação automatizada: 30/11/2026.

| Verificação | Resultado |
|---|---|
| `npm run typecheck` | sem erros |
| `npx vitest run` | 51 arquivos, 456 testes, todos passando |
| `npm run build` (loja) | sem erros; manifest sem `key`; sem `eval` no código gerado |
| `npm run zip` | `release/AtendeAI-v1.0.0.zip` criado (15 arquivos, sem `.pem`) |
| Capturas da loja | construtor, dashboard e vendedores geradas com dados fictícios, no Chrome, renderizando as páginas reais |

### Ainda NÃO verificado (pendente: teste manual do Lucas no Chrome real)
Nada abaixo foi testado em navegador real com WhatsApp Web. O **canvas do construtor de fluxos** foi só renderizado em captura de tela, e **toda a integração com o WhatsApp** (WA-JS, painel dentro do WhatsApp Web, leitura de conversas, envio) **não foi verificada** num navegador de verdade.

Checklist com dois perfis do Chrome apontando para a mesma pasta local (um gerente e um vendedor):
- [ ] Instala sem erro de manifest.
- [ ] O painel lista as conversas.
- [ ] O fluxo de exemplo responde.
- [ ] `/ola` funciona.
- [ ] A etiqueta persiste depois do F5.
- [ ] O dashboard mostra números.
- [ ] A roleta entrega o contato ao vendedor certo.
- [ ] Na transferência entre vendedores, só um ganha o pedido simultâneo.
- [ ] Teste grátis com relógio simulado: alerta no 8º dia e bloqueio no 11º.
- [ ] Uma licença real do gerador é aceita e uma de outro produto é recusada.
- [ ] Botão "Abrir AtendeAI" no painel e menu das páginas por papel.

Registre o resultado aqui quando fizer.

### Itens da loja pendentes
- Captura 1280×800 do **painel** dentro do WhatsApp Web: precisa de uma sessão real do WhatsApp Web e não pôde ser gerada aqui. Tire com dados fictícios (sem contatos reais).
- Conferir no Chrome limpo o ZIP final antes de enviar.
