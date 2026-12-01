const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {deriveView,createSelection,selectHandCard,selectTarget,selectDiscardCard,isCardSelected}=require('../app.js');

test('a passagem oculta a mão até confirmação',()=>{
  const state={turn:1,turnNumber:2,hands:[['A'],['B']],pending:null,winner:null};
  assert.deepEqual(deriveView(state,true),{activePlayer:1,showHandoff:true,showPrivate:false,showWinner:false,publicReveal:[]});
  assert.deepEqual(deriveView(state,false),{activePlayer:1,showHandoff:false,showPrivate:true,showWinner:false,publicReveal:[]});
});

test('ataques e escolhas passam para a pessoa autorizada sem expor mão antes da confirmação',()=>{
  for(const pending of [
    {kind:'engole',targetId:2,attackerId:0,packetIds:['N0-1']},
    {kind:'choose',targetId:2,attackerId:0,offeredIds:['N0-1','N0-2']}
  ]){
    const view=deriveView({turn:0,hands:[['A'],['B'],['C']],pending,winner:null},true);
    assert.equal(view.activePlayer,2);assert.equal(view.showHandoff,true);assert.equal(view.showPrivate,false);assert.deepEqual(view.publicReveal,[]);
  }
});

test('Mostra a Mão mantém a revelação pública e só abre a mão de decisão após confirmar',()=>{
  const state={turn:2,hands:[['A'],['B'],['C']],winner:null,pending:{kind:'show',attackerId:2,targetId:0,cardId:'M1',revealedIds:['A']}};
  const locked=deriveView(state,true),ready=deriveView(state,false);
  assert.equal(locked.activePlayer,2);assert.equal(locked.showPrivate,false);assert.deepEqual(locked.publicReveal,['A']);
  assert.equal(ready.showPrivate,true);assert.deepEqual(ready.publicReveal,['A']);
});

test('partida encerrada oculta todas as mãos mesmo se a vitória ocorreu fora do turno',()=>{
  const view=deriveView({turn:0,hands:[['A'],[]],pending:null,winner:1},false);
  assert.equal(view.activePlayer,0);assert.equal(view.showWinner,true);assert.equal(view.showPrivate,false);assert.equal(view.showHandoff,false);
});

test('a interface insere nomes como texto e o descarte público não recebe ações',()=>{
  const source=fs.readFileSync(require.resolve('../app.js'),'utf8');
  assert.doesNotMatch(source,/\.innerHTML\s*=/);
  assert.match(source,/player\.append\(node\('strong',[^\n]*name\(playerId\)/);
  assert.match(source,/node\(canSelect \? 'button' : 'span'/);
  assert.match(source,/eligibleDiscard\.has\(entry\.cardId\) && !locked && state\.winner === null/);
  assert.match(source,/const selectedClass = isCardSelected\(selection, id\)/);
});

test('selecionar uma especial como oferta mantém a ação principal e o alvo escolhido',()=>{
  let selection=createSelection();
  selection=selectTarget(selection,2);
  selection=selectHandCard(selection,'C1',{id:'C1',kind:'action',requirements:{offerCount:2}});
  selection=selectHandCard(selection,'S1',{id:'S1',kind:'reaction'},new Map());
  assert.equal(selection.actionId,'C1');assert.deepEqual(selection.offerIds,['S1']);assert.equal(selection.targetId,2);
});

test('ação principal escolhida depois do alvo não apaga o alvo nem aceita oferta além do limite',()=>{
  let selection=selectTarget(createSelection(),1);
  selection=selectHandCard(selection,'T1',{id:'T1',kind:'action',requirements:{offerCount:1}});
  selection=selectHandCard(selection,'N0-0',{id:'N0-0',kind:'common'},new Map());
  selection=selectHandCard(selection,'N0-1',{id:'N0-1',kind:'common'},new Map());
  assert.equal(selection.actionId,'T1');assert.deepEqual(selection.offerIds,['N0-0']);assert.equal(selection.targetId,1);
});

test('uma oferta incompleta permanece selecionável para corrigir a jogada',()=>{
  let selection=selectHandCard(createSelection(),'C1',{id:'C1',kind:'action',requirements:{offerCount:2}});
  selection=selectHandCard(selection,'N0-0',{id:'N0-0',kind:'common'},new Map());
  assert.equal(selection.actionId,'C1');assert.deepEqual(selection.offerIds,['N0-0']);
});

test('a seleção mantém saída por descarte sem efeito para qualquer carta da mão',()=>{
  const selected=selectHandCard(createSelection(),'V1',{id:'V1',kind:'reaction'});
  assert.equal(selected.discardCardId,'V1');assert.equal(selected.actionId,null);assert.equal(isCardSelected(selected,'V1'),true);
});

test('Queima de Arquivo limita a seleção ao máximo do catálogo',()=>{
  let selection=createSelection();
  selection=selectDiscardCard(selection,'N0-1',2);
  selection=selectDiscardCard(selection,'N0-2',2);
  selection=selectDiscardCard(selection,'N0-3',2);
  assert.deepEqual(selection.discardIds,['N0-1','N0-2']);
});

test('a demo prepara as jogadas pela engine sem editar diretamente o turno',()=>{
  const source=fs.readFileSync(require.resolve('../app.js'),'utf8');
  assert.match(source,/state = Rules\.applyMove\(state, \{ type: 'discard'/);
  assert.doesNotMatch(source,/state\.(turn|turnNumber)\s*=/);
});
