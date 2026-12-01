const test=require('node:test'),assert=require('node:assert/strict');const {createDeck,createGame,applyMove}=require('../regras.js');
test('deck and dealing',()=>{const d=createDeck();assert.equal(d.length,48);assert.equal(new Set(d.map(c=>c.id)).size,48);for(let n=2;n<=4;n++){const s=createGame({playerCount:n,deck:d});assert.deepEqual(s.hands.map(h=>h.length),Array(n).fill(7));assert.equal(s.reserve.length,48-7*n)}});
test('pair order and victory',()=>{let d=createDeck(),s=createGame({playerCount:2,deck:d});s.hands[0]=['N0-0','N0-1'];s.hands[1]=['N1-0'];let r=applyMove(s,{type:'pair',playerId:0,cardIds:['N0-1','N0-0']});assert.deepEqual(r.state.discard.map(x=>x.cardId),['N0-1','N0-0']);assert.equal(r.state.winner,0);assert.equal(s.discard.length,0)});
test('engole accepts and returns package',()=>{let d=createDeck(),s=createGame({playerCount:2,deck:d});s.hands[0]=['E1'];s.hands[1]=['V1'];s.discard=Array.from({length:6},(_,i)=>({cardId:`N0-${i}`,playerId:i===2?1:0}));s.turn=0;let a=applyMove(s,{type:'play',playerId:0,cardId:'E1',targetId:1}).state;assert.equal(a.pending.packetIds.length,5);let b=applyMove(a,{type:'react',playerId:1,cardId:'V1'}).state;assert.equal(b.winner,1);assert.equal(b.hands[0].length,5);assert.equal(b.discard.at(-1).cardId,'V1')});
test('demo setup can resolve known state',()=>{const d=createDeck();let s=createGame({playerCount:2,deck:d});assert.equal(s.cards['E1'].name,'Engole o Lixo')});

test('Só Duas recolhe duas mais recentes e bloqueia pares no próximo turno',()=>{let d=createDeck(),s=createGame({playerCount:2,deck:d});s.hands[0]=['E1'];s.hands[1]=['S1','N0-6','N0-7'];s.turn=0;s.discard=Array.from({length:3},(_,i)=>({cardId:`N1-${i}`,playerId:0}));let p=applyMove(s,{type:'play',playerId:0,cardId:'E1',targetId:1}).state;let r=applyMove(p,{type:'react',playerId:1,cardId:'S1'}).state;assert.equal(r.hands[1].length,4);assert.equal(r.discard.length,3);assert.deepEqual(r.discard.map(x=>x.cardId),['N1-0','E1','S1'])});
test('Uma de Cada Vez impede um par válido e só entra no descarte no fim do turno do alvo',()=>{let d=createDeck(),s=createGame({playerCount:2,deck:d});s.hands[0]=['U1','N0-0'];s.hands[1]=['N1-0','N1-1'];s.turn=0;let a=applyMove(s,{type:'play',playerId:0,cardId:'U1',targetId:1}).state;assert.equal(a.discard.length,0);assert.throws(()=>applyMove(a,{type:'pair',playerId:1,cardIds:['N1-0','N1-1']}),/impedido/);let b=applyMove(a,{type:'discard',playerId:1,cardId:'N1-0'}).state;assert.deepEqual(b.discard.map(x=>x.cardId),['N1-0','U1']);assert.equal(b.discard[1].playerId,0)});
test('Queima de Arquivo rejeita fora das cinco e remove cartas selecionadas',()=>{let d=createDeck(),s=createGame({playerCount:2,deck:d});s.hands[0]=['Q1','N0-0'];s.hands[1]=['N1-0'];s.discard=Array.from({length:6},(_,i)=>({cardId:`N2-${i}`,playerId:1}));s.turn=0;assert.throws(()=>applyMove(s,{type:'play',playerId:0,cardId:'Q1',selectedIds:['N2-0']}));let r=applyMove(s,{type:'play',playerId:0,cardId:'Q1',selectedIds:['N2-5','N2-4']}).state;assert.deepEqual(r.removed,['N2-5','N2-4']);assert.equal(r.discard.length,5)});
test('Mostra a Mão solicita escolha ao agressor e descarta carta compatível em ordem',()=>{let d=createDeck(),s=createGame({playerCount:2,deck:d});s.hands[0]=['M1','N0-0'];s.hands[1]=['N0-1','N1-0'];s.turn=0;let a=applyMove(s,{type:'play',playerId:0,cardId:'M1',targetId:1}).state;assert.equal(a.pending.kind,'show');assert.throws(()=>applyMove(a,{type:'choose',playerId:1,cardId:'N0-0'}));let b=applyMove(a,{type:'choose',playerId:0,cardId:'N0-0'}).state;assert.deepEqual(b.discard.map(x=>x.cardId),['M1','N0-0']);assert.equal(b.winner,0)});
test('Escolhe Aí transfere carta escolhida ao alvo',()=>{let d=createDeck(),s=createGame({playerCount:2,deck:d});s.hands[0]=['C1','N0-0','N1-0'];s.hands[1]=['N2-0'];s.turn=0;let a=applyMove(s,{type:'play',playerId:0,cardId:'C1',targetId:1,selectedIds:['N0-0','N1-0']}).state;let b=applyMove(a,{type:'choose',playerId:1,cardId:'N1-0'}).state;assert.ok(b.hands[1].includes('N1-0'));assert.ok(b.hands[0].includes('N0-0'));assert.equal(b.discard.at(-1).cardId,'C1')});


