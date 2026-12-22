import test from 'node:test';
import assert from 'node:assert/strict';
import { levels, newGame, moveGame, isComplete, locate, tileAt, createRoutingRound, canSolve } from '../src/lib/arcade.ts';

const directions=['up','down','left','right'];
for(const level of levels) {
  test(level.project+' has a valid, solvable 6x6 layout', ()=>{
    assert.equal(level.board.length,6);
    for(const row of level.board) assert.equal(row.length,6);
    for(const tile of ['S','A','B','G']) assert.equal(level.board.join('').split(tile).length-1,1);
    const start=newGame(level), queue=[start], seen=new Set();
    let solved;
    while(queue.length){
      const g=queue.shift(), key=g.position.join(',')+':'+g.linked;
      if(seen.has(key)) continue;
      seen.add(key);
      if(isComplete(level,g)){solved=g;break;}
      for(const direction of directions){const next=moveGame(level,g,direction);if(next!==g)queue.push(next);}
    }
    assert.ok(solved,'level must be solvable');
    assert.equal(solved.linked,2);
    assert.deepEqual(solved.position,locate(level,'G'));
    for(const direction of directions) assert.equal(moveGame(level,solved,direction),solved);
  });
  test(level.project+' blocks walls, bounds and locked server; links in order', ()=>{
    const start=newGame(level);
    assert.equal(moveGame(level,start,'up'),start);
    assert.equal(moveGame(level,start,'left'),start);
    assert.equal(tileAt(level,[-1,0]),'#');
    const [gx,gy]=locate(level,'G');
    const pairs=[[[gx-1,gy],'right'],[[gx+1,gy],'left'],[[gx,gy-1],'down'],[[gx,gy+1],'up']];
    const [adj,direction]=pairs.find(([p])=>tileAt(level,p)!=='#');
    const locked={position:adj,linked:0,moves:0};
    assert.equal(moveGame(level,locked,direction),locked);
    for(const [tile,stage] of [['A',0],['B',1]]){
      const [x,y]=locate(level,tile);
      const options=[[[x-1,y],'right'],[[x+1,y],'left'],[[x,y-1],'down'],[[x,y+1],'up']];
      const [position,dir]=options.find(([p])=>tileAt(level,p)!=='#');
      const early={position,linked:0,moves:0};
      if(stage===1) assert.equal(moveGame(level,early,dir).linked,0);
      assert.equal(moveGame(level,{position,linked:stage,moves:0},dir).linked,stage+1);
    }
    const ready={position:adj,linked:2,moves:8};
    assert.ok(isComplete(level,moveGame(level,ready,direction)));
  });
}

test('randomized 4-level rounds are solvable and varied across 80 seeds',()=>{
  const layouts=new Set();
  for(let seed=1;seed<=80;seed++){
    let state=seed;
    const rng=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    const round=createRoutingRound(rng);
    assert.equal(round.length,4);
    for(const level of round){
      assert.equal(level.board.length,6);
      assert.equal(level.board.join('').length,36);
      for(const tile of ['S','A','B','G'])assert.equal(level.board.join('').split(tile).length-1,1);
      assert.ok(canSolve(level));
      layouts.add(level.board.join(''));
    }
  }
  assert.ok(layouts.size>280);
});
