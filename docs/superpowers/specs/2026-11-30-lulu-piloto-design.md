# Lulu · Especificação do piloto

**Versão 0.1 · 30 de novembro de 2026**

Lulu é um jogo competitivo de cartas para **2 a 4 pessoas**. Ganha quem zerar a mão. A mesa acompanha quantas cartas cada pessoa tem e o que deixou no descarte. A ideia central é que uma sabotagem pode devolver a um adversário as cinco cartas mais recentes que os colegas descartaram. Isso pode arruinar uma vitória iminente ou entregar ao alvo a carta que ele precisava para se vingar.

## Escopo e abordagem

O piloto cobre uma partida com baralho compartilhado, cartas comuns combináveis e oito tipos de cartas especiais. O teste será feito em mesa, com cartas à vista no descarte e marcadores de quem as descartou. O formato de uma eventual versão digital, a apresentação visual e as regras das expansões ficam para etapas posteriores.

| Abordagem considerada | O que oferece | O que exige da mesa |
|---|---|---|
| **Corrida para zerar a mão** | Progresso fácil de acompanhar. Um ataque de cinco cartas muda imediatamente quem está perto de ganhar. | Dar valor tanto a avançar com pares quanto a gastar o turno sabotando. |
| Armadilhas ocultas | Blefe e vingança preparada com antecedência. | Acompanhar cartas pendentes e lembrar quando cada uma dispara. |
| Dívidas entre jogadores | Cobrança no momento mais inconveniente e espaço para negociação. | Rastrear quem pode cobrar de quem e quando. |

A corrida foi escolhida para o piloto. A partida deve produzir decisões sobre **quando atacar**, **quem atacar** e **quais cartas vale a pena segurar**. Armadilhas e dívidas continuam candidatas a expansões.

## Componentes e preparação

As quantidades são parâmetros iniciais de teste. Use **48 cartas**, sendo 32 comuns e 16 especiais. As comuns têm quatro símbolos, com oito cópias de cada. Círculo, quadrado, triângulo e estrela bastam para identificar os pares. Use marcadores de até quatro cores para indicar quem descartou cada carta.

1. Cada pessoa escolhe uma cor. Embaralhe as 48 cartas e distribua **7 por pessoa**.
2. Deixe as cartas restantes reservadas fora da partida. O descarte compartilhado começa vazio.
3. Sorteie quem começa e siga em sentido horário. As cartas na mão ficam ocultas e a quantidade na mão de cada pessoa é pública.

O descarte fica em ordem cronológica e visível. Cada entrada recebe a cor de quem a descartou. Quando uma carta recuperada é descartada novamente, ela ganha uma nova posição e a cor de quem fez esse novo descarte. Retirar cartas do meio preserva a ordem relativa das restantes.

## Turno e vitória

Escolha **uma** das três jogadas:

1. **Descartar uma carta.** Coloque qualquer carta da mão no descarte sem aplicar seu efeito. Também vale para especiais e reações.
2. **Baixar um par.** Coloque no descarte duas cartas comuns com o mesmo símbolo. Quem joga escolhe a ordem dos descartes.
3. **Usar uma especial de ação.** Retire a carta da mão, resolva seu efeito e coloque-a no descarte. As exceções de ordem e duração estão abaixo.

Toda ação que escolhe um adversário pode mirar qualquer outra pessoa que cumpra os requisitos do efeito. Se o efeito estiver indisponível, a carta ainda pode ser descartada sem efeito. O turno normal termina sem compra de carta. As reações são jogadas nas janelas indicadas e, se usadas, não consomem o próximo turno de quem reagiu.

Depois de resolver a jogada, a eventual reação, os descartes e os efeitos que vencem no fim do turno, confira as mãos. **Qualquer pessoa que terminar a resolução com zero cartas ganha**, inclusive quem reagiu fora do próprio turno. Se ninguém zerou a mão, o turno passa à próxima pessoa.

## As oito cartas especiais

