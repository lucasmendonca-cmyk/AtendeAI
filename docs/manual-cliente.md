# Manual do AtendeAI

Para quem nunca mexeu com isso. Siga os passos na ordem. Em caso de dúvida, fale com o Lucas: WhatsApp (31) 99798-0757 ou lucasmendonca@gmail.com.

**Importante:** o AtendeAI usa o WhatsApp Web de um jeito não oficial. Existe o risco de o WhatsApp limitar ou bloquear o número. Para volume muito alto, o ideal é a API Oficial do WhatsApp.

---

# Parte 1 — Gerente (quem manda na empresa)

## 1. Criar a pasta de trabalho compartilhada
A pasta é onde os computadores da equipe se encontram. Escolha **uma** das duas formas.

**A) Pasta na rede do escritório (Windows)**
1. No computador do gerente, crie uma pasta, por exemplo `AtendeAI`.
2. Clique com o botão direito na pasta e escolha **Conceder acesso a** → **Pessoas específicas**.
3. Adicione os colegas, dê permissão de **Leitura/Gravação** e clique em **Compartilhar**.
4. Nos outros computadores, abra **Rede** e acesse essa pasta (ou mapeie como uma unidade).

**B) Google Drive para computador**
1. Instale o **Google Drive para computador** no computador do gerente e entre na conta.
2. No Drive, crie uma pasta `AtendeAI`.
3. Clique em **Compartilhar** e adicione o e-mail de cada vendedor como **Editor**.
4. Nos computadores dos vendedores, instale o Drive para computador, entre na conta e confirme que a pasta aparece (em **Compartilhados comigo**, adicione um atalho ao Meu Drive, se preciso).

> Pode levar até 1 minuto para o Drive trazer as mudanças. Isso é normal.

## 2. Instalar a extensão
1. Abra o Chrome e entre na **Chrome Web Store**.
2. Procure por **AtendeAI** e clique em **Usar no Chrome**.
3. Ao instalar, abre sozinha a tela **Bem-vindo ao AtendeAI**. Se ela não abrir, entre em `https://web.whatsapp.com`, faça login com o número da empresa e, no painel, clique em **AtendeAI** (no alto) e depois em **Configurações** (enquanto o cadastro não termina, o botão leva a esta tela).

## 3. Licença: teste grátis ou código
Na tela **Bem-vindo ao AtendeAI**:
1. Para testar, clique em **Teste grátis 10 dias**. Não precisa de cadastro.
2. Se já tem uma licença, clique em **Já tenho licença**, cole o código e confirme. Para voltar, use **Voltar**.
3. Se quer comprar, clique em **Comprar licença** (abre o WhatsApp do Lucas com a chave do seu computador).

## 4. Cadastro do gerente e pasta da empresa
Siga as telas, na ordem:
1. Em **Este computador será:**, clique em **Gerente**.
2. Em **Seu nome**, digite o seu nome e clique em **Continuar**.
3. Em **Escolha a pasta de trabalho**, digite o **Nome da empresa**.
4. Clique em **Escolher pasta**. Abre a janela do Chrome: selecione a pasta que você criou no passo 1 e confirme (se o Chrome perguntar, permita ver e editar os arquivos).
5. Aparece **Pasta pronta** com o nome da pasta. Clique em **Continuar**. (Em **Escolher depois** você pula e escolhe a pasta mais tarde em **Configurações**.)
6. Na tela de aviso, leia o texto sobre o risco de bloqueio do número, marque **Entendi os riscos** e clique em **Concluir**.
7. Aparece **Tudo pronto**. Abra o WhatsApp Web para começar a atender.

### Onde fica cada coisa
O AtendeAI tem dois lugares:
- **No WhatsApp Web (para atender):** uma faixa fina de ícones no lado direito. É ali que você trabalha no dia a dia.
- **Na aba de Configurações (para configurar):** uma página grande, numa aba própria do Chrome. Para abrir, no painel do WhatsApp clique em **AtendeAI** (no alto) e depois em **Configurações**.

Na aba de Configurações, o **menu fica do lado esquerdo**: Início, Licença, Fluxos, Funil, Vendedores, Distribuição, Follow-up, Dashboard, Configurações e Backup. A página aberta fica destacada. Para ganhar espaço, clique na setinha **‹** ao lado do nome AtendeAI: o menu fica só com os ícones (passe o mouse em cima para ver o nome). Clique em **›** para mostrar os nomes de novo. O computador lembra a sua escolha.

> **Deixe o WhatsApp Web aberto para salvar.** As mudanças em Vendedores, Distribuição, Funil, Follow-up (limite por hora e automações) e a restauração de backup são gravadas pelo AtendeAI que está no WhatsApp Web deste computador. Se ele estiver fechado, aparece **"Abra o WhatsApp Web neste computador para salvar esta alteração"**: abra o WhatsApp Web e clique em salvar de novo (o que você digitou continua na tela).

