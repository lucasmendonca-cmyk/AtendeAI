# Novidades da AtendeAI

Fonte da página https://lucasmendonca.ia.br/atendeai/novidades/ (gerada pelo build_novidades.py).
Mais nova em cima. Escrito para o cliente.

## 1.2.0 — 01/01/2027
**Novidades**
- Entrar na equipe ficou simples: na tela inicial, "Sou o gerente: criar equipe" ou "Entrar numa equipe". Sem código. Setores e códigos continuam, numa opção avançada.
- O computador novo pede para entrar e o gerente libera em Vendedores: como vendedor novo ou num cadastro já feito (ex.: "Liberar como Lucas2"), ou recusa. O mini painel do gerente avisa quando tem pedido.
- Pendências em cards no mini painel: mostram contato, prazo e situação. Um clique abre a conversa e as ações (resolver, editar; o gerente aprova ou recusa).
- Página de Pendências com filtros (vendedor, situação, busca) e grupos: Atrasadas, Aguardando aprovação, Recusadas e No prazo.
- O vendedor resolve e edita as próprias pendências, no mini painel e no painel geral. O gerente aprova ou recusa, como antes.
- Campo Vendedor na aba Lead: mudou o nome, mudou o dono do contato. A permissão agora é uma só, "Trocar o vendedor do contato", com alcance "só os meus" ou "qualquer contato".
- Papel Supervisor: um vendedor que ajuda o gerente no dia a dia (aprova pendências, cuida do funil, dos kits e dos vendedores). Bot, liberação de computadores e licença ficam no PC do gerente.
- Novos temas: Grafite (claro) e dois totalmente escuros, Meia-noite e Vulcão. Sálvia e Lavanda saíram.

**Correções**
- O aviso "Gerente offline" não aparece mais à toa: só depois de 3 minutos sem sinal do gerente.
- Computador removido não fica mais preso na tela de licença: aparece "Pedir para entrar de novo".
- Avisos claros no computador que ainda não entrou (número diferente, aguardando liberação, removido).
- Contatos que ficaram com um vendedor que não existe mais voltam para a fila.
- Resposta rápida aceita em Ideias aparece na hora, sem apertar F5.

## 1.1.0 — 30/12/2026
**Novidades**
- Página Bot reunida num só lugar, com: liga/desliga, horário próprio do bot (ou 24 horas), mensagem de fora do horário enviada uma vez por período, pausa quando o vendedor assume a conversa, menus e um teste do fluxo que não envia nada.
- O menu do bot entende "1", o nome da opção ou parte dele. As mensagens aceitam {{nome}}, {{primeiro_nome}} e {{saudacao}} (bom dia, boa tarde ou boa noite).
- Respostas rápidas no painel geral: o gerente cria, organiza e envia respostas para os vendedores, que aceitam ou recusam. Quando aceita, a resposta passa a ser do vendedor.
- No topo da conversa do WhatsApp aparecem quem atende, a etapa e o tempo de atendimento, que fica vermelho quando atrasa.
- Kanban dentro do painel geral, com botão para abrir em janela flutuante. No Kanban rápido, um atalho abre o Kanban completo em outra aba.
- Novo tema Azul petróleo. Na barra lateral, as cores viram quadradinhos para escolher.
- Novo som de alerta "Alertante", mais forte. O som atual continua como "Suave".
- Configurações organizadas em seções que abrem e fecham, com nova ordem no menu e página própria para a IA.
- Cadastro de vendedor numa janela compacta, já com todos os campos.
- Botões mais limpos, com ícones (✓, ✗, +, lixeira, lápis, setas e engrenagem).
- Link "O que mudou" ao lado da versão.
- Prompt do bot: escreva sobre o seu negócio e como a IA deve responder. Vale para todas as respostas da IA no bot.
- Área de testes da IA: converse com a IA como se fosse um cliente, sem enviar nada ao WhatsApp.
- Ideias no painel geral: o vendedor aceita ou recusa as respostas rápidas e os follow-ups enviados pelo gerente, e o gerente vê o retorno de cada um.
- O backup do gerente agora leva a licença. Ao restaurar em outro computador, ela continua valendo até o vencimento.
- Mini painel com divisória depois do Kanban rápido e barra que rola quando não cabe na tela.

**Correções**
- A cor escolhida não volta mais para a padrão depois de atualizar a página (F5).
- Cores e letras com mais contraste, mais fáceis de ler.
- O Dashboard abre na hora e não fica mais lento quando há muitas conversas.
- Toda exclusão no bot pede confirmação.
- O aviso "Trocar o número da empresa?" não aparece mais à toa para números com o 9 a mais.
- O Kanban dentro do painel geral abre direto, sem pedir para abrir o WhatsApp de novo.
- O Dashboard conta todas as conversas do funil e mostra os números lado a lado, em telas largas.

## 1.0.0 — 29/12/2026 (lançamento)
**Novidades**
- Kanban do funil por etapa, com valor, origem, vendedor e tempo de espera; janela própria com colunas de largura ajustável.
- Kanban rápido ao lado da conversa, com destaque para pendências e atrasos.
- Distribuição automática dos contatos entre os vendedores.
- Bot de atendimento com menus, perguntas e transferência, já com um fluxo de exemplo.
- Inteligência artificial opcional, com opções grátis (Groq, Gemini, NVIDIA, OpenRouter).
- Follow-up automático e comunicados, separados do bot.
- Kits de documentos, pendências e aprovação do gerente para concluir o atendimento.
- Controle da equipe: afastar, desligar e reativar vendedor, redistribuindo as conversas.
- Painel do Diretor com todos os setores da empresa.
- Até 4 computadores no mesmo número, sem servidor, sincronizados por uma pasta do Google Drive.

**Correções (antes do lançamento)**
- Contato sem nome agora aparece com o número no Kanban, e a busca pelo número encontra o contato.
- A janela de Afastar/Desligar vendedor cobre a tela inteira, sem faixa clara no topo.
