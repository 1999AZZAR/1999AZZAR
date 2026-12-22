import test from 'node:test';
import assert from 'node:assert/strict';
import {ArcadeAudio,CUES} from '../src/lib/arcade-sfx.ts';
import {snakeCue,paddleCue,shooterCue} from '../src/lib/arcade-cues.ts';
import {newSnake,newPaddle} from '../src/lib/retro-arcade.ts';
import {newShooter} from '../src/lib/space-shooter.ts';

function virtualAudio(initial='running'){
 const counts={created:0,resumed:0,started:0,stopped:0,disconnected:0,closed:0};
 const nodes=[];
 const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
 const context={state:initial,currentTime:5,destination:{},
   createGain(){return {gain:param(),connect(){},disconnect(){counts.disconnected++;}};},
   createOscillator(){counts.created++;const osc={frequency:param(),connect(){},disconnect(){counts.disconnected++;},start(){counts.started++;},stop(){counts.stopped++;},onended:null};nodes.push(osc);return osc;},
   resume(){counts.resumed++;context.state='running';return Promise.resolve();},
   close(){counts.closed++;context.state='closed';return Promise.resolve();}
 };
 return {context,counts,nodes};
}

test('no context or oscillators before a gesture; unlock uses one reusable audio context',()=>{
 const mock=virtualAudio();let factories=0;
 const engine=new ArcadeAudio(()=>{factories++;return mock.context;});
 engine.play('start');assert.equal(factories,0);assert.equal(mock.counts.started,0);
 engine.unlock();engine.unlock();assert.equal(factories,1);assert.equal(mock.counts.started,0);
 engine.play('start');assert.equal(mock.counts.started,CUES.start.length);
 engine.close();assert.equal(mock.counts.closed,1);
});
test('mute cancels active notes, including scheduled tails, and prevents new playback',()=>{
 const mock=virtualAudio();const engine=new ArcadeAudio(()=>mock.context);
 engine.unlock();engine.play('win');const initial=mock.counts.started;
 engine.setMuted(true);assert.equal(mock.counts.stopped,initial*2);
 assert.equal(mock.counts.disconnected,initial*2);
 engine.play('over');engine.unlock();assert.equal(mock.counts.started,initial);
 engine.setMuted(false);engine.play('resume');assert.equal(mock.counts.started,initial+1);
 engine.close();
});
test('gesture resumes a suspended context and plays an eligible first cue',async()=>{
 const mock=virtualAudio('suspended');const engine=new ArcadeAudio(()=>mock.context);
 // Stub an asynchronous resume, like a real browser activation.
 let wake;mock.context.resume=()=>new Promise(resolve=>{wake=()=>{mock.context.state='running';resolve();};});
 engine.unlock();engine.play('move');assert.equal(mock.counts.started,0);
 wake();await Promise.resolve();await Promise.resolve();
 assert.equal(mock.counts.started,1);engine.close();
});
test('a mute or mode-switch cancellation discards queued startup audio',async()=>{
 const mock=virtualAudio('suspended');const engine=new ArcadeAudio(()=>mock.context);
 let wake;mock.context.resume=()=>new Promise(resolve=>{wake=()=>{mock.context.state='running';resolve();};});
 engine.unlock();engine.play('win');engine.cancel();wake();await Promise.resolve();await Promise.resolve();
 assert.equal(mock.counts.started,0);engine.close();
});
test('rapid actions cannot create an unlimited number of voices',()=>{
 const mock=virtualAudio();const engine=new ArcadeAudio(()=>mock.context);
 engine.unlock();for(const cue of Object.keys(CUES))engine.play(cue);
 assert.ok(mock.counts.started<=12);assert.ok(mock.counts.started>0);
 for(const node of mock.nodes)node.onended?.();
 engine.play('win');engine.close();
});
test('cue recipes are brief, bounded and original; no background loops',()=>{
 for(const notes of Object.values(CUES)){
  assert.ok(notes.length>=1&&notes.length<=4);
  for(const n of notes){assert.ok(n.hz>=70&&n.end>=70&&n.hz<=1200&&n.end<=1200);assert.ok(n.duration>0&&n.duration+n.offset<=.55);assert.ok(n.gain>0&&n.gain<=.27);}
 }
});
test('snake and paddle transitions select distinct scoring, turn, bounce, wave and end cues',()=>{
 const snake=newSnake(()=>0);
 assert.equal(snakeCue(snake,snake),null);
 assert.equal(snakeCue(snake,{...snake,direction:'up'}),'turn');
 assert.equal(snakeCue(snake,{...snake,score:10}),'eat');
 assert.equal(snakeCue(snake,{...snake,over:true}),'over');
 const p=newPaddle('breakout',()=>0);
 assert.equal(paddleCue('breakout',p,{...p,score:10}),'brick');
 assert.equal(paddleCue('breakout',p,{...p,score:10,round:2}),'wave');
 assert.equal(paddleCue('breakout',p,{...p,velocity:{...p.velocity,y:-p.velocity.y}}),'paddle');
 assert.equal(paddleCue('breakout',p,{...p,velocity:{...p.velocity,x:-p.velocity.x}}),'wall');
 assert.equal(paddleCue('pong',p,{...p,score:1}),'point');
 assert.equal(paddleCue('pong',p,{...p,lives:2}),'life');
 assert.equal(paddleCue('pong',p,{...p,over:true,won:true}),'win');
});
test('space shooter uses laser, alien fire, hit, wave and life cues rather than input noise',()=>{
 const s=newShooter();
 assert.equal(shooterCue(s,{...s,shipX:100}),null);
 assert.equal(shooterCue(s,{...s,fireCooldown:5}),'fire');
 assert.equal(shooterCue(s,{...s,hostile:[{id:1,x:10,y:20}]}),'enemyFire');
 assert.equal(shooterCue(s,{...s,score:10}),'hit');
 assert.equal(shooterCue(s,{...s,wave:2}),'wave');
 assert.equal(shooterCue(s,{...s,lives:2}),'life');
 assert.equal(shooterCue(s,{...s,lives:0,over:true}),'over');
});