## 5. Cadastrar e ver os vendedores
1. No menu da esquerda, abra **Vendedores**.
2. Quando um vendedor instalar e escolher a pasta, o computador dele aparece sozinho na lista.
3. Para mudar nome ou cor, clique em **Editar**.
4. Para tirar alguém da distribuição por um tempo, clique em **Marcar ausente**.
5. Para liberar uma vaga, use **Remover PC**. O grupo tem no máximo 4 computadores (você + 3).

## 6. Distribuição dos contatos
1. Abra **Distribuição**.
2. Escolha como os contatos novos são distribuídos: roleta, porcentagem, fila livre ou manual.
3. Marque quem entra na distribuição. Você também pode entrar: marque o seu nome.
4. Clique em **Salvar**.

Quando acontece: com o bot desligado (ou sem fluxo ativo), o contato novo é distribuído assim que manda a primeira mensagem. Com o bot ligado, ele é distribuído quando o bot passa a conversa para uma pessoa. Só recebe quem está online, não está ausente e está com a licença em dia. Se o grupo tem só o seu computador, os contatos novos ficam com você.

## 7. Montar o funil
O funil são as etapas por onde o contato passa (por exemplo: Novo, Em atendimento, Concluído). Cada empresa monta o seu.
1. No menu da esquerda, abra **Funil**.
2. O AtendeAI já vem com 6 etapas: Novo, Em atendimento, Aguardando, Perdido, Sem retorno e Concluído. Pode mudar tudo.
3. Para criar uma etapa, clique em **Adicionar etapa**, escreva o **Nome**, escolha a **Cor** e a **Marca (para o Dashboard)**: **Em aberto**, **Ganho** ou **Perdido**. A taxa de conversão do Dashboard usa essas marcas (ganhos ÷ ganhos + perdidos).
4. Use **Subir** e **Descer** para mudar a ordem. Todo contato novo entra na **primeira etapa** da lista.
5. Para excluir uma etapa que tem contatos, o AtendeAI pergunta para qual etapa eles vão antes. O funil precisa ter pelo menos uma etapa.
6. Só o gerente mexe no funil. Os vendedores só mudam os contatos de etapa (se você permitir). Vale para todos os computadores do grupo.

> Se você excluir uma etapa usada num fluxo do bot ou numa automação de follow-up, o AtendeAI avisa e aquilo fica parado até você escolher outra etapa.

## 8. Montar o primeiro fluxo (a partir do exemplo)
1. Abra **Fluxos**.
2. Clique em **Carregar exemplo**. Aparece um fluxo pronto: saudação, menu "Preços / Atendente", resposta e transferência.
3. Clique em um quadro para trocar o texto. Para ligar quadros, arraste de uma bolinha à outra.
4. Clique em **Ativar fluxo**. Se estiver faltando algo, o AtendeAI avisa o que corrigir.

## 9. Ligar o bot
1. Em **Fluxos**, marque **Bot ligado**. (Também dá para ligar e desligar no WhatsApp Web: clique em **AtendeAI**, no alto do painel, e use **Bot ligado**.)
2. Pronto: o bot só responde **o primeiro contato de uma pessoa nova** (ou quem volta depois de muito tempo). Ele nunca entra numa conversa em andamento, e para na hora se alguém da equipe digitar.
3. O bot só funciona **no computador do gerente**, com o WhatsApp Web aberto.
4. Ele vem **desligado** de fábrica. Desmarque a caixa quando quiser parar.

## 10. Campanhas (follow-up e comunicado)
1. Abra **Follow-up**.
2. Clique em **Novo follow-up** (para tentar recuperar clientes parados) ou **Novo comunicado** (aviso a clientes que já conversaram com a empresa).
3. No follow-up, em **Quem recebe: contatos na etapa**, escolha a etapa do funil (por exemplo, "Perdido"). Recebem só os contatos que estão nessa etapa e que são do dono da campanha.
4. Escreva até 4 mensagens (uma é sorteada a cada envio), escolha dias, horário e o limite por hora.
5. Ligue a campanha. Quem responder ou pedir para sair (por exemplo "sair", "parar", "não quero") não recebe mais nada.

### As 3 automações do funil
Na mesma página, em **Automações do funil (valem para todos os computadores)**, você escolhe para qual etapa o contato vai sozinho:
1. **Cliente sem responder → mover para:** depois de alguns dias sem resposta, o contato vai para a etapa escolhida (padrão: **Perdido**). Pode deixar **Desligada**.
2. **Acabaram as tentativas sem resposta → mover para:** depois da última tentativa do follow-up, o contato vai para esta etapa (padrão: **Sem retorno**).
3. **Cliente respondeu → voltar para:** quando o cliente responde, ele volta para esta etapa (padrão: **Em atendimento**), com o mesmo dono.

