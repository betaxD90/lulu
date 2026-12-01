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

  function createSelection() {
    return { actionId: null, actionRequirements: null, offerIds: [], commonIds: [], discardIds: [], discardCardId: null, targetId: null };
  }

  function selectTarget(selection, targetId) {
    return { ...selection, targetId };
  }

  function selectHandCard(selection, id, card) {
    const next = { ...selection, offerIds: [...selection.offerIds], commonIds: [...selection.commonIds], discardIds: [...selection.discardIds] };
    if (next.actionId) {
      if (id === next.actionId) return { ...createSelection(), targetId: next.targetId };
      const offerCount = next.actionRequirements?.offerCount;
      if (offerCount !== undefined) {
        next.offerIds = next.offerIds.includes(id) ? next.offerIds.filter(value => value !== id) : next.offerIds.length < offerCount ? [...next.offerIds, id] : next.offerIds;
        return next;
      }
      if (card.kind === 'action' || card.kind === 'attack') {
        return { ...createSelection(), actionId: id, actionRequirements: card.requirements || {}, targetId: next.targetId };
      }
      return { ...createSelection(), discardCardId: id, commonIds: card.kind === 'common' ? [id] : [], targetId: next.targetId };
    }
    if (card.kind === 'common') {
      next.commonIds = next.commonIds.includes(id) ? next.commonIds.filter(value => value !== id) : next.commonIds.length < 2 ? [...next.commonIds, id] : next.commonIds;
      next.discardCardId = next.commonIds.includes(id) ? id : next.commonIds.at(-1) || null;
    } else if (card.kind === 'action' || card.kind === 'attack') {
      next.actionId = id;
      next.actionRequirements = card.requirements || {};
      next.commonIds = [];
      next.discardCardId = null;
    } else {
      next.discardCardId = id;
    }
    return next;
  }

  function selectDiscardCard(selection, id, max = 2) {
    const discardIds = selection.discardIds.includes(id)
      ? selection.discardIds.filter(value => value !== id)
      : selection.discardIds.length < max ? [...selection.discardIds, id] : selection.discardIds;
    return { ...selection, discardIds };
  }

  function isCardSelected(selection, id) {
    return selection.actionId === id || selection.offerIds.includes(id) || selection.commonIds.includes(id) || selection.discardCardId === id;
  }

  if (typeof module !== 'undefined') module.exports = { deriveView, createSelection, selectHandCard, selectTarget, selectDiscardCard, isCardSelected };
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
  let selection = createSelection();
  let demo = false;
  let gameEvents = [];
  let initialEngoleDistribution = [];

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
    recordInitialDeal();
    demo = false;
    selection = createSelection();
    gameEvents = [];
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
    recordInitialDeal();
    for (let index = 0; index < 6; index++) {
      for (let playerId = 0; playerId < 2; playerId++) {
        const cardId = (playerId === 0 ? ana : bia)[index];
        state = Rules.applyMove(state, { type: 'discard', playerId, cardId }).state;
      }
    }
    demo = true;
    selection = createSelection();
    gameEvents = [];
    locked = true;
    byId('setup').hidden = true;
    byId('game').hidden = false;
    message('');
    render();
  }

  function recordInitialDeal() {
    initialEngoleDistribution = state.hands.map((hand, playerId) => ({
      playerId,
      cardIds: hand.filter(id => state.cards[id].name === 'Engole o Lixo')
    }));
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
    const discardAction = selection.actionId ? state.cards[selection.actionId]?.requirements : null;
    const discardLimit = discardAction?.discardMax || 0;
    const eligibleDiscard = new Set(discardLimit ? state.discard.slice(-5).map(entry => entry.cardId) : []);
    if (!state.discard.length) discard.append(node('span', '', 'Descarte vazio'));
    state.discard.forEach(entry => {
      const canSelect = eligibleDiscard.has(entry.cardId) && !locked && state.winner === null;
      const card = node(canSelect ? 'button' : 'span', `card${packet.has(entry.cardId) ? ' highlight' : ''}${selection.discardIds.includes(entry.cardId) ? ' selected' : ''}`, cardName(entry.cardId));
      if (canSelect) {
        card.type = 'button';
        card.dataset.discard = entry.cardId;
        card.onclick = () => { selection = selectDiscardCard(selection, entry.cardId, discardLimit); render(); focusCard('data-discard', entry.cardId); };
      }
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
      gameEvents.forEach(event => {
        if (event.type !== 'engole-resolvido') return;
        const reaction = event.reactionCardId ? ` · reação: ${cardName(event.reactionCardId)}` : ' · ataque aceito';
        result.append(node('p', '', `Turno ${event.turnNumber}: ${name(event.attackerId)} atacou ${name(event.targetId)}${reaction}. ${name(event.recipientId)} recebeu ${event.receivedIds.map(cardName).join(', ')}.`));
      });
      if (view.showWinner) {
        result.append(node('strong', '', `${name(state.winner)} venceu.`));
        const copies = initialEngoleDistribution.map(entry => `${name(entry.playerId)}: ${entry.cardIds.length ? entry.cardIds.join(', ') : 'nenhuma'}`).join(' · ');
        result.append(node('p', '', `Distribuição inicial de Engole o Lixo: ${copies}.`));
      }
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
    if (!view.showPrivate) {
      if (view.showHandoff) byId('reveal').focus();
      return;
    }

    const playerId = view.activePlayer;
    table.append(node('h2', '', `Mão de ${name(playerId)}`));
    const hand = node('div', 'hand');
    state.hands[playerId].forEach(id => {
      const selectedClass = isCardSelected(selection, id) ? ' selected' : '';
      const specialClass = state.cards[id].kind !== 'common' ? ' special' : '';
      const button = node('button', `card${specialClass}${selectedClass}`, cardName(id));
      button.type = 'button';
      button.dataset.card = id;
      button.append(node('small', '', state.cards[id].symbol || state.cards[id].kind));
      button.onclick = () => {
        selection = selectHandCard(selection, id, state.cards[id]);
        render();
        focusCard('data-card', id);
      };
      hand.append(button);
    });
    table.append(hand);
    hand.querySelector('button')?.focus();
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
      hand.filter(id => {
        const requirements = state.cards[id].requirements || {};
        return requirements.reaction && (!requirements.minimumPacket || state.pending.packetIds.length >= requirements.minimumPacket);
      }).forEach(id => addButton(controls, cardName(id), () => tryMove({ type: 'react', playerId, cardId: id })));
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
    target.value = selection.targetId === null ? '' : String(selection.targetId);
    target.addEventListener('change', () => { selection = selectTarget(selection, target.value === '' ? null : Number(target.value)); });
    const cardId = selection.actionId || selection.discardCardId || selection.commonIds.at(-1);
    const selectedAction = selection.actionId ? state.cards[selection.actionId] : null;
    const actionRequirements = selectedAction?.requirements || {};
    const hasDiscardAction = actionRequirements.discardMin !== undefined;
    if (!selectedAction) controls.append(node('p', '', 'Selecione uma carta para descartar sem efeito ou escolha duas comuns do mesmo símbolo para baixar um par.'));
    if (selectedAction && actionRequirements.offerCount !== undefined) controls.append(node('p', '', `Selecione ${actionRequirements.offerCount} outra(s) carta(s) da sua mão como oferta.`));
    if (hasDiscardAction) controls.append(node('p', '', `Selecione de ${actionRequirements.discardMin} a ${actionRequirements.discardMax} cartas entre as cinco mais recentes do descarte.`));
    addButton(controls, 'Descartar sem efeito', () => tryMove({ type: 'discard', playerId, cardId }), !cardId);
    addButton(controls, 'Baixar par selecionado', () => tryMove({ type: 'pair', playerId, cardIds: selection.commonIds }), selection.commonIds.length !== 2);
    if (selectedAction) controls.append(node('p', '', `Ação selecionada: ${cardName(selectedAction.id)}.${actionRequirements.target === 'opponent' ? ' Escolha um alvo.' : ''}`));
    const offersComplete = actionRequirements.offerCount === undefined || selection.offerIds.length === actionRequirements.offerCount;
    const discardComplete = !hasDiscardAction || (selection.discardIds.length >= actionRequirements.discardMin && selection.discardIds.length <= actionRequirements.discardMax);
    addButton(controls, 'Usar especial selecionada', () => playSelected(playerId), !selectedAction || !offersComplete || !discardComplete);
  }

  function focusCard(attribute, id) {
    const cards = Array.from(document.querySelectorAll(`[${attribute}]`));
    cards.find(card => card.dataset[attribute === 'data-card' ? 'card' : 'discard'] === id)?.focus();
  }

  function playSelected(playerId) {
    const cardId = selection.actionId;
    const played = state.cards[cardId];
    const requirements = played.requirements || {};
    const targetId = selection.targetId === null ? undefined : selection.targetId;
    if (requirements.target === 'opponent' && targetId === undefined) {
      message('Escolha um alvo.');
      return;
    }
    const selectedIds = requirements.offerCount !== undefined ? selection.offerIds : requirements.discardMax !== undefined ? selection.discardIds : [];
    tryMove({ type: 'play', playerId, cardId, targetId, selectedIds });
  }

  function tryMove(move) {
    try { commit(move); } catch (error) { message(error.message); }
  }

  function commit(move) {
    const result = Rules.applyMove(state, move);
    state = result.state;
    gameEvents.push(...result.events);
    selection = createSelection();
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