test('Troca Suja sorteia da mão original do alvo',()=>{let d=createDeck(),s=createGame({playerCount:2,deck:d});s.hands[0]=['T1','N0-0','N0-1'];s.hands[1]=['N1-0','N1-1'];s.turn=0;let r=applyMove(s,{type:'play',playerId:0,cardId:'T1',targetId:1,selectedIds:['N0-0']},()=>0.75).state;assert.equal(r.hands[0].length,2);assert.equal(r.hands[1].length,2);assert.ok(r.hands[0].includes('N1-1'));assert.ok(r.hands[1].includes('N0-0'))});
test('Volta pro Remetente devolve o pacote original e rejeita reação dupla',()=>{let d=createDeck(),s=createGame({playerCount:2,deck:d});s.hands[0]=['E1','S1'];s.hands[1]=['V1'];s.turn=0;s.discard=[{cardId:'N0-0',playerId:0},{cardId:'N1-0',playerId:1}];let a=applyMove(s,{type:'play',playerId:0,cardId:'E1',targetId:1}).state;let b=applyMove(a,{type:'react',playerId:1,cardId:'V1'}).state;assert.ok(b.hands[0].includes('N0-0'));assert.equal(b.discard.at(-2).cardId,'E1');assert.equal(b.discard.at(-1).cardId,'V1');assert.equal(b.winner,1);assert.throws(()=>applyMove(b,{type:'react',playerId:1,cardId:'S1'}),/terminou/)});

test('catálogo tem as quantidades definidas na spec',()=>{const d=createDeck(),special=d.filter(c=>c.kind!=='common');assert.equal(special.length,16);for(const n of ['Engole o Lixo','Só Duas','Queima de Arquivo','Escolhe Aí','Uma de Cada Vez','Troca Suja','Mostra a Mão','Volta pro Remetente'])assert.ok(special.some(c=>c.name===n));assert.deepEqual(['Círculo','Quadrado','Triângulo','Estrela'].map(x=>d.filter(c=>c.symbol===x).length),[8,8,8,8])});
test('catálogo compartilha requisitos de alvo, oferta, descarte e reação',()=>{const d=createDeck(),card=id=>d.find(c=>c.id===id);assert.equal(card('E1').requirements.target,'opponent');assert.equal(card('C1').requirements.offerCount,2);assert.equal(card('T1').requirements.offerCount,1);assert.equal(card('Q1').requirements.discardMin,1);assert.equal(card('Q1').requirements.discardMax,2);assert.equal(card('S1').requirements.minimumPacket,3);assert.equal(card('V1').requirements.reaction,true)});
test('jogada inválida não altera o estado original',()=>{const s=createGame({playerCount:2});s.hands[0]=['N0-0'];s.hands[1]=['N1-0'];const before=JSON.stringify(s);assert.throws(()=>applyMove(s,{type:'pair',playerId:0,cardIds:['N0-0','N1-0']}));assert.equal(JSON.stringify(s),before)});
test('descarte simples zera a mão e não compra carta',()=>{const d=createDeck(),s=createGame({playerCount:2,deck:d});s.hands[0]=['N0-0'];s.hands[1]=['N1-0'];s.turn=0;const r=applyMove(s,{type:'discard',playerId:0,cardId:'N0-0'}).state;assert.equal(r.winner,0);assert.equal(r.hands[0].length,0);assert.equal(r.hands[1].length,1);assert.equal(r.reserve.length,34)});
function demoState(){const d=createDeck(),a=['N0-0','N0-1','N0-2','N0-3','N0-4','N0-5','E1'],b=['N2-0','N2-1','N2-2','N2-3','N2-4','N2-5','V1'];const order=[];for(let i=0;i<7;i++)order.push(a[i],b[i]);const used=new Set(order);order.push(...d.filter(c=>!used.has(c.id)).map(c=>c.id));let s=createGame({playerCount:2,deck:order.map(id=>d.find(c=>c.id===id)),firstPlayer:0});for(let i=0;i<6;i++)for(let p=0;p<2;p++)s=applyMove(s,{type:'discard',playerId:p,cardId:(p===0?a:b)[i]}).state;s.turn=0;s.turnNumber=1;return s}
test('rodada de exemplo: aceitar dá vitória a Ana',()=>{const s=demoState();assert.deepEqual(s.hands,[['E1'],['V1']]);const a=applyMove(s,{type:'play',playerId:0,cardId:'E1',targetId:1}).state;assert.deepEqual(a.pending.packetIds,['N0-5','N0-4','N0-3','N0-2','N0-1']);const b=applyMove(a,{type:'accept',playerId:1}).state;assert.equal(b.winner,0)});
test('rodada de exemplo: devolver dá vitória a Bia',()=>{const s=demoState();const a=applyMove(s,{type:'play',playerId:0,cardId:'E1',targetId:1}).state;const b=applyMove(a,{type:'react',playerId:1,cardId:'V1'}).state;assert.equal(b.winner,1)});test('bloqueia novas jogadas depois da vitória do jogador 0',()=>{const d=createDeck(),s=createGame({playerCount:2,deck:d});s.hands[0]=['N0-0'];s.hands[1]=['N1-0'];s.turn=0;const won=applyMove(s,{type:'discard',playerId:0,cardId:'N0-0'}).state;assert.equal(won.winner,0);assert.throws(()=>applyMove(won,{type:'discard',playerId:0,cardId:'N1-0'}),/terminou/)});