Clique em **Salvar automações**. Se a etapa escolhida for excluída do funil, a automação desliga e aparece um aviso para escolher outra.

> Atenção: a automação "Cliente sem responder" só move contatos quando existe **uma campanha de follow-up ligada**. Sem isso, o contato só muda de etapa quando alguém muda à mão.

## 11. Backup
1. Abra **Backup**.
2. Clique em **Fazer backup agora**. O arquivo também pode ser baixado.
3. Todo dia o AtendeAI faz um backup sozinho na pasta de trabalho e guarda os 7 últimos.
4. Para voltar, clique em **Restaurar de arquivo…** (com o WhatsApp Web aberto neste computador). A restauração traz as configurações e os contatos do backup; os computadores do grupo continuam os de agora.

**Trocar o computador do gerente (ou reinstalar):** feche o WhatsApp Web no computador antigo, instale no novo, escolha **Gerente** e a mesma pasta, e entre no WhatsApp Web com o número da empresa. Depois de uns 5 minutos com o antigo fechado (6 minutos ou mais se a sincronização estiver mais lenta, como no Google Drive), o computador novo assume o lugar do antigo, com o seu cadastro e os seus contatos.

---

# Parte 2 — Vendedor

## 1. Instalar
1. Abra o Chrome e entre na **Chrome Web Store**.
2. Procure por **AtendeAI** e clique em **Usar no Chrome**.
3. Abra o `https://web.whatsapp.com` e entre com o **mesmo número da empresa** (o do gerente).

## 2. Cadastro do vendedor (licença e pasta)
Ao instalar abre a tela **Bem-vindo ao AtendeAI**. Se não abrir, no painel do WhatsApp Web clique em **AtendeAI** (no alto) e depois em **Configurações**.
1. **Licença primeiro.** Clique em **Teste grátis 10 dias** ou, se você recebeu um código do seu computador, em **Já tenho licença** (cole o código e confirme). Cada computador precisa da sua licença ou do seu teste.
2. Em **Este computador será:**, clique em **Vendedor**.
3. Em **Seu nome**, digite o seu nome e clique em **Continuar**.
4. Em **Escolha a pasta de trabalho**, clique em **Escolher pasta** e selecione **a mesma pasta** do gerente (pela rede ou pelo Google Drive). Se aparecer "Esta pasta ainda não foi preparada pelo gerente", peça para ele fazer o cadastro dele primeiro.
5. Quando aparecer **Pasta pronta**, clique em **Continuar**.
6. Leia o aviso de risco, marque **Entendi os riscos** e clique em **Concluir**.
7. Aparece **Tudo pronto**. Se o gerente tiver vaga (limite de 4 computadores), você entra sozinho.

## 3. Usar o painel
No lado direito do WhatsApp Web fica uma **faixa fina de ícones**. Cada ícone abre uma gaveta com uma ação para a conversa aberta. Clique no mesmo ícone de novo (ou em **Recolher**) para fechar a gaveta e devolver o espaço ao WhatsApp. O computador lembra se a gaveta ficou aberta ou fechada.

| Ícone | Para que serve |
|---|---|
| **Lead** (pessoa) | Quem atende o contato, a **etapa do funil** (com a cor da etapa) e as **etiquetas**. Abre nesta gaveta. |
| **Respostas rápidas** (raio) | Mandar uma resposta pronta na conversa. |
| **Anotações** (bloco) | Anotar algo sobre o contato. |
| **Transferir** (setas) | Passar o contato para outro vendedor (se o gerente permitir). |
| **Bot neste lead** (robô) | Desligar a automação só neste contato: o bot e o follow-up deixam de mandar mensagem para ele. Para religar, fale com o gerente. |
| **Sugestões** (lâmpada) | Sugestões de resposta e de follow-up que o gerente mandou. Um número no ícone mostra quantas estão esperando. |
| **Conversas** (lista) | Suas conversas, com filtro por etapa e etiqueta. |

1. Você vê só os seus contatos. Os contatos sem dono aparecem para você pegar, se o gerente permitir.
2. Se aparecer uma **bolinha amarela** no alto da faixa (licença vencendo em até 3 dias, problema com a pasta de trabalho, gerente offline ou você marcado como ausente), passe o mouse para ler o aviso ou clique nela para abrir o painel com o aviso. Se a licença ficar bloqueada (vencida, inválida, ou sem teste ou licença ativa), o painel inteiro dá lugar à tela de licença e este computador para de receber contatos novos até a licença voltar.
3. No alto do painel, clique em **AtendeAI** para ver a licença, trocar as cores, marcar **Estou ausente** e abrir **Configurações**.

