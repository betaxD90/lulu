(function (root) {
  function deriveView(state, locked) {
    const pending = state.pending;
    const activePlayer = pending ? (pending.kind === 'show' ? pending.attackerId : pending.targetId) : state.turn;
    const showWinner = state.winner !== null;
    return {
      activePlayer,
      showHandoff: locked && !showWinner,
      showPrivate: !locked && !showWinner,
      showWinner,
      publicReveal: !showWinner && pending?.kind === 'show' ? [...pending.revealedIds] : []
    };
  }

  if (typeof module !== 'undefined') module.exports = { deriveView };
  if (typeof document === 'undefined' || !root.LuluRules) return;

  const Rules = root.LuluRules;
  const byId = id => document.getElementById(id);
  const node = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };
  const clear = element => element.replaceChildren();
  let names = [];
  let state = null;
  let locked = true;
  let selected = [];
  let selectedDiscard = [];
  let demo = false;
  let lastEvents = [];

  const name = playerId => names[playerId] || `Jogador ${playerId + 1}`;
  const cardName = id => {
    const card = state.cards[id];
    return card?.name === 'Engole o Lixo' ? `${card.name} (${id})` : card?.name || id;
  };
  const message = value => { byId('message').textContent = value; };

  function setup() {
    const count = Number(byId('count').value);
    const fields = byId('names');
    clear(fields);
    for (let index = 0; index < count; index++) {
      const input = node('input');
      input.id = `p${index}`;
      input.placeholder = `Jogador ${index + 1}`;
      input.setAttribute('aria-label', `Nome do jogador ${index + 1}`);
      fields.append(input);
    }
  }

  function shuffle(deck) {
    for (let index = deck.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [deck[index], deck[other]] = [deck[other], deck[index]];
    }
    return deck;
  }

  function fresh() {
    names = Array.from({ length: Number(byId('count').value) }, (_, index) =>
      byId(`p${index}`)?.value.trim() || `Jogador ${index + 1}`
    );
    const deck = shuffle(Rules.createDeck());
    state = Rules.createGame({ playerCount: names.length, deck, firstPlayer: Math.floor(Math.random() * names.length) });
    demo = false;
    selected = [];
    selectedDiscard = [];
    lastEvents = [];
    locked = true;
    byId('setup').hidden = true;
    byId('game').hidden = false;
    message('');
    render();
  }

  function startDemo() {
    names = ['Ana', 'Bia'];
    const deck = Rules.createDeck();
    const ana = ['N0-0', 'N0-1', 'N0-2', 'N0-3', 'N0-4', 'N0-5', 'E1'];
    const bia = ['N2-0', 'N2-1', 'N2-2', 'N2-3', 'N2-4', 'N2-5', 'V1'];
    const order = [];
    for (let index = 0; index < 7; index++) order.push(ana[index], bia[index]);
    const used = new Set(order);
    order.push(...deck.filter(card => !used.has(card.id)).map(card => card.id));
    const orderedDeck = order.map(id => deck.find(card => card.id === id));
    state = Rules.createGame({ playerCount: 2, deck: orderedDeck, firstPlayer: 0 });
    for (let index = 0; index < 6; index++) {
      for (let playerId = 0; playerId < 2; playerId++) {
        const cardId = (playerId === 0 ? ana : bia)[index];
        state = Rules.applyMove(state, { type: 'discard', playerId, cardId }).state;
      }
    }
    demo = true;
    selected = [];
    selectedDiscard = [];
    lastEvents = [];
    locked = true;
    byId('setup').hidden = true;
    byId('game').hidden = false;
    message('');
    render();
  }

  function render() {
    if (!state) return;
    renderPublic();
    renderPrivate();
  }

  function renderPublic() {
    const view = deriveView(state, locked);
    const status = byId('status');
    clear(status);
    const label = view.showWinner ? `${name(state.winner)} venceu!` : state.pending ? `${name(view.activePlayer)} decide` : `Vez de ${name(state.turn)}`;
    const turn = node('strong', '', `Turno ${state.turnNumber}`);
    status.append(turn, document.createTextNode(` · ${label}${demo ? ' · Rodada de exemplo' : ''}`));

    const players = byId('players');
    clear(players);
    state.hands.forEach((hand, playerId) => {
      const player = node('div', `player ${playerId === view.activePlayer ? 'active' : ''}`);
      player.append(node('strong', '', name(playerId)), document.createElement('br'));
      player.append(document.createTextNode(`${hand.length} cartas`));
      if (state.blocks[playerId]) {
        player.append(document.createElement('br'), document.createTextNode('⛔ Sem pares neste turno'));
      }
      players.append(player);
    });

    const discard = byId('discard');
    clear(discard);
    const packet = new Set(state.pending?.kind === 'engole' ? state.pending.packetIds : []);
    if (!state.discard.length) discard.append(node('span', '', 'Descarte vazio'));
    state.discard.forEach(entry => {
      const card = node('span', `card${packet.has(entry.cardId) ? ' highlight' : ''}`, cardName(entry.cardId));
      card.append(node('small', '', name(entry.playerId)));
      discard.append(card);
    });

    const blocks = byId('blocks');
    clear(blocks);
    const activeBlocks = state.blocks.map((block, playerId) => block ? `${name(playerId)}: bloqueado por ${name(block.owner)}` : '').filter(Boolean);
    blocks.textContent = activeBlocks.join(' · ') || 'Nenhum';

    const reveal = byId('publicReveal');
    clear(reveal);
    reveal.hidden = view.publicReveal.length === 0;
    if (view.publicReveal.length) {
      reveal.append(node('h2', '', `Mão revelada de ${name(state.pending.targetId)}`));
      const cards = node('div', 'hand');
      view.publicReveal.forEach(id => cards.append(node('span', `card${state.cards[id].kind === 'common' ? '' : ' special'}`, cardName(id))));
      reveal.append(cards);
    }

    const result = byId('result');
    if (result) {
      clear(result);
      lastEvents.forEach(event => {
        if (event.type !== 'engole-resolvido') return;
        const reaction = event.reactionCardId ? ` · reação: ${cardName(event.reactionCardId)}` : ' · ataque aceito';
        result.append(node('p', '', `Turno ${event.turnNumber}: ${name(event.attackerId)} atacou ${name(event.targetId)}${reaction}. ${name(event.recipientId)} recebeu ${event.receivedIds.map(cardName).join(', ')}.`));
      });
      if (view.showWinner) result.append(node('strong', '', `${name(state.winner)} venceu.`));
      result.hidden = result.childNodes.length === 0;
    }
  }

  function renderPrivate() {
    const view = deriveView(state, locked);
    const handoff = byId('handoff');
    const table = byId('table');
    handoff.hidden = !view.showHandoff;
    byId('handoffText').textContent = `Passe para ${name(view.activePlayer)} sem mostrar a mão anterior.`;
    clear(table);
    if (!view.showPrivate) return;

    const playerId = view.activePlayer;
    table.append(node('h2', '', `Mão de ${name(playerId)}`));
    const hand = node('div', 'hand');
    state.hands[playerId].forEach(id => {
      const selectedClass = selected.includes(id) ? ' selected' : '';
      const specialClass = state.cards[id].kind !== 'common' ? ' special' : '';
      const button = node('button', `card${specialClass}${selectedClass}`, cardName(id));
      button.type = 'button';
      button.dataset.card = id;
      button.append(node('small', '', state.cards[id].symbol || state.cards[id].kind));
      button.onclick = () => {
        selected = selected.includes(id) ? selected.filter(value => value !== id) : [...selected, id];
        render();
      };
      hand.append(button);
    });
    table.append(hand);
    const controls = node('div', 'actions');
    controls.id = 'controls';
    table.append(controls);
    renderControls(playerId, controls);
  }

  function addButton(parent, label, action, disabled = false, className = '') {
    const button = node('button', className, label);
    button.type = 'button';
    button.disabled = disabled;
    button.onclick = action;
    parent.append(button);
    return button;
  }

  function renderControls(playerId, controls) {
    const hand = state.hands[playerId];
    if (state.pending?.kind === 'engole') {
      addButton(controls, 'Aceitar ataque', () => tryMove({ type: 'accept', playerId }));
      for (const reactionName of ['Só Duas', 'Volta pro Remetente']) {
        const reactionId = hand.find(id => state.cards[id].name === reactionName);
        if (reactionId && (reactionName !== 'Só Duas' || state.pending.packetIds.length >= 3)) {
          addButton(controls, reactionName, () => tryMove({ type: 'react', playerId, cardId: reactionId }));
        }
      }
      return;
    }
    if (state.pending?.kind === 'choose') {
      controls.append(node('p', '', 'Escolha uma carta oferecida.'));
      state.pending.offeredIds.forEach(id => addButton(controls, cardName(id), () => tryMove({ type: 'choose', playerId, cardId: id })));
      return;
    }
    if (state.pending?.kind === 'show') {
      controls.append(node('p', '', 'Escolha uma carta comum compatível ou descarte apenas a especial.'));
      const symbols = state.pending.revealedIds.map(id => state.cards[id]).filter(card => card.kind === 'common').map(card => card.symbol);
      hand.filter(id => state.cards[id].kind === 'common' && symbols.includes(state.cards[id].symbol)).forEach(id =>
        addButton(controls, `Descartar ${cardName(id)}`, () => tryMove({ type: 'choose', playerId, cardId: id }))
      );
      addButton(controls, 'Só descartar a especial', () => tryMove({ type: 'choose', playerId, cardId: null }));
      return;
    }

    const targetLabel = node('label', '', 'Alvo ');
    const target = node('select');
    target.id = 'target';
    const prompt = node('option', '', 'Escolha alvo (se necessário)');
    prompt.value = '';
    target.append(prompt);
    names.forEach((playerName, index) => {
      if (index === playerId) return;
      const option = node('option', '', playerName);
      option.value = String(index);
      target.append(option);
    });
    targetLabel.append(target);
    controls.append(targetLabel);
    controls.append(node('p', '', 'Para Queima de Arquivo, selecione 1 ou 2 cartas no descarte.'));
    const cardId = selected.at(-1);
    const selectedCard = state.cards[cardId];
    addButton(controls, 'Descartar selecionada', () => tryMove({ type: 'discard', playerId, cardId }), !cardId);
    addButton(controls, 'Baixar par selecionado', () => tryMove({ type: 'pair', playerId, cardIds: selected.slice(-2) }), selected.length !== 2);
    addButton(controls, 'Usar especial selecionada', () => playSelected(playerId, target.value), !selectedCard || selectedCard.kind === 'common');
  }

  function playSelected(playerId, targetValue) {
    const cardId = selected.at(-1);
    const played = state.cards[cardId];
    const targetId = targetValue === '' ? undefined : Number(targetValue);
    if (['Engole o Lixo', 'Escolhe Aí', 'Uma de Cada Vez', 'Troca Suja', 'Mostra a Mão'].includes(played.name) && targetId === undefined) {
      message('Escolha um alvo.');
      return;
    }
    const selectedIds = played.name === 'Troca Suja' ? selected.filter(id => id !== cardId) : played.name === 'Queima de Arquivo' ? selectedDiscard : selected.filter(id => id !== cardId);
    tryMove({ type: 'play', playerId, cardId, targetId, selectedIds });
  }

  function tryMove(move) {
    try { commit(move); } catch (error) { message(error.message); }
  }

  function commit(move) {
    const result = Rules.applyMove(state, move);
    state = result.state;
    lastEvents = result.events;
    selected = [];
    selectedDiscard = [];
    message(state.winner !== null ? `${name(state.winner)} venceu!` : '');
    locked = state.winner === null && (Boolean(state.pending) || move.playerId !== state.turn);
    render();
  }

  byId('count').addEventListener('change', setup);
  byId('start').addEventListener('click', fresh);
  byId('new').addEventListener('click', () => { byId('setup').hidden = false; byId('game').hidden = true; });
  byId('demo').addEventListener('click', startDemo);
  byId('reveal').addEventListener('click', () => { locked = false; render(); });
  setup();
})(globalThis);
