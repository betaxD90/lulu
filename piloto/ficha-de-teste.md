# Ficha de teste · Lulu piloto 0.1

## Configuração da sessão

| Campo | Registro |
|---|---|
| Data / versão do baralho | |
| Pessoas (2, 3 ou 4) | |
| Duração / limite de 25 min | |
| Vencedor ou limite atingido | |
| Cópias E1, E2 e E3 distribuídas | |
| Dúvidas de regra | |

## Registro de ataques

| Turno | Cópia | Agressor | Alvo original | Reação | Destinatário | Cartas recebidas | Cópia recuperada? | Mesmo alvo do ataque anterior? |
|---|---|---|---|---|---|---|---|---|
| | | | | | | | | |

## Verificação do protótipo

**Checagem automatizada em 30/11/2026:** 22 testes de regras passaram com Node.js. Os dois desfechos da rodada de exemplo foram simulados pela engine. A inspeção visual direta do arquivo local no navegador ainda precisa ser feita manualmente.


- [ ] Abrir `index.html` diretamente no navegador.
- [ ] Nova partida com 2, 3 e 4 pessoas; confirmar 7 cartas e turno em sentido horário.
- [ ] Descartar carta, baixar par, descartar especial sem efeito e confirmar vitória.
- [ ] Testar Engole o Lixo aceito, Só Duas e Volta pro Remetente.
- [ ] Testar Queima de Arquivo, Escolhe Aí, Uma de Cada Vez, Troca Suja e Mostra a Mão.
- [ ] Confirmar passagem do aparelho oculta a mão anterior antes da confirmação.
- [ ] Testar rodada de exemplo nos caminhos aceitar ataque e devolver ataque.
- [ ] Verificar visão estreita e mensagens de jogada inválida.

## Casos montados da especificação

- [x] Pacote e ordem: cenários automatizados do duelo e de quatro pessoas conferem alvos ignorados e ordem.
- [ ] Limites da reação: duas elegíveis e três elegíveis para Só Duas.
- [ ] Vitória com efeito pendente: reação final durante Uma de Cada Vez.
- [x] Ciclo no duelo: E1, E2 e E3 alternados por seis ataques, com retorno ao estado inicial.

## Conversa ao fim da partida

Peça a cada pessoa que aponte uma jogada que mudaria e explique por quê.

| Pessoa | Jogada que mudaria | Motivo |
|---|---|---|
| | | |

Especial pouco usada: quem a teve, turno em que poderia usar e por que escolheu outra jogada.

## Achados

Classifique cada observação como dúvida de regra, problema da interface ou comportamento de jogo. Registre se alguém interrompeu a repetição de Engole o Lixo e se os alvos variaram.
