(function (root) {
  const specials = [
    ['E1', 'Engole o Lixo', 'attack'], ['E2', 'Engole o Lixo', 'attack'], ['E3', 'Engole o Lixo', 'attack'],
    ['S1', 'Só Duas', 'reaction'], ['S2', 'Só Duas', 'reaction'], ['Q1', 'Queima de Arquivo', 'action'],
    ['C1', 'Escolhe Aí', 'action'], ['C2', 'Escolhe Aí', 'action'], ['U1', 'Uma de Cada Vez', 'action'],
    ['U2', 'Uma de Cada Vez', 'action'], ['T1', 'Troca Suja', 'action'], ['T2', 'Troca Suja', 'action'],
    ['T3', 'Troca Suja', 'action'], ['M1', 'Mostra a Mão', 'action'], ['M2', 'Mostra a Mão', 'action'],
    ['V1', 'Volta pro Remetente', 'reaction']
  ];
  const symbols = ['Círculo', 'Quadrado', 'Triângulo', 'Estrela'];
  const requirementsByName = {
    'Engole o Lixo': { target: 'opponent' },
    'Só Duas': { reaction: true, minimumPacket: 3 },
    'Queima de Arquivo': { discardMin: 1, discardMax: 2 },
    'Escolhe Aí': { target: 'opponent', offerCount: 2 },
    'Uma de Cada Vez': { target: 'opponent' },
    'Troca Suja': { target: 'opponent', offerCount: 1 },
    'Mostra a Mão': { target: 'opponent' },
    'Volta pro Remetente': { reaction: true }
  };

  function createDeck() {
    const common = symbols.flatMap((symbol, index) =>
      Array.from({ length: 8 }, (_, copy) => ({ id: `N${index}-${copy}`, kind: 'common', name: symbol, symbol }))
    );
    return [...common, ...specials.map(([id, name, kind]) => ({ id, name, kind, requirements: { ...requirementsByName[name] } }))];
  }

  function createGame({ playerCount, deck = createDeck(), firstPlayer = 0 }) {
    if (!Number.isInteger(playerCount) || playerCount < 2 || playerCount > 4) throw Error('São necessários 2 a 4 jogadores.');
    if (!Number.isInteger(firstPlayer) || firstPlayer < 0 || firstPlayer >= playerCount) throw Error('Jogador inicial inválido.');
    if (!Array.isArray(deck) || deck.length !== 48 || new Set(deck.map(card => card.id)).size !== 48) throw Error('O baralho deve conter 48 cartas com IDs únicos.');
    const hands = Array.from({ length: playerCount }, () => []);
    deck.forEach((card, index) => { if (index < playerCount * 7) hands[index % playerCount].push(card.id); });
    return {
      cards: Object.fromEntries(deck.map(card => [card.id, card])), hands, discard: [],
      reserve: deck.slice(playerCount * 7).map(card => card.id), removed: [], turn: firstPlayer,
      turnNumber: 1, pending: null, blocks: Array(playerCount).fill(null), winner: null
    };
  }

  function applyMove(input, move, random = Math.random) {
    const state = structuredClone(input);
    const events = [];
    const { type, playerId } = move;
    if (state.winner !== null) throw Error('A partida terminou.');
    if (!Number.isInteger(playerId) || playerId < 0 || playerId >= state.hands.length) throw Error('Jogador inválido.');

    const pending = state.pending;
    if (pending) {
      const actor = pending.kind === 'show' ? pending.attackerId : pending.targetId;
      if (playerId !== actor) throw Error(pending.kind === 'engole' ? 'Não há reação disponível.' : 'Escolha indisponível para este jogador.');
      const accepted = pending.kind === 'engole' ? ['accept', 'react'] : ['choose'];
      if (!accepted.includes(type)) throw Error(pending.kind === 'engole' ? 'Aguarde a reação ao ataque.' : 'Escolha uma das opções disponíveis.');
    } else {
      if (playerId !== state.turn) throw Error('Não é seu turno.');
      if (!['discard', 'pair', 'play'].includes(type)) throw Error('Jogada inválida para o turno comum.');
    }

    const hand = state.hands[playerId];
    const card = id => state.cards[id];
    const take = id => {
      const index = hand.indexOf(id);
      if (index < 0) throw Error('Carta não está na sua mão.');
      hand.splice(index, 1);
      return id;
    };
    const put = (id, owner) => state.discard.push({ cardId: id, playerId: owner });
    const finish = () => {
      const block = state.blocks[state.turn];
      if (block) { put(block.cardId, block.owner); state.blocks[state.turn] = null; }
      const winner = state.hands.findIndex(cards => cards.length === 0);
      if (winner >= 0) state.winner = winner;
      else { state.turn = (state.turn + 1) % state.hands.length; state.turnNumber++; }
    };
    const validTarget = target => Number.isInteger(target) && target >= 0 && target < state.hands.length && target !== playerId;

    if (type === 'discard') {
      put(take(move.cardId), playerId);
      finish();
    } else if (type === 'pair') {
      const ids = move.cardIds;
      if (!Array.isArray(ids) || ids.length !== 2 || ids[0] === ids[1]) throw Error('Escolha exatamente duas cartas distintas para o par.');
      if (state.blocks[playerId]) throw Error('Você está impedido de baixar pares neste turno.');
      if (ids.some(id => card(id)?.kind !== 'common') || card(ids[0]).symbol !== card(ids[1]).symbol) throw Error('Escolha um par comum do mesmo símbolo.');
      for (const id of ids) take(id);
      for (const id of ids) put(id, playerId);
      finish();
    } else if (type === 'play') {
      const played = card(move.cardId);
      if (!played || !hand.includes(move.cardId) || played.kind === 'common' || played.kind === 'reaction') throw Error('Carta especial de ação inválida.');
      const target = move.targetId;
      const requirements = played.requirements || {};
      if (requirements.target === 'opponent' && !validTarget(target)) throw Error('Escolha um adversário válido.');
      if (requirements.offerCount !== undefined && (!Array.isArray(move.selectedIds) || move.selectedIds.length !== requirements.offerCount || new Set(move.selectedIds).size !== requirements.offerCount || move.selectedIds.some(id => id === played.id || !hand.includes(id)))) {
        throw Error(`Escolha exatamente ${requirements.offerCount} carta${requirements.offerCount === 1 ? '' : 's'} de oferta válidas.`);
      }
      if (requirements.discardMin !== undefined && (!Array.isArray(move.selectedIds) || move.selectedIds.length < requirements.discardMin || move.selectedIds.length > requirements.discardMax || new Set(move.selectedIds).size !== move.selectedIds.length)) {
        throw Error(`Escolha de ${requirements.discardMin} a ${requirements.discardMax} cartas distintas do descarte.`);
      }

      if (played.name === 'Engole o Lixo') {
        const packetIds = state.discard.slice().reverse().filter(entry => entry.playerId !== target).slice(0, 5).map(entry => entry.cardId);
        if (!packetIds.length) throw Error('Não há cartas elegíveis.');
        take(played.id);
        state.pending = { kind: 'engole', attackerId: playerId, targetId: target, cardId: played.id, packetIds };
      } else if (played.name === 'Queima de Arquivo') {
        const ids = move.selectedIds;
        const allowed = state.discard.slice(-5).map(entry => entry.cardId);
        if (ids.some(id => !allowed.includes(id))) throw Error('Escolha entre as cinco mais recentes.');
        take(played.id);
        for (const id of ids) { state.discard.splice(state.discard.findIndex(entry => entry.cardId === id), 1); state.removed.push(id); }
        put(played.id, playerId);
        finish();
      } else if (played.name === 'Escolhe Aí') {
        const ids = move.selectedIds;
        take(played.id);
        state.pending = { kind: 'choose', attackerId: playerId, targetId: target, cardId: played.id, offeredIds: [...ids] };
      } else if (played.name === 'Uma de Cada Vez') {
        if (state.blocks[target]) throw Error('Alvo já está bloqueado.');
        take(played.id);
        state.blocks[target] = { cardId: played.id, owner: playerId };
        finish();
      } else if (played.name === 'Troca Suja') {
        const ids = move.selectedIds;
        if (!state.hands[target].length) throw Error('Escolha um alvo com cartas na mão.');
        const targetHand = state.hands[target];
        const originalTargetCount = targetHand.length;
        const offer = ids[0];
        take(played.id); take(offer);
        const received = targetHand.splice(Math.floor(random() * originalTargetCount), 1)[0];
        hand.push(received); targetHand.push(offer); put(played.id, playerId);
        finish();
      } else if (played.name === 'Mostra a Mão') {
        take(played.id);
        state.pending = { kind: 'show', attackerId: playerId, targetId: target, cardId: played.id, revealedIds: [...state.hands[target]] };
      } else {
        throw Error('Use reações no momento indicado.');
      }
    } else if (type === 'accept' || type === 'react') {
      const action = state.pending;
      if (action?.kind !== 'engole' || playerId !== action.targetId) throw Error('Não há reação disponível.');
      let reactionId = null;
      if (type === 'react') {
        reactionId = take(move.cardId);
        const reactionRequirements = card(reactionId)?.requirements;
        if (!reactionRequirements?.reaction) throw Error('Reação inválida.');
        if (reactionRequirements.minimumPacket && action.packetIds.length < reactionRequirements.minimumPacket) throw Error('Só Duas exige três cartas.');
      }
      let recipientId = action.targetId;
      let receivedIds = action.packetIds;
      if (reactionId && card(reactionId).name === 'Só Duas') receivedIds = action.packetIds.slice(0, 2);
      if (reactionId && card(reactionId).name === 'Volta pro Remetente') recipientId = action.attackerId;
      const collected = new Set(receivedIds);
      state.discard = state.discard.filter(entry => !collected.has(entry.cardId));
      state.hands[recipientId].push(...receivedIds);
      put(action.cardId, action.attackerId);
      if (reactionId) put(reactionId, playerId);
      events.push({ type: 'engole-resolvido', turnNumber: state.turnNumber, cardId: action.cardId, attackerId: action.attackerId, targetId: action.targetId, reactionCardId: reactionId, recipientId, receivedIds: [...receivedIds] });
      state.pending = null;
      finish();
    } else if (type === 'choose') {
      const action = state.pending;
      if (action.kind === 'choose') {
        if (!action.offeredIds.includes(move.cardId)) throw Error('Escolha uma das cartas oferecidas.');
        const received = takeFromOther(state.hands[action.attackerId], move.cardId);
        hand.push(received);
        put(action.cardId, action.attackerId);
      } else if (action.kind === 'show') {
        put(action.cardId, action.attackerId);
        if (move.cardId !== null) {
          const played = card(move.cardId);
          const compatible = action.revealedIds.some(id => card(id)?.kind === 'common' && card(id).symbol === played?.symbol);
          if (!hand.includes(move.cardId) || played?.kind !== 'common' || !compatible) throw Error('Carta sem símbolo compatível.');
          put(take(move.cardId), action.attackerId);
        }
      }
      state.pending = null;
      finish();
    }

    return { state, events };
  }

  function takeFromOther(cards, id) {
    const index = cards.indexOf(id);
    if (index < 0) throw Error('Carta não disponível.');
    return cards.splice(index, 1)[0];
  }

  const api = { createDeck, createGame, applyMove };
  root.LuluRules = api;
  if (typeof module !== 'undefined') module.exports = api;
})(globalThis);