test('ciclo E1/E2/E3 em seis ataques retorna mãos, descarte e vez',()=>{const d=createDeck();let s=createGame({playerCount:2,deck:d});s.hands=[['E1','N0-0'],['N1-0']];s.discard=[{cardId:'E2',playerId:0},{cardId:'E3',playerId:1}];s.turn=0;s.turnNumber=1;const initial={hands:structuredClone(s.hands),discard:structuredClone(s.discard),turn:s.turn};for(const id of ['E1','E2','E3','E1','E2','E3']){const attacker=s.turn,target=1-attacker;s=applyMove(s,{type:'play',playerId:attacker,cardId:id,targetId:target}).state;s=applyMove(s,{type:'accept',playerId:target}).state;assert.equal(s.winner,null)}assert.deepEqual(s.hands.map(h=>[...h].sort()),initial.hands.map(h=>[...h].sort()));assert.deepEqual(s.discard,initial.discard);assert.equal(s.turn,initial.turn);assert.equal(s.turnNumber,7)});
test('Engole sem elegíveis é rejeitado sem consumir carta',()=>{const d=createDeck(),s=createGame({playerCount:2,deck:d});s.hands[0]=['E1'];s.hands[1]=['N1-0'];s.turn=0;s.discard=[{cardId:'N0-0',playerId:1}];const before=JSON.stringify(s);assert.throws(()=>applyMove(s,{type:'play',playerId:0,cardId:'E1',targetId:1}));assert.equal(JSON.stringify(s),before)});
test('Engole sem descarte e com descarte só do alvo não cria pacote',()=>{for(const discard of [[],[{cardId:'N0-0',playerId:1},{cardId:'N0-1',playerId:1}]]){const s=createGame({playerCount:2});s.hands[0]=['E1','N0-6'];s.hands[1]=['N1-6'];s.reserve=s.reserve.filter(id=>!['E1','N0-6','N1-6'].includes(id));s.discard=discard;s.turn=0;const before=JSON.stringify(s);assert.throws(()=>applyMove(s,{type:'play',playerId:0,cardId:'E1',targetId:1}),/elegíveis/);assert.equal(JSON.stringify(s),before)}});
test('só o alvo original pode reagir ao Engole',()=>{const d=createDeck(),s=createGame({playerCount:3,deck:d});s.hands[0]=['E1'];s.hands[1]=['S1'];s.hands[2]=['N2-0'];s.turn=0;s.discard=[{cardId:'N0-0',playerId:0}];const a=applyMove(s,{type:'play',playerId:0,cardId:'E1',targetId:1}).state;assert.throws(()=>applyMove(a,{type:'react',playerId:2,cardId:'S1'}))});
test('ataque em quatro pessoas pula descartes do alvo e preserva ordem',()=>{const d=createDeck(),s=createGame({playerCount:4,deck:d});s.hands[0]=['E1'];s.hands[1]=['N1-0'];s.discard=[{cardId:'N0-5',playerId:2},{cardId:'N0-4',playerId:3},{cardId:'N0-3',playerId:0},{cardId:'N0-2',playerId:1},{cardId:'N0-1',playerId:2},{cardId:'N0-0',playerId:0}];s.turn=0;const a=applyMove(s,{type:'play',playerId:0,cardId:'E1',targetId:1}).state;assert.deepEqual(a.pending.packetIds,['N0-0','N0-1','N0-3','N0-4','N0-5'])});
test('carta recuperada e redescartada por B ganha nova autoria',()=>{const d=createDeck(),s=createGame({playerCount:2,deck:d});s.hands[0]=['E1','E2'];s.hands[1]=['N1-0'];s.turn=0;s.discard=[{cardId:'N0-0',playerId:0},{cardId:'N0-1',playerId:0}];let a=applyMove(s,{type:'play',playerId:0,cardId:'E1',targetId:1}).state;a=applyMove(a,{type:'accept',playerId:1}).state;const recovered=a.hands[1][0];a=applyMove(a,{type:'discard',playerId:1,cardId:recovered}).state;assert.deepEqual(a.discard.at(-1),{cardId:recovered,playerId:1});a=applyMove(a,{type:'play',playerId:0,cardId:'E2',targetId:1}).state;assert.ok(!a.pending.packetIds.includes(recovered))});
test('createGame rejeita quantidade fracionária e jogador inicial fora da mesa',()=>{assert.throws(()=>createGame({playerCount:2.5}));assert.throws(()=>createGame({playerCount:2,firstPlayer:2}))});
test('ações direcionadas rejeitam assento inexistente',()=>{const d=createDeck(),s=createGame({playerCount:2,deck:d});s.hands[0]=['U1','M1'];s.turn=0;assert.throws(()=>applyMove(s,{type:'play',playerId:0,cardId:'U1',targetId:9}));assert.throws(()=>applyMove(s,{type:'play',playerId:0,cardId:'M1',targetId:-1}))});

