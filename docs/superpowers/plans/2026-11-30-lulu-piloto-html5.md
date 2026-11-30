# Lulu · Plano de execução do piloto HTML5

> **Para executar com agentes.** Use `superpowers:executing-plans` ou `superpowers:subagent-driven-development` e acompanhe as tarefas pelas caixas de seleção.

**Objetivo.** Entregar um protótipo jogável de Lulu para 2 a 4 pessoas no mesmo aparelho e uma rodada curta que mostre *Engole o Lixo* e *Volta pro Remetente*.

**Arquitetura.** O navegador abre `index.html`. Um módulo de regras guarda o estado e resolve jogadas. A interface mostra o tabuleiro e alterna quem pode ver a própria mão ou tomar uma decisão.

**Tecnologia.** HTML5, CSS e JavaScript puro. Scripts clássicos carregados localmente permitem abrir o arquivo direto no navegador. Node.js serve apenas para rodar os testes com `node:test`.

**Especificação.** [Lulu · Especificação do piloto](../specs/2026-11-30-lulu-piloto-design.md).

## Restrições do piloto

- Partida local em **2 a 4 pessoas**, com mãos privadas, contagem de cartas pública e turnos em sentido horário. Cada pessoa começa com **7 cartas**. O início é sorteado na partida normal.
- Baralho de **48 cartas**. São **32 comuns**, com oito de cada símbolo, e **16 especiais**, distribuídas nas quantidades da especificação. A reserva fica fora da partida e o primeiro descarte começa vazio.
- Um turno permite descartar qualquer carta sem efeito, baixar um par comum do mesmo símbolo ou usar uma especial de ação. A mão pode zerar no próprio turno ou ao reagir. Confira a vitória depois de concluir o turno, incluindo ações, reações, descartes e efeitos com prazo.
- O descarte é público, cronológico e guarda quem fez cada descarte. *Engole o Lixo* pega até cinco cartas dos outros jogadores com base no alvo original. Só esse alvo pode usar uma reação por ataque.
- O primeiro escopo é **jogar no mesmo navegador, revezando o aparelho**. A tela de passagem oculta a mão durante a troca. Multiplayer remoto, conta, bots, arte final e expansões ficam para outra etapa.
- O roteiro de avaliação mantém **25 minutos** por partida embaralhada e a meta de concluir uma partida com **2, 3 e 4 pessoas**. O programa resolve o descarte automaticamente. Medições sobre manuseio de cartas físicas pertencem ao teste de mesa da especificação.

## Arquivos a criar

| Caminho | Responsabilidade |
|---|---|
| `piloto/index.html` | Configuração da partida, tabuleiro e tela de passagem. |
| `piloto/styles.css` | Layout simples, legível e adaptável a uma tela estreita. |
| `piloto/regras.js` | Catálogo, estado, validação, efeitos e eventos de partida. Exporta `LuluRules` ao navegador e o mesmo conjunto de funções via `module.exports` para os testes. |
| `piloto/app.js` | Entrada dos jogadores, renderização e rodada de exemplo. Usa as regras de `LuluRules`. |
| `piloto/test/regras.test.cjs` | Casos automatizados das regras e da integração entre turnos, ataques e reações. |
| `piloto/ficha-de-teste.md` | Checagem no navegador e registro do teste com jogadores. |

## Foco da revisão

| Caso de falha | Comportamento esperado | Tarefa |
|---|---|---|
| A carta muda de mão e volta ao descarte | O autor é quem acabou de descartá-la. | 2 |
| O descarte está vazio ou só contém cartas do alvo | O efeito de *Engole o Lixo* fica indisponível. A carta pode ser descartada sem efeito. | 2 |
| Há um pacote de duas ou três cartas, ou alguém tenta reagir duas vezes | *Só Duas* exige pelo menos três elegíveis. Só o alvo original tem uma janela de reação. | 2 |
| *Volta pro Remetente* zera a mão enquanto um bloqueio está vencendo | O agressor recebe o pacote original. Ataque, reação e bloqueio entram no descarte antes de declarar a vitória. | 3 |
| O aparelho troca de mãos em uma reação ou escolha | A mão anterior some antes da troca. A nova mão só aparece após confirmação. *Mostra a Mão* revela apenas a mão especificada pelo efeito. | 4 |