| Carta | Cópias | Regra |
|---|---:|---|
| **Engole o Lixo** | 3 | Escolha um adversário. Comece pelo descarte mais recente e pule o que foi descartado pelo próprio alvo. Identifique as primeiras cinco cartas elegíveis, ou todas as disponíveis se houver menos. O alvo recolhe esse pacote, salvo pela reação que escolher. Para usar o efeito, precisa haver pelo menos um descarte feito por alguém além do alvo. |
| **Só Duas** | 2 | Reação. Quando uma sabotagem fizer você recolher três cartas ou mais, jogue *Só Duas* e recolha apenas as duas elegíveis mais recentes. O restante fica onde estava no descarte. |
| **Queima de Arquivo** | 1 | Retire da partida uma ou duas cartas à sua escolha entre as cinco mais recentes do descarte geral. Se houver menos de cinco, escolha entre as disponíveis. Exige pelo menos uma carta no descarte. |
| **Escolhe Aí** | 2 | Mostre duas outras cartas da sua mão a um adversário. Ele escolhe uma para colocar na mão dele e você guarda a outra. Exige que você tenha pelo menos duas outras cartas. |
| **Uma de Cada Vez** | 2 | Coloque esta carta à vista diante de um adversário. Ele fica impedido de baixar um par no próximo turno. No fim daquele turno, a carta vai para o descarte com a cor de quem a jogou. Escolha um alvo que ainda não tenha esse efeito ativo. |
| **Troca Suja** | 3 | Escolha um adversário com pelo menos uma carta e separe outra carta da sua mão virada para baixo. Sorteie uma carta da mão original do adversário, sem olhar. Vocês recebem as cartas ao mesmo tempo. |
| **Mostra a Mão** | 2 | Escolha um adversário para revelar a mão à mesa. Você pode descartar uma carta comum da sua mão cujo símbolo apareça entre as comuns reveladas. A sua especial entra no descarte primeiro, seguida da comum, se houver. O adversário recolhe a mão revelada. |
| **Volta pro Remetente** | 1 | Reação. Quando você é alvo de *Engole o Lixo*, o agressor recolhe exatamente o pacote que estava separado para você. A elegibilidade continua sendo calculada em relação ao alvo original. |

### Como resolver Engole o Lixo

1. Quem ataca anuncia o alvo e deixa *Engole o Lixo* fora do descarte enquanto resolve a jogada.
2. Identifique o pacote na fila sem mover as cartas. A carta de ataque e a eventual carta de reação ficam fora do pacote, pois entrarão no descarte depois.
3. O alvo pode aceitar o ataque ou jogar **uma** reação elegível da mão. Só o alvo pode reagir. *Volta pro Remetente* encerra a janela de reação, inclusive quando devolve o pacote ao agressor.
4. Transfira as cartas conforme o efeito. Coloque *Engole o Lixo* no descarte com a cor do agressor e, logo depois, a reação com a cor do defensor. Aplique os efeitos que vencem no fim do turno de quem atacou e então confira a vitória.

**Exemplo.** Ana ataca Bia. Do descarte mais recente ao mais antigo, as cores são Ana, Caio, Bia, Ana, Dora e Caio. O pacote é composto pela primeira, segunda, quarta, quinta e sexta cartas. Se Bia jogar *Só Duas*, ela leva só a primeira e a segunda. Se jogar *Volta pro Remetente*, Ana leva as cinco, inclusive as que a própria Ana descartou. Se *Volta pro Remetente* era a última carta da Bia, ela ganha ao fim da resolução, ainda no turno de Ana.

## Como o piloto pode gerar um meta

- **Pressa versus defesa.** Você pode descartar uma reação para ficar mais perto de vencer ou segurá-la sabendo que o líder costuma virar alvo.
- **Valor do descarte.** Recolher cinco é um castigo imediato. Recuperar uma reação ou montar dois pares pode compensar parte do atraso. Jogadores atentos podem escolher o alvo e a hora do ataque pelo conteúdo do pacote.
- **Disputa por quem ataca primeiro.** Com três ou quatro pessoas, revelar a mão de quem está perto de ganhar pode fazer outra pessoa gastar a própria sabotagem. Segurar o ataque também pode custar a partida.

