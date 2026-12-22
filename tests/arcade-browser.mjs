import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { request } from 'node:http';
import { levels, moveGame, newGame, isComplete } from '../src/lib/arcade.ts';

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
  const companion=page.getByRole('button',{name:'Blotcat companion'});
  await companion.waitFor();
  assert.equal(await companion.getAttribute('aria-pressed'),'true');
  await page.mouse.move(200,200);
  await page.waitForFunction(()=>document.querySelector('.blotcat-follower')?.style.opacity==='1' && document.querySelector('.blotcat-follower')?.style.transform.includes('translate3d'));
  const transform=await page.locator('.blotcat-follower').getAttribute('style');
  await page.mouse.move(600,250);
  await page.waitForFunction(old=>document.querySelector('.blotcat-follower')?.getAttribute('style')!==old,transform);
  await companion.click();
  assert.equal(await page.locator('.blotcat-follower').count(),0);
  await page.reload();
  await page.waitForFunction(()=>document.querySelector('.blotcat-toggle')?.getAttribute('aria-pressed')==='false');
  await companion.click();
  await page.getByRole('link',{name:'Enter the lab'}).click();
  await page.waitForURL('**/arcade');
  assert.equal(await page.locator('.blotcat-toggle').count(),0);
  await page.getByRole('button',{name:'Start playing'}).click();
  const board=page.getByRole('group',{name:'Game board, use arrow keys or WASD'});
  for(let i=0;i<levels.length;i++){
    assert.equal(await page.locator('.arcade-tile[data-player=true]').count(),1);
    for(const direction of solution(levels[i]))await board.press(keys[direction]);
    await page.getByText('Network connected.',{exact:false}).waitFor();
    await page.getByRole('button',{name:i===levels.length-1?'Play again':'Next level'}).click();
  }
  await page.getByRole('button',{name:'Right',exact:true}).click();
  await page.getByRole('button',{name:'Reset'}).click();
  assert.match(await page.locator('#arcade-status').innerText(),/0 moves/);
  await page.evaluate(()=>localStorage.setItem('language','id'));
  await page.reload();
  await page.getByRole('button',{name:'Mulai bermain'}).click();
  await page.getByRole('button',{name:'Kanan',exact:true}).waitFor();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(base);
  assert.equal(await page.locator('.blotcat-follower').count(),0);
  const mobile=await browser.newContext({viewport:{width:375,height:812},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await mobile.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
  const mp=await mobile.newPage();
  await mp.goto(base+'/arcade');
  await mp.getByRole('button',{name:'Start playing'}).click();
  await mp.getByRole('button',{name:'Right',exact:true}).tap();
  assert.match(await mp.locator('#arcade-status').innerText(),/1 moves/);
  assert.equal(await mp.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
  await mp.goto(base);
  assert.equal(await mp.locator('.blotcat-toggle').count(),0);
  console.log('PASS: desktop follower, toggle persistence, 4 levels, reset, ID, reduced motion, mobile controls and layout.');
} finally {
  await browser?.close();
  child.kill('SIGTERM');
  if(child.exitCode===null)await once(child,'exit').catch(()=>{});
}