## Tarefa 1 · Criar o catálogo e o turno básico

**Arquivos.** `piloto/regras.js` e `piloto/test/regras.test.cjs`.

**Interface.** `createDeck()` devolve 48 cartas com `id`, `kind`, `name` e `symbol` quando comum. Os IDs das três cópias de *Engole o Lixo* são `E1`, `E2` e `E3`. `createGame({ playerCount, deck, firstPlayer })` recebe o baralho na ordem de distribuição e o índice inicial de `0` a `playerCount - 1`. Distribui uma carta por pessoa a cada volta, a partir do assento de índice `0`. `applyMove(state, move, random = Math.random)` devolve `{ state, events }`. Uma jogada inválida lança erro e preserva o estado recebido. Nenhuma jogada válida altera o objeto de entrada.

O estado tem `hands` por assento, `discard` da mais antiga à mais recente com entradas `{ cardId, playerId }`, `reserve`, `removed`, `turn`, `turnNumber` iniciado em 1, `pending`, `blocks` e `winner`. `pending` e `winner` começam nulos. O catálogo define, para cada especial, nome, tipo, momento de uso, requisito de alvo, efeito e destino, conforme a especificação.

- [ ] Escrever testes para as quantidades do baralho, unicidade dos IDs e distribuição com 2, 3 e 4 pessoas. Esperar reservas de 34, 27 e 20 cartas, respectivamente, e sete cartas em cada mão.
- [ ] Rodar `node --test piloto/test/regras.test.cjs` e confirmar que os testes novos falham antes de implementar as regras.
- [ ] Implementar `createDeck` e `createGame` com as quantidades e o catálogo da especificação.
- [ ] Adicionar testes da jogada `{ type: 'discard', playerId, cardId }` e do par `{ type: 'pair', playerId, cardIds }`. Cobrir descarte normal de uma defesa, ordem escolhida do par, rejeição para dois símbolos diferentes, ausência de compra ao fim do turno e vitória ao fazer o último descarte.
- [ ] Implementar descarte e par, com uma única etapa de fim de turno para os efeitos que vencem, a vitória e o avanço de assento. Rejeitar jogadas depois da vitória.
- [ ] Rodar `node --test piloto/test/regras.test.cjs` e confirmar zero falhas.

## Tarefa 2 · Implementar Engole o Lixo e as duas reações

**Arquivos.** `piloto/regras.js` e `piloto/test/regras.test.cjs`.

**Interface.** `{ type: 'play', playerId, cardId, targetId }` inicia o ataque. `pending` guarda `kind: 'engole'`, `attackerId`, `targetId`, `cardId` e `packetIds` do mais recente ao mais antigo. `{ type: 'react', playerId, cardId }` joga uma reação. `{ type: 'accept', playerId }` aceita o ataque. O evento de resolução `engole-resolvido` informa `turnNumber`, `cardId`, `attackerId`, `targetId`, `reactionCardId`, `recipientId` e `receivedIds`.