## 4. Respostas rápidas
1. Clique no ícone **Respostas rápidas** e crie uma resposta com um atalho, por exemplo `/ola`.
2. Você pode anexar arquivos (PDF, foto, vídeo).
3. Para usar, clique na resposta. O texto e os arquivos vão para a conversa aberta.
4. As respostas rápidas e anotações **ficam só neste computador**.

## 5. Aceitar sugestões do gerente
1. Quando o gerente enviar uma sugestão, aparece um número no ícone **Sugestões**. Clique nele para ver a prévia.
2. Clique em **Aceitar** para guardar nas suas respostas, ou recuse.

## 6. Estou ausente
1. No alto do painel, clique em **AtendeAI** e depois em **Estou ausente** quando for sair.
2. Você deixa de receber contatos novos.
3. Ao voltar, clique em **Voltei**.

---

# Renovação da licença
1. Quando faltarem 3 dias para o vencimento, aparece um aviso no painel (vale para o teste grátis e para a licença paga).
2. Clique no botão de WhatsApp ou e-mail do aviso: a mensagem já vai pronta, com a chave do seu computador.
3. Depois do pagamento, você recebe um código novo. Abra **Licença**, cole o código e salve.
4. Se vencer, o painel e o bot param, **mas nenhum dado é perdido**. Basta colar o código novo.
5. Cada computador do grupo precisa do seu próprio código.

# WhatsApp Web não mostra o QR code
Às vezes o WhatsApp Web fica carregando para sempre e nunca mostra o QR code (os dados que ele guarda no computador estragaram).
1. Abra **Configurações**: clique no ícone do AtendeAI na barra do Chrome e, no menu da esquerda, em **Configurações** (com o WhatsApp Web travado, o painel pode não aparecer).
2. Em **Solução de problemas**, clique em **Reparar WhatsApp Web**.
3. Leia o aviso: o WhatsApp deste computador vai ser desconectado e você vai ler o QR code de novo. **Seus dados do AtendeAI (contatos, anotações, respostas rápidas) não são apagados.** Clique em **Reparar**.
4. Se o Chrome perguntar, permita. As abas do WhatsApp Web recarregam sozinhas. Aparece **"Pronto. Leia o QR code no WhatsApp Web para conectar de novo."**
5. No celular, leia o QR code.

**Se o Chrome não permitir (ou o botão não resolver), faça à mão:**
1. Abra uma aba nova e digite `chrome://settings/content/all`.
2. Na busca, digite `whatsapp`.
3. Clique na **lixeira** ao lado de `web.whatsapp.com` e confirme.
4. Abra `https://web.whatsapp.com` e leia o QR code.

# Se algo der errado
| O que aparece | O que fazer |
|---|---|
| **Reconectar pasta** | O Chrome pediu a permissão de novo (acontece depois de reiniciar). Clique no botão e escolha a mesma pasta. Nada precisa ser refeito. |
| **Grupo completo (4 de 4)** | Já tem 4 computadores. Peça ao gerente para remover um em **Vendedores → Remover PC**. |
| **Este WhatsApp não é o número da empresa** | Você entrou com outro número. Saia e entre com o número da empresa. Se o gerente mudou de número de propósito, ele precisa confirmar a troca. |
| **Gerente offline — bot pausado** | O computador do gerente está desligado ou sem o WhatsApp Web aberto. Peça para ligar. Enquanto isso os contatos novos ficam livres e você pode pegá-los. |
| **Abra o WhatsApp Web neste computador para salvar esta alteração** | A aba de Configurações só salva com o WhatsApp Web aberto no computador do gerente. Abra e clique em salvar de novo. |
| **Já existe um gerente ativo nesta pasta** | Outro computador ainda está como gerente desta pasta. Feche o WhatsApp Web (ou o Chrome) nele e espere uns 5 minutos (mais, se a sincronização for mais lenta): este computador assume sozinho. |
| **O AtendeAI está ativo em outra aba do WhatsApp Web** | O WhatsApp Web está aberto em duas abas. Use uma só e feche a outra. |
| O WhatsApp Web fica carregando e não mostra o QR code | Use **Configurações → Solução de problemas → Reparar WhatsApp Web** (veja "WhatsApp Web não mostra o QR code"). |
| A pasta não atualiza | No Google Drive, espere até 1 minuto e confira se o Drive para computador está conectado. |
| Esqueci como usar | Fale com o Lucas: (31) 99798-0757. |
