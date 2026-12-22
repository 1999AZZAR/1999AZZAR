import test from 'node:test';
import assert from 'node:assert/strict';
import {newShooter,shooterStep,positionShip,ARENA_W,SHIP_W,SHIP_Y,ENEMY_H} from '../src/lib/space-shooter.ts';
const idle={move:0,aim:null,fire:false};
const rng=()=>0;

test('space shooter starts with three lives and a formation, clamps ship movement',()=>{
  const s=newShooter();
  assert.equal(s.lives,3);assert.equal(s.enemies.length,21);assert.equal(s.wave,1);
  assert.equal(positionShip(s,-100).shipX,SHIP_W/2+4);
  assert.equal(positionShip(s,1000).shipX,ARENA_W-SHIP_W/2-4);
  assert.ok(shooterStep(s,{...idle,move:1},rng).shipX>s.shipX);
  assert.equal(shooterStep(s,{...idle,aim:100},rng).shipX,100);
});
test('player can shoot, holding fire respects cooldown and projectile cap',()=>{
  let s=shooterStep(newShooter(),{...idle,fire:true},rng);
  assert.equal(s.shots.length,1);assert.equal(s.shots[0].x,s.shipX);
  s=shooterStep(s,{...idle,fire:true},rng);assert.equal(s.shots.length,1);
  for(let i=0;i<80;i++){s=shooterStep(s,{...idle,fire:true},rng);assert.ok(s.shots.length<=5);assert.ok(s.hostile.length<=10);}
});
test('hit alien awards its points and consumes only one projectile',()=>{
  const s=newShooter(),enemy=s.enemies[0];
  const n=shooterStep({...s,shots:[{id:100,x:enemy.x+11,y:enemy.y+ENEMY_H+5}]},idle,rng);
  assert.equal(n.score,enemy.value);assert.equal(n.enemies.length,s.enemies.length-1);assert.equal(n.shots.length,0);
});
test('last alien cleared produces new wave; score and lives survive',()=>{
  const s=newShooter(),enemy=s.enemies[0];
  const n=shooterStep({...s,enemies:[enemy],score:100,lives:2,shots:[{id:100,x:enemy.x+11,y:enemy.y+ENEMY_H+5}]},idle,rng);
  assert.equal(n.wave,2);assert.equal(n.score,130);assert.equal(n.enemies.length,21);assert.equal(n.lives,2);
});
test('formation reflects, descends and enemy shoots from its lowest living row',()=>{
  let s=newShooter();s={...s,enemies:[{...s.enemies[0],x:289,y:22},{...s.enemies[7],x:289,y:47}],enemyCooldown:1};
  let n=shooterStep(s,idle,rng);assert.equal(n.heading,-1);assert.equal(n.enemies[0].y,32);assert.ok(n.hostile[0].y>n.enemies[1].y+ENEMY_H);
});
test('hostile shots cost one life, shield blocks repeat hit, game over is final',()=>{
  const s=newShooter(),hostile=[{id:99,x:s.shipX,y:SHIP_Y-4}];
  let n=shooterStep({...s,hostile},idle,rng);assert.equal(n.lives,2);assert.ok(n.shield>0);assert.equal(n.hostile.length,0);
  n=shooterStep({...n,hostile},idle,rng);assert.equal(n.lives,2);
  n=shooterStep({...s,lives:1,hostile},idle,rng);assert.equal(n.lives,0);assert.equal(n.over,true);assert.equal(shooterStep(n,idle,rng),n);
});
test('alien breach consumes a life and resets formation instead of losing every tick',()=>{
  const s=newShooter();const n=shooterStep({...s,enemies:[{...s.enemies[0],y:SHIP_Y-ENEMY_H}]},idle,rng);
  assert.equal(n.lives,2);assert.equal(n.wave,1);assert.equal(n.enemies.length,21);assert.equal(shooterStep(n,idle,rng).lives,2);
});