- [ ] Montar testes com seis descartes, numerados de P1 a P6 do mais recente ao mais antigo. No duelo, use autores `A, A, B, A, A, A`. Em quatro pessoas, use `A, C, B, A, D, C`. A ataca B. Em ambos os casos, esperar o pacote `P1, P2, P4, P5, P6`. Repetir com aceite, *Só Duas* e *Volta pro Remetente* como última carta do alvo.
- [ ] Testar dois casos sem elegíveis, com descarte vazio e com descarte composto só por cartas do alvo. Em ambos, rejeitar o efeito e permitir o descarte sem efeito. Com duas elegíveis, rejeitar *Só Duas*. Com três, a reação pega as duas mais recentes e preserva a posição da terceira. Testar também um descarte recuperado por B e depois descartado por B. Num ataque posterior contra B, essa carta deve ser pulada. Rejeitar reação de outro assento e nova reação depois de devolver o ataque.
- [ ] Rodar `node --test piloto/test/regras.test.cjs` e confirmar falhas nas regras novas.
- [ ] Identificar o pacote antes da resposta, sem mover as cartas. Suspender as jogadas normais até a resposta do alvo. Na resolução, remover só o que foi recolhido, inserir o ataque e depois a reação com os autores correspondentes, emitir o evento e fechar o turno.
- [ ] Adicionar o teste de ciclo da especificação. Após os descartes iniciais E2 por A e E3 por B, alternar `E1, E2, E3, E1, E2, E3`, aceitando todos. Comparar mãos, descarte e vez com o estado anterior ao primeiro ataque. O contador de turnos deve avançar seis.
- [ ] Rodar `node --test piloto/test/regras.test.cjs` e confirmar zero falhas. Checar que *Volta pro Remetente* devolve o pacote todo, inclusive descartes do agressor, e permite vitória fora do turno.

## Tarefa 3 · Implementar as cinco ações restantes

**Arquivos.** `piloto/regras.js` e `piloto/test/regras.test.cjs`.

**Interface.** Para `{ type: 'play', playerId, cardId, targetId, selectedIds }`, `selectedIds` indica uma ou duas cartas do descarte em *Queima de Arquivo*, duas outras da mão em *Escolhe Aí* e uma outra da mão em *Troca Suja*. *Uma de Cada Vez* e *Mostra a Mão* exigem apenas `targetId`. `{ type: 'choose', playerId, cardId }` conclui *Escolhe Aí* ou o descarte opcional de *Mostra a Mão*. Em *Mostra a Mão*, `cardId: null` declina o descarte. O estado pendente indica `kind`, `cardId`, `attackerId` e `targetId`, mais `offeredIds` ou `revealedIds` quando aplicável.

- [ ] Escrever um teste por ação com os seguintes resultados esperados.

  | Ação | Caso que precisa passar |
  |---|---|
  | *Queima de Arquivo* | Retira as cartas escolhidas dentre as cinco mais recentes, preserva a ordem do resto e rejeita uma carta que esteja na sexta posição. |
  | *Escolhe Aí* | Só o alvo escolhe entre as duas oferecidas. A escolhida vai para o alvo, a outra fica com o agressor e a especial vai para o descarte. Rejeita oferta incompleta. |
  | *Uma de Cada Vez* | Rejeita aplicar a um alvo já bloqueado, impede o par no próximo turno do alvo e permite descarte ou ação. No fim desse turno, a carta entra no descarte com o autor original. |
  | *Troca Suja* | Com `random` fixo, sorteia uma carta da mão original do alvo. A carta oferecida fica fora do sorteio. As contagens finais são a do alvo intacta e a do agressor reduzida em um. |
  | *Mostra a Mão* | Revela a mão do alvo. Com símbolo compatível, a especial entra primeiro e a comum depois. Sem combinação ou ao declinar, só a especial entra no descarte. |

- [ ] Escrever o teste de encerramento combinado. A está sob *Uma de Cada Vez*, ataca B e recebe de volta o pacote quando B usa sua última carta. Esperar os três descartes na ordem *Engole o Lixo*, *Volta pro Remetente*, *Uma de Cada Vez*, seguidos da vitória de B.
- [ ] Rodar `node --test piloto/test/regras.test.cjs` e confirmar falhas nas regras novas.
- [ ] Implementar as ações, suas escolhas pendentes e o encerramento descrito. O sorteio em *Troca Suja* usa `Math.floor(random() * tamanhoDaMaoOriginalDoAlvo)` depois de validar a oferta.
- [ ] Rodar `node --test piloto/test/regras.test.cjs` e confirmar zero falhas.

## Tarefa 4 · Tornar o piloto jogável no navegador

**Arquivos.** `piloto/index.html`, `piloto/styles.css` e `piloto/app.js`.

