import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { request } from 'node:http';
import { levels, moveGame, newGame, isComplete } from '../src/lib/arcade.ts';
import { engineeringQuestions, quizSessionSize } from '../src/lib/engineering-lab.ts';

const require=createRequire(import.meta.url);
const { chromium }=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const port=Number(process.env.ARCADE_TEST_PORT || 39184);
const base='http://127.0.0.1:'+port;
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port',String(port)],{stdio:'inherit'});
const directions=['up','down','left','right'];
const keys={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'};
function solution(level){
  const queue=[[newGame(level),[]]],seen=new Set();
  while(queue.length){
    const [state,path]=queue.shift();
    const key=state.position.join(',')+':'+state.linked;
    if(seen.has(key)) continue;
    seen.add(key);
    if(isComplete(level,state)) return path;
    for(const direction of directions){
      const next=moveGame(level,state,direction);
      if(next!==state)queue.push([next,[...path,direction]]);
    }
  }
  throw Error('No solution');
}
function installAudioProbe(){
  window.__arcadeAudio={starts:0,stops:0,running:0};
  const start=OscillatorNode.prototype.start,stop=OscillatorNode.prototype.stop;
  OscillatorNode.prototype.start=function(...args){window.__arcadeAudio.starts++;if(this.context.state==='running')window.__arcadeAudio.running++;return start.apply(this,args);};
  OscillatorNode.prototype.stop=function(...args){window.__arcadeAudio.stops++;return stop.apply(this,args);};
}
let browser;
try {
  for(let n=0;n<60;n++){
    if(child.exitCode!==null) throw Error('Local app exited');
    try{const r=await fetch(base);if(r.ok)break;}catch{}
    if(n===59)throw Error('Local app not ready');
    await new Promise(resolve=>setTimeout(resolve,500));
  }
  function requestHost(host) {
    return new Promise((resolve,reject)=>{
      const req=request({hostname:'127.0.0.1',port,path:'/arcade',headers:{Host:host}},res=>{res.resume();resolve({status:res.statusCode,location:res.headers.location});});
      req.on('error',reject);req.end();
    });
  }
  const canonical=await requestHost('azzar.netlify.app');
  assert.equal(canonical.status,301);
  assert.equal(new URL(canonical.location).hostname,'glassgallery.my.id');
  const preview=await requestHost('deploy-preview-24--azzar.netlify.app');
  assert.equal(preview.status,200);
  browser=await chromium.launch({headless:true,chromiumSandbox:true, executablePath:process.env.CHROMIUM_EXECUTABLE || undefined});
  const context=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'no-preference'});
  await context.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
  await context.addInitScript(installAudioProbe);
  const page=await context.newPage();
  await page.goto(base);
  const logo=page.locator('[data-brand-mark=navbar] [data-blotcat-logo]');
  const pupils=page.locator('[data-brand-mark=navbar] [data-blotcat-pupils]');
  await logo.waitFor();
  assert.equal(await page.getByRole('link',{name:'Azzar, home'}).count(),1);
  const fixed=await logo.boundingBox();
  assert.equal(await page.locator('[data-blotcat-logo]').count(),2,'same mascot in navbar and footer');
  const foot=page.locator('footer [data-brand-mark=footer] [data-blotcat-logo]');
  assert.equal(await foot.count(),1);
  assert.equal(await page.locator('footer').getByText('AB',{exact:true}).count(),0);
  assert.equal(await page.locator('footer').getByText('Azzar.',{exact:true}).count(),1);
  assert.equal(await page.locator('head link[rel=icon]').getAttribute('href'),'/blotcat.svg');
  assert.equal(await page.locator('head link[rel=apple-touch-icon]').getAttribute('href'),'/blotcat-180.png');
  const svgIcon=await fetch(base+'/blotcat.svg');assert.equal(svgIcon.status,200);assert.match(await svgIcon.text(),/Blotcat/);
  const pngIcon=await fetch(base+'/blotcat-180.png');assert.equal(pngIcon.status,200);const png=Buffer.from(await pngIcon.arrayBuffer());assert.equal(png.readUInt32BE(16),180);assert.equal(png.readUInt32BE(20),180);
  for(const route of ['/about','/projects','/arcade','/services','/contact','/privacy','/terms']){
    const res=await fetch(base+route);assert.equal(res.status,200);const doc=await res.text();assert.match(doc,/data-brand-mark="navbar"/);assert.match(doc,/data-brand-mark="footer"/);assert.doesNotMatch(doc,/>AB</);
  }
  await page.mouse.move(800,400);
  await page.waitForFunction(()=>parseFloat(document.querySelector('[data-blotcat-pupils]').getAttribute('transform').match(/translate\(([-.\d]+)/)[1])>0);
  const east=await pupils.getAttribute('transform');
  await page.mouse.move(5,5);
  await page.waitForFunction(()=>parseFloat(document.querySelector('[data-blotcat-pupils]').getAttribute('transform').match(/translate\(([-.\d]+)/)[1])<0);
  assert.notEqual(await pupils.getAttribute('transform'),east);
  assert.deepEqual(await logo.boundingBox(),fixed);
  assert.equal(await page.locator('.blotcat-follower, .blotcat-toggle').count(),0);
  const eyes=page.locator('[data-brand-mark=navbar] [data-blotcat-eyes]');
  await eyes.waitFor();
  await page.waitForFunction(()=>document.querySelector('[data-blotcat-eyes]')?.getAttribute('data-blink')==='closed',{},{timeout:9000});
  await page.waitForFunction(()=>document.querySelector('[data-blotcat-eyes]')?.getAttribute('data-blink')==='open');
  assert.deepEqual(await logo.boundingBox(),fixed);
  // Footer mascot is the same moving-eye SVG, not a second cursor or initials.
  await foot.scrollIntoViewIfNeeded();const footerFixed=await foot.boundingBox();
  await page.mouse.move(1000,footerFixed.y+12);
  await page.waitForFunction(()=>parseFloat(document.querySelector('footer [data-blotcat-pupils]').getAttribute('transform').match(/translate\(([-.\d]+)/)[1])>0);
  assert.deepEqual(await foot.boundingBox(),footerFixed);
  await page.waitForFunction(()=>document.querySelector('footer [data-blotcat-eyes]')?.getAttribute('data-blink')==='closed',{},{timeout:9000});
  await page.waitForFunction(()=>document.querySelector('footer [data-blotcat-eyes]')?.getAttribute('data-blink')==='open');
  await page.getByRole('link',{name:'Enter the lab'}).click();
  await page.waitForURL('**/arcade');
  await logo.waitFor();
  await page.locator('[data-routing-ready=true]').waitFor();
  assert.equal(await page.evaluate(()=>window.__arcadeAudio.starts),0,'arcade must not autoplay');
  await page.getByRole('button',{name:'Auto-next: ON',exact:true}).click();
  const board=page.getByRole('group',{name:'Game board, use arrow keys or WASD'});
  for(let i=0;i<levels.length;i++){
    assert.equal(await page.locator('.arcade-tile[data-player=true]').count(),1);
    const tiles=await page.locator('#lab-routing .arcade-tile').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('data-tile')));
    const actual={...levels[i],board:Array.from({length:6},(_,row)=>tiles.slice(row*6,row*6+6).join(''))};
    for(const direction of solution(actual))await board.press(keys[direction]);
    await page.getByText('Network connected.',{exact:false}).waitFor();
    await page.getByRole('button',{name:i===levels.length-1?'Play again':'Next level'}).click();
  }
  await page.waitForFunction(()=>window.__arcadeAudio.running>0);
  await page.getByRole('button',{name:'Right',exact:true}).click();
  await page.getByRole('button',{name:'Reset'}).click();
  assert.match(await page.locator('#arcade-status').innerText(),/0 moves/);
  // Space Shooter replaces Signal Decoder, preserving six choices and no auto-next toggle.
  assert.equal(await page.locator('.lab-mode').count(),6);
  assert.equal(await page.getByRole('button',{name:/Signal Decoder/}).count(),0);
  await page.getByRole('button',{name:/Space Shooter/}).click();
  const shooter=page.locator('#lab-shooter');
  assert.equal(await shooter.locator('[data-shooter-alien]').count(),21);
  assert.equal(await page.locator('.lab-autonext').isVisible(),false);
  await shooter.getByRole('button',{name:'Start',exact:true}).click();
  await shooter.locator('[data-retro-phase=playing]').waitFor();
  const shooterArena=shooter.getByRole('group',{name:'Space Shooter arena'});
  const ship=shooter.locator('[data-shooter-ship]');
  const oldShip=await ship.getAttribute('transform');
  await shooterArena.press('ArrowRight');
  assert.notEqual(await ship.getAttribute('transform'),oldShip);
  const beforeLaser=await page.evaluate(()=>window.__arcadeAudio.starts);
  await shooterArena.press('Space');
  await shooter.locator('[data-shooter-shot]').first().waitFor();
  await page.waitForFunction(n=>window.__arcadeAudio.starts>n,beforeLaser);
  await shooterArena.press('Escape');
  await shooter.locator('[data-retro-phase=paused]').waitFor();
  const pausedShip=await ship.getAttribute('transform');
  await page.getByRole('button',{name:/Network Routing/}).click();
  await page.getByRole('button',{name:/Space Shooter/}).click();
  await shooter.locator('[data-retro-phase=paused]').waitFor();
  assert.equal(await ship.getAttribute('transform'),pausedShip);
  await shooter.getByRole('button',{name:'Reset',exact:true}).click();
  await shooter.locator('[data-retro-phase=ready]').waitFor();
  assert.equal(await shooter.locator('[data-shooter-score]').textContent(),'0');
  // Quiz uses nine unique randomly selected bank questions; option order is shuffled.
  await page.getByRole('button',{name:/Engineering Quiz/}).click();
  const quiz=page.locator('#lab-quiz');
  await quiz.locator('[data-quiz-ready=true]').waitFor();
  const seen=new Set();
  for(let i=0;i<quizSessionSize;i++){
    const displayed=await quiz.locator('[data-quiz-question]').innerText();
    assert.ok(!seen.has(displayed));seen.add(displayed);
    const question=engineeringQuestions.find(q=>q.question.en===displayed);
    assert.ok(question,'question should come from the public quiz bank');
    const answer=question.options[question.correct].en;
    const choices=await quiz.locator('[data-quiz-choice]').allTextContents();
    const correct=choices.findIndex(text=>text.includes(answer));
    assert.ok(correct>=0);
    await quiz.locator('[data-quiz-choice="'+(i===0?(correct+1)%4:correct)+'"]').click();
    await quiz.locator('[data-answer="correct"]').waitFor();
    if(i===0){
      await page.getByRole('button',{name:/Network Routing/}).click();
      await page.getByRole('button',{name:/Engineering Quiz/}).click();
      assert.equal(await quiz.locator('[data-answer="wrong"]').count(),1);
      await page.getByRole('button',{name:'Auto-next: OFF',exact:true}).click();
      await page.waitForFunction(old=>document.querySelector('[data-quiz-question]')?.textContent!==old,displayed,{timeout:9000});
      await page.getByRole('button',{name:'Auto-next: ON',exact:true}).click();
    }else{
      await quiz.getByRole('button',{name:i===quizSessionSize-1?'See results':'Next question'}).click();
    }
  }
  assert.equal(await quiz.locator('[data-quiz-total]').innerText(),'8/9');
  await quiz.getByRole('button',{name:'Try again'}).click();
  assert.equal(await quiz.locator('[data-quiz-choice]').count(),4);
  assert.ok(!seen.has(await quiz.locator('[data-quiz-question]').innerText()));
  await page.evaluate(()=>localStorage.setItem('language','id'));
  await page.goto(base+'/arcade');
  await page.getByRole('button',{name:'Kanan',exact:true}).waitFor();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(base);
  await logo.waitFor();
  await page.mouse.move(800,400);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  assert.equal(await pupils.getAttribute('transform'),'translate(0 0)');
  assert.equal(await page.locator('[data-brand-mark=navbar] [data-blotcat-eyes]').getAttribute('data-blink'),'open');
  assert.equal(await page.locator('footer [data-blotcat-pupils]').getAttribute('transform'),'translate(0 0)');
  assert.equal(await page.locator('footer [data-blotcat-eyes]').getAttribute('data-blink'),'open');
  const mobile=await browser.newContext({viewport:{width:375,height:812},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await mobile.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
  await mobile.addInitScript(installAudioProbe);
  const mp=await mobile.newPage();
  await mp.goto(base+'/arcade');
  await mp.locator('[data-routing-ready=true]').waitFor();
  const rightKey=mp.getByRole('button',{name:'Right',exact:true});
  await rightKey.waitFor();
  const keyBox=await rightKey.boundingBox();
  assert.ok(keyBox.width>=44 && keyBox.height>=44, 'touch keypad must be easy to tap');
  console.log("Mobile keypad box",keyBox);
  assert.ok(keyBox.y+keyBox.height<=812, 'keypad should be visible in the first mobile viewport');
  const openRight=await mp.locator('.arcade-tile').nth(1).getAttribute('data-tile')!=='#';
  await (openRight?rightKey:mp.getByRole('button',{name:'Down',exact:true})).tap();
  assert.match(await mp.locator('#arcade-status').innerText(),/1 moves/);
  await mp.waitForFunction(()=>window.__arcadeAudio.running>0);
  assert.equal(await mp.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
  await mp.getByRole('button',{name:/Space Shooter/}).tap();
  const mobileShooter=mp.locator('#lab-shooter');
  await mobileShooter.getByRole('button',{name:'Start',exact:true}).tap();
  await mobileShooter.locator('[data-retro-phase=playing]').waitFor();
  const mobileShip=mobileShooter.locator('[data-shooter-ship]');
  const mobileStart=await mobileShip.getAttribute('transform');
  const left=mobileShooter.getByRole('button',{name:'Left',exact:true});
  assert.ok((await left.boundingBox()).height>=44);
  await left.tap();
  assert.notEqual(await mobileShip.getAttribute('transform'),mobileStart);
  const touchLaser=await mp.evaluate(()=>window.__arcadeAudio.starts);
  await mobileShooter.getByRole('button',{name:'Fire',exact:true}).tap();
  await mobileShooter.locator('[data-shooter-shot]').first().waitFor();
  await mp.waitForFunction(n=>window.__arcadeAudio.starts>n,touchLaser);
  const beforeAim=await mobileShip.getAttribute('transform');
  const spaceField=mobileShooter.locator('.retro-board svg');
  const spaceBox=await spaceField.boundingBox();
  await spaceField.tap({position:{x:spaceBox.width*0.8,y:spaceBox.height*0.8}});
  assert.notEqual(await mobileShip.getAttribute('transform'),beforeAim);
  assert.equal(await mp.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
  await mp.getByRole('button',{name:/Engineering Quiz/}).tap();
  await mp.locator('[data-quiz-ready=true]').waitFor();
  await mp.locator('[data-quiz-choice="1"]').tap();
  assert.equal(await mp.locator('[data-answer="correct"]').count(),1);
  await mp.goto(base);
  const mobileLogo=mp.locator('[data-brand-mark=navbar] [data-blotcat-logo]');
  const mobilePupils=mp.locator('[data-brand-mark=navbar] [data-blotcat-pupils]');
  await mobileLogo.waitFor();
  assert.equal(await mp.getByRole('link',{name:'Azzar, home'}).count(),1);
  const mobileWordmark=mp.getByRole('link',{name:'Azzar, home'}).getByText('Azzar.',{exact:true});
  assert.ok(await mobileWordmark.isVisible(),'mobile wordmark must stay visible');
  assert.equal(await mp.locator('footer [data-brand-mark=footer] [data-blotcat-logo]').count(),1);
  assert.equal(await mp.locator('footer').getByText('AB',{exact:true}).count(),0);
  await mp.setViewportSize({width:320,height:640});
  assert.ok(await mobileWordmark.isVisible(),'compact phone wordmark must stay visible');
  assert.equal(await mp.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
  await mp.setViewportSize({width:375,height:812});
  const mobileFixed=await mobileLogo.boundingBox();
  await mp.locator('h1').tap();
  await mp.waitForFunction(()=>document.querySelector('[data-blotcat-pupils]')?.getAttribute('transform')!=='translate(0 0)');
  assert.notEqual(await mobilePupils.getAttribute('transform'),'translate(0 0)');
  assert.deepEqual(await mobileLogo.boundingBox(),mobileFixed);
  assert.equal(await mp.locator('.blotcat-follower, .blotcat-toggle').count(),0);
  await mp.goto(base+'/arcade#signal');
  await mp.waitForURL('**/arcade#shooter');
  await mp.locator('#lab-shooter').waitFor();
  await mp.goto(base+'/arcade#snake');
  const snake=mp.locator('#lab-snake');await snake.waitFor();
  await mp.evaluate(()=>{const original=window.setInterval;window.__snakeTimers=[];window.setInterval=(fn,ms,...args)=>{window.__snakeTimers.push(ms);return original(fn,ms,...args)};});
  await snake.getByRole('button',{name:'Start',exact:true}).tap();
  await snake.locator('[data-retro-phase=playing]').waitFor();
  await mp.waitForFunction(()=>window.__snakeTimers.includes(275));
  await snake.getByRole('button',{name:'Up',exact:true}).tap();
  await mp.getByRole('button',{name:/Brick Breaker/}).tap();
  await snake.locator('[data-retro-phase=paused]').waitFor({state:'attached'});
  const breaker=mp.locator('#lab-breakout');await breaker.getByRole('button',{name:'Start',exact:true}).tap();
  await breaker.locator('[data-retro-phase=playing]').waitFor();
  const right=breaker.getByRole('button',{name:'Right',exact:true});assert.ok((await right.boundingBox()).height>=44);
  let paddle=breaker.locator('svg rect.retro-head');const x=Number(await paddle.getAttribute('x'));await right.tap();assert.ok(Number(await paddle.getAttribute('x'))>x);
  await breaker.getByRole('button',{name:'Pause',exact:true}).tap();await breaker.locator('[data-retro-phase=paused]').waitFor();
  await mp.getByRole('button',{name:/Pocket Pong/}).tap();const pong=mp.locator('#lab-pong');await pong.getByRole('button',{name:'Start',exact:true}).tap();await pong.locator('[data-retro-phase=playing]').waitFor();
  assert.ok(await mp.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
  await mp.setViewportSize({width:320,height:640});assert.ok(await mp.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
  await page.evaluate(()=>localStorage.setItem('language','en'));
  await page.goto(base+'/arcade#breakout');const desktopBreaker=page.locator('#lab-breakout');await desktopBreaker.getByRole('button',{name:'Start',exact:true}).click();
  const arena=desktopBreaker.getByRole('group',{name:'Game arena, arrow keys and space'});const dp=desktopBreaker.locator('svg rect.retro-head');const before=Number(await dp.getAttribute('x'));await arena.press('ArrowLeft');assert.ok(Number(await dp.getAttribute('x'))<before);await arena.press('Space');await desktopBreaker.locator('[data-retro-phase=paused]').waitFor();
  // Real Web Audio activation and global persistent mute, in an isolated context.
  const audioContext=await browser.newContext({viewport:{width:1000,height:800}});
  await audioContext.addInitScript(installAudioProbe);
  await audioContext.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
  const ap=await audioContext.newPage();
  await ap.goto(base+'/arcade#snake');
  const audioSnake=ap.locator('#lab-snake');
  await audioSnake.waitFor();
  const soundButton=ap.getByRole('button',{name:'Sound effects'});
  assert.equal(await soundButton.getAttribute('aria-pressed'),'true');
  assert.equal(await ap.evaluate(()=>window.__arcadeAudio.starts),0);
  await audioSnake.getByRole('button',{name:'Start',exact:true}).click();
  await ap.waitForFunction(()=>window.__arcadeAudio.running>0);
  await soundButton.click();
  await ap.locator('[data-arcade-sfx=off]').waitFor();
  const mutedCount=await ap.evaluate(()=>window.__arcadeAudio.starts);
  await audioSnake.getByRole('button',{name:'Reset',exact:true}).click();
  await audioSnake.getByRole('button',{name:'Start',exact:true}).click();
  await ap.waitForTimeout(350);
  assert.equal(await ap.evaluate(()=>window.__arcadeAudio.starts),mutedCount);
  await ap.reload();
  await ap.locator('[data-arcade-sfx=off]').waitFor();
  assert.equal(await ap.evaluate(()=>window.__arcadeAudio.starts),0);
  await audioSnake.getByRole('button',{name:'Start',exact:true}).click();
  await ap.waitForTimeout(300);
  assert.equal(await ap.evaluate(()=>window.__arcadeAudio.starts),0);
  await soundButton.click();
  await ap.locator('[data-arcade-sfx=on]').waitFor();
  await ap.waitForFunction(()=>window.__arcadeAudio.running>0);
  await audioContext.close();
  console.log('PASS: real Web Audio starts on desktop and touch actions; no autoplay; global mute stays off across reload and resumes on request.');
  console.log('PASS: retro deep links, snake touch, paddle touch, pause on mode switch, desktop keyboard and compact layout.');
  console.log('PASS: fixed desktop gaze and touch gaze, no second cursor, natural blink, randomized routing, immediate accessible keypad, reset, Space Shooter keyboard/touch, legacy hash, 9-item quiz with auto-next, new deck, ID, reduced motion, touch and mobile layout.');
} finally {
  await browser?.close();
  child.kill('SIGTERM');
  if(child.exitCode===null)await once(child,'exit').catch(()=>{});
}
