import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { request } from 'node:http';
import { levels, moveGame, newGame, isComplete } from '../src/lib/arcade.ts';
import { signalChallenges, engineeringQuestions, quizSessionSize } from '../src/lib/engineering-lab.ts';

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
  await page.getByRole('button',{name:'Right',exact:true}).click();
  await page.getByRole('button',{name:'Reset'}).click();
  assert.match(await page.locator('#arcade-status').innerText(),/0 moves/);
  // Signal side-game: incorrect attempt, solve all six, and verify state survives mode switches.
  await page.getByRole('button',{name:/Signal Decoder/}).click();
  const signal=page.locator('#lab-signal');
  await signal.locator('[data-signal-ready=true]').waitFor();
  await signal.getByRole('button',{name:'Check signal'}).click();
  await signal.locator('[data-signal-result="retry"]').waitFor();
  for (let i=0;i<signalChallenges.length;i++){
    const target=Number(await signal.locator('[data-signal-target]').innerText());
    const width=await signal.locator('[data-bit-weight]').count();
    for(let bit=0;bit<width;bit++){const weight=2**bit;if(target&weight)await signal.locator('[data-bit-weight="'+weight+'"]').click();}
    assert.equal(await signal.locator('[data-signal-value]').innerText(),String(target));
    await signal.getByRole('button',{name:'Check signal'}).click();
    await signal.locator('[data-signal-result="correct"]').waitFor();
    await signal.getByRole('button',{name:i===signalChallenges.length-1?'Play again':'Next challenge'}).click();
  }
  // Auto continuous signal: after a solved target, the next random target arrives without a click.
  await page.getByRole('button',{name:'Auto-next: OFF',exact:true}).click();
  const autoTarget=Number(await signal.locator('[data-signal-target]').innerText());
  for(let bit=0;bit<4;bit++){const weight=2**bit;if(autoTarget&weight)await signal.locator('[data-bit-weight="'+weight+'"]').click();}
  await signal.getByRole('button',{name:'Check signal'}).click();
  await page.waitForFunction(old=>Number(document.querySelector('[data-signal-target]')?.textContent)!==old,autoTarget,{timeout:6000});
  await page.getByRole('button',{name:'Auto-next: ON',exact:true}).click();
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
  assert.equal(await mp.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
  await mp.getByRole('button',{name:/Signal Decoder/}).tap();
  await mp.locator('[data-signal-ready=true]').waitFor();
  await mp.locator('[data-bit-weight="1"]').tap();
  assert.equal(await mp.locator('[data-signal-value]').innerText(),'1');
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
  await mp.goto(base+'/arcade#snake');
  const snake=mp.locator('#lab-snake');await snake.waitFor();
  await snake.getByRole('button',{name:'Start',exact:true}).tap();
  await snake.locator('[data-retro-phase=playing]').waitFor();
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
  console.log('PASS: retro deep links, snake touch, paddle touch, pause on mode switch, desktop keyboard and compact layout.');
  console.log('PASS: fixed desktop gaze and touch gaze, no second cursor, natural blink, randomized routing, immediate accessible keypad, reset, all 6 random binary challenges, 9-item quiz with auto-next, new deck, ID, reduced motion, touch and mobile layout.');
} finally {
  await browser?.close();
  child.kill('SIGTERM');
  if(child.exitCode===null)await once(child,'exit').catch(()=>{});
}