**Interface.** O mesmo HTML oferece **Nova partida** e **Rodada de exemplo**. *Nova partida* embaralha o catálogo e sorteia o primeiro assento. A interface usa apenas `createDeck`, `createGame` e `applyMove` para criar ou alterar uma partida.

- [ ] Montar a tela com contagem pública das mãos, vez atual, marcador de bloqueio, descarte com o autor de cada entrada e área da mão ativa. Destacar as cartas do pacote antes da reação. Mostrar um resumo do resultado e a pessoa vencedora.
- [ ] Ligar os controles de descarte, par, ação, alvo, escolhas e reações às jogadas das tarefas 1 a 3. As mensagens de jogada inválida preservam a seleção necessária para tentar de novo.
- [ ] Implementar a passagem de aparelho. Oculte a mão anterior antes de pedir confirmação ao próximo jogador. Faça isso na mudança de turno, na reação de *Engole o Lixo* e na escolha de *Escolhe Aí*. Em *Mostra a Mão*, mostre apenas a revelação pública prevista pela carta e a mão de quem toma a decisão após confirmação.
- [ ] Criar a rodada de exemplo com duas pessoas e baralho conhecido. Distribua seis círculos e E1 a A, seis triângulos e *Volta pro Remetente* a B. Prepare seis descartes simples por assento usando `applyMove`, até cada pessoa ficar só com sua especial. Abra no turno de A. O pacote de ataque contém os cinco círculos mais recentes, pulando os triângulos que B descartou. Com ataque aceito, A vence. Com a devolução, B vence. Reiniciar a rodada repõe o mesmo estado.
- [ ] Abrir `piloto/index.html` diretamente em um navegador e testar a rodada de exemplo pelos dois caminhos. Testar uma partida normal em cada contagem, a visão estreita e as trocas de mão. Ao revezar, a mão anterior deve sumir antes do botão de confirmação. Conferir que o arquivo abre sem servidor e sem erros de JavaScript.

## Tarefa 5 · Preparar a sessão e avaliar a primeira versão

**Arquivo.** `piloto/ficha-de-teste.md`.

- [ ] Criar a ficha com versão, número de pessoas, duração, vencedor ou limite atingido, cópias E1 a E3 distribuídas e dúvidas de regra. Na tabela por ataque, guardar turno, cópia, agressor, alvo original, reação jogada, destinatário, cartas recebidas e recuperação da cópia. Marcar ataques consecutivos contra o mesmo alvo, mesmo quando há turnos sem ataque entre eles.
- [ ] Registrar na ficha os testes rápidos do navegador, os quatro casos montados da especificação e a pergunta final de mesa. Cada pessoa aponta uma jogada que mudaria e por quê. Para uma especial pouco usada, anotar se alguém a teve e em que oportunidade preferiu outra jogada.
- [ ] Rodar `node --test piloto/test/regras.test.cjs` e conferir a lista do navegador antes de chamar o protótipo de jogável.
- [ ] Conduzir uma partida embaralhada com 2, 3 e 4 pessoas, com **25 minutos** por tentativa. Conferir as cópias distribuídas ao fim. Se uma configuração atingir o limite, guardar o registro e repetir a configuração para a primeira revisão. Nas partidas em que ninguém usar *Engole o Lixo*, aproveitar o registro de ritmo e usar os casos montados para conferir o ataque.
- [ ] Classificar os achados como dúvida de regra, problema da interface ou comportamento observado. Registrar se alguém interrompeu a repetição de *Engole o Lixo* e se a mesa variou os alvos. Preservar a versão do baralho para comparar uma mudança futura de carta ou frequência.

**Conclusão do protótipo.** Testes de regras verdes, arquivo aberto direto no navegador e rodada de exemplo jogável pelos dois caminhos. **Conclusão da primeira rodada de avaliação.** Casos montados resolvidos e uma partida com vencedor dentro do limite em cada configuração, com exemplos de decisões recolhidos. A avaliação depende de sessões com jogadores.
