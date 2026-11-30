const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {deriveView}=require('../app.js');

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
  assert.match(source,/const card = node\('span', `card/);
  assert.doesNotMatch(source,/data-discard/);
});