Para uma expansão, cada carta deve definir tipo, momento de uso, alvo, efeito e destino após resolver. A composição do baralho pode variar por versão. Um ajuste de frequência já muda a chance de encontrar defesa. Uma mecânica de armadilha ou dívida pode mudar a hora em que vale a pena atacar e deve ser testada com suas próprias regras de duração e reação.

## Validação do piloto

### Casos montados

1. **Pacote e ordem.** Com 2 e com 4 pessoas, prepare um *Engole o Lixo* com cinco cartas elegíveis e pelo menos um descarte recente do próprio alvo a ser pulado. Teste aceitar o ataque, jogar *Só Duas* e jogar *Volta pro Remetente* como última carta do defensor. Confira quem recebe quais cartas e a ordem em que ataque e reação entram no descarte.
2. **Limites da reação.** Prepare dois pacotes menores. Com duas cartas elegíveis, *Só Duas* fica na mão e o alvo recolhe as duas. Com três, o alvo pode jogar *Só Duas*, recolhe as duas elegíveis mais recentes e deixa a terceira na sua posição no descarte.
3. **Vitória com efeito pendente.** No turno de Ana, que está sob *Uma de Cada Vez*, Bia usa *Volta pro Remetente* como última carta. Depois de transferir o pacote, descarte o ataque, a reação e a carta *Uma de Cada Vez*, nessa ordem. Bia vence em seguida.
4. **Ciclo no duelo.** Comece com o descarte vazio e marque as três cópias de *Engole o Lixo* como E1, E2 e E3 na face. Ana descarta E2 e guarda E1. Bia descarta E3. A partir daí, elas se atacam alternadamente com E1, E2, E3, E1, E2 e E3. Ao fim dos seis ataques, as mãos e o descarte voltam à configuração anterior ao primeiro ataque. Esse caso demonstra que o ciclo é possível. Nas partidas livres, observe se ele aparece e se alguém escolhe interrompê-lo.

### Partidas embaralhadas e registro

Faça pelo menos uma partida com **2, 3 e 4 pessoas**. Numere os turnos e use os identificadores E1, E2 e E3 também nas partidas embaralhadas. Ao fim de cada partida, confirme quais cópias foram distribuídas. Por ataque, registre o turno, a cópia usada, o agressor, o alvo original, a reação jogada se houver e quem recebeu quais cartas. Cronometre do anúncio do alvo até a identificação do pacote. Marque quando uma cópia volta à mão e quando dois ataques consecutivos atingem o mesmo alvo original, mesmo com turnos sem ataque entre eles.

Na conversa de fim de partida, peça a cada jogador que aponte uma jogada que mudaria e diga por quê. Procure decisões sobre alvo, momento ou cartas guardadas. Ao avaliar uma especial pouco usada, registre quem a teve, em que turno poderia usá-la e por que escolheu outra jogada. Use esse critério para avaliar *Queima de Arquivo*, cuja única cópia pode ficar na reserva.

### Critério da primeira revisão

Resolva os casos montados de forma consistente e obtenha uma partida embaralhada concluída em até **25 minutos** em cada configuração. Na conversa final, procure exemplos de decisões que os jogadores mudariam e o motivo. Se uma partida atingir o limite, registre a configuração e o que a estava prolongando. A configuração fica pendente até uma rodada adicional terminar dentro do limite. Preserve o registro de tentativas anteriores. Quando ninguém usa *Engole o Lixo*, a partida ainda conta para observar ritmo. Avalie a resolução do ataque nos casos montados e nas partidas em que o efeito foi usado.

**Parâmetros propostos para o teste.** As sete cartas iniciais, as quantidades do baralho, a ordem dos turnos, o formato de mesa e o limite de sessão são escolhas deste documento. A revisão anterior foi conceitual. Duração e equilíbrio ainda serão medidos.