function physicalIds(s){return [...s.hands.flat(),...s.discard.map(x=>x.cardId),...s.reserve,...s.removed,...s.blocks.filter(Boolean).map(x=>x.cardId),...(s.pending?[s.pending.cardId]:[])].sort()}
function validFixture(playerCount,hands,discard,turn=0){const deck=createDeck(),used=new Set([...hands.flat(),...discard.map(x=>x.cardId)]);assert.equal(used.size,hands.flat().length+discard.length,'fixture IDs devem ser únicos');const s=createGame({playerCount,deck});s.hands=structuredClone(hands);s.discard=structuredClone(discard);s.reserve=deck.map(c=>c.id).filter(id=>!used.has(id));s.turn=turn;return s}
test('Escolhe Aí transfere somente a escolhida e conserva IDs em ambas as respostas',()=>{
  for(const chosen of ['N0-0','N1-0']){
    const s=validFixture(2,[['C1','N0-0','N1-0'],['N2-0']],[],0);
    const initial=physicalIds(s),p=applyMove(s,{type:'play',playerId:0,cardId:'C1',targetId:1,selectedIds:['N0-0','N1-0']}).state;
    const r=applyMove(p,{type:'choose',playerId:1,cardId:chosen}).state,other=chosen==='N0-0'?'N1-0':'N0-0';
    assert.deepEqual(r.hands[0],['N0-0','N1-0'].filter(id=>id!==chosen));
    assert.ok(r.hands[1].includes(chosen));assert.ok(!r.hands[1].includes(other));
    assert.equal(r.discard.at(-1).cardId,'C1');assert.equal(r.discard.at(-1).playerId,0);
    assert.deepEqual(physicalIds(r),initial);assert.equal(new Set(physicalIds(r)).size,48);assert.equal(r.turn,1);
  }
});
test('Engole resolve cinco elegíveis e registra pacote e destinatário com aceite e reações',()=>{
  const setups=[
    [2,[['E1','N0-6'],['N1-6']],[0,0,1,0,0,0],null,1],
    [4,[['E1','N0-6'],['S1','N1-6'],['N2-6'],['N3-6']],[0,2,1,0,3,2],'Só Duas',1],
    [4,[['E1','N0-6'],['N1-6'],['N2-6'],['V1']],[0,1,2,0,3,1],'Volta pro Remetente',3]
  ];
  for(const [count,hands,owners,reaction,target] of setups){
    const discard=owners.map((playerId,i)=>({cardId:`N${i%4}-${i}`,playerId}));
    const s=validFixture(count,hands,discard,0),pending=applyMove(s,{type:'play',playerId:0,cardId:'E1',targetId:target}).state;
    const expected=discard.slice().reverse().filter(x=>x.playerId!==target).slice(0,5).map(x=>x.cardId);
    assert.deepEqual(pending.pending.packetIds,expected);
    const result=reaction?applyMove(pending,{type:'react',playerId:target,cardId:reaction==='Só Duas'?'S1':'V1'}):applyMove(pending,{type:'accept',playerId:target});
    assert.equal(result.events[0].type,'engole-resolvido');assert.equal(result.events[0].turnNumber,1);
    assert.equal(result.events[0].recipientId,reaction==='Volta pro Remetente'?0:target);
    assert.deepEqual(result.events[0].receivedIds,reaction==='Só Duas'?expected.slice(0,2):expected);
    assert.equal(new Set(physicalIds(result.state)).size,48);
  }
});
test('Só Duas exige três cartas elegíveis; duas não encerram nem alteram o estado',()=>{
  const s=validFixture(2,[['E1','N0-6'],['S1','N1-6']],[{cardId:'N0-0',playerId:0},{cardId:'N1-0',playerId:0}],0);
  const p=applyMove(s,{type:'play',playerId:0,cardId:'E1',targetId:1}).state,before=JSON.stringify(p);
  assert.throws(()=>applyMove(p,{type:'react',playerId:1,cardId:'S1'}),/três cartas/);assert.equal(JSON.stringify(p),before);
});
test('devolução descarta bloqueio vencendo antes de declarar a vitória',()=>{
  const s=validFixture(2,[['E1','N0-6'],['V1']],[{cardId:'N1-0',playerId:0},{cardId:'N2-0',playerId:1}],0);
  s.blocks[0]={cardId:'U1',owner:1};s.reserve=s.reserve.filter(id=>id!=='U1');
  const p=applyMove(s,{type:'play',playerId:0,cardId:'E1',targetId:1}).state;
  const r=applyMove(p,{type:'react',playerId:1,cardId:'V1'}).state;
  assert.deepEqual(r.discard.slice(-3),[{cardId:'E1',playerId:0},{cardId:'V1',playerId:1},{cardId:'U1',playerId:1}]);assert.equal(r.winner,1);
});
test('comandos incompatíveis com a fase são rejeitados sem alterar o estado',()=>{
  const d=createDeck(),s=createGame({playerCount:2,deck:d});s.hands=[['C1','N0-0','N1-0','E1'],['N2-0','V1']];s.turn=0;s.discard=[{cardId:'N2-1',playerId:0}];
  const choosing=applyMove(s,{type:'play',playerId:0,cardId:'C1',targetId:1,selectedIds:['N0-0','N1-0']}).state;
  const attacking=applyMove(s,{type:'play',playerId:0,cardId:'E1',targetId:1}).state;
  for(const [state,move,message] of [
    [choosing,{type:'accept',playerId:1},/Escolha/],[choosing,{type:'react',playerId:1,cardId:'V1'},/Escolha/],
    [attacking,{type:'choose',playerId:1,cardId:null},/reação/],[attacking,{type:'choose',playerId:1,cardId:'N2-0'},/reação/],
    [choosing,{type:'choose',playerId:0,cardId:'N0-0'},/Escolha/],
    [attacking,{type:'react',playerId:0,cardId:'V1'},/reação/]
  ]){const before=JSON.stringify(state);assert.throws(()=>applyMove(state,move),message);assert.equal(JSON.stringify(state),before)}
});
test('pair exige exatamente dois IDs distintos e Troca Suja valida oferta antes do sorteio',()=>{
  const d=createDeck(),s=createGame({playerCount:2,deck:d});s.hands=[['N0-0','N0-1','N0-2','T1'],['N1-0','N1-1']];s.turn=0;
  const before=JSON.stringify(s);assert.throws(()=>applyMove(s,{type:'pair',playerId:0,cardIds:['N0-0','N0-1','N0-2']}),/exatamente|par/);assert.equal(JSON.stringify(s),before);
  let called=false;assert.throws(()=>applyMove(s,{type:'play',playerId:0,cardId:'T1',targetId:1,selectedIds:['N0-0','N0-1']},()=>{called=true;return 0}),/oferta|exatamente/);assert.equal(called,false);assert.equal(JSON.stringify(s),before);
});
