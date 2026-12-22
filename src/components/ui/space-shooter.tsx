'use client';

import {useCallback,useEffect,useRef,useState,type KeyboardEvent,type PointerEvent} from 'react';
import {ArrowLeft,ArrowRight,Crosshair,Play,Pause,RotateCcw,Trophy} from 'lucide-react';
import {useLanguage} from '@/context/LanguageContext';
import {useArcadeSfx} from '@/context/ArcadeAudioContext';
import {shooterCue} from '@/lib/arcade-cues';
import {newShooter,shooterStep,positionShip,ARENA_W,ARENA_H,SHIP_Y,SHIP_W,SHOOTER_TICK_MS,type Shooter} from '@/lib/space-shooter';

type Phase = 'ready'|'playing'|'paused'|'over';
const copy = {
  en:{description:'Defend the archive from alien waves. Move your ship, charge through endless rounds and beat your best.', how:'Arrow keys or A/D to move; hold Space or FIRE to shoot. Drag the arena on touch to move and shoot together.', hint:'Esc: pause. Personal best stays on this device.', ready:'Ready for launch?', paused:'Paused', over:'GAME OVER', start:'Start', resume:'Resume', again:'Play again', pause:'Pause', reset:'Reset', left:'Left', right:'Right', fire:'Fire', wave:'WAVE', lives:'LIVES', score:'SCORE', best:'BEST', free:'FREE PLAY', heading:'HOW TO PLAY'},
  id:{description:'Lindungi arsip dari gelombang alien. Gerakkan kapal, lewati ronde tanpa batas dan pecahkan rekormu.', how:'Tombol arah atau A/D untuk bergerak; tahan Spasi atau TEMBAK. Geser jari di arena untuk bergerak dan menembak.', hint:'Esc: jeda. Rekor tersimpan di perangkat ini.', ready:'Siap meluncur?', paused:'Dijeda', over:'GAME SELESAI', start:'Mulai', resume:'Lanjut', again:'Main lagi', pause:'Jeda', reset:'Ulang', left:'Kiri', right:'Kanan', fire:'Tembak', wave:'RONDE', lives:'NYAWA', score:'SKOR', best:'REKOR', free:'MAIN GRATIS', heading:'CARA MAIN'},
};
const storage = 'gg-arcade-best-v1-shooter';

function useShooter(active:boolean) {
 const [state,setState]=useState(newShooter);
 const [phase,setPhase]=useState<Phase>('ready');
 const [best,setBest]=useState(0);
 const board=useRef<HTMLDivElement>(null);
 const move=useRef(0), aim=useRef<number|null>(null), heldFire=useRef(false), queuedFire=useRef(false), drag=useRef<number|null>(null);
 const play=useArcadeSfx('shooter'),previous=useRef(state);
 useEffect(()=>{const before=previous.current;previous.current=state;if(active&&phase==='playing'){const cue=shooterCue(before,state);if(cue)play(cue);}},[state,phase,active,play]);
 const clear=useCallback(()=>{move.current=0;aim.current=null;heldFire.current=false;queuedFire.current=false;drag.current=null;},[]);
 useEffect(()=>{try{setBest(Math.max(0,Number(localStorage.getItem(storage))||0));}catch{}},[]);
 useEffect(()=>{
   if(state.score>best){setBest(state.score);try{localStorage.setItem(storage,String(state.score));}catch{}}
   if(state.over){setPhase('over');clear();}
 },[state.score,state.over,best,clear]);
 useEffect(()=>{
   const pause=()=>{setPhase(p=>p==='playing'?'paused':p);clear();};
   if(!active)pause();
   const visibility=()=>{if(document.hidden)pause();};
   document.addEventListener('visibilitychange',visibility);window.addEventListener('blur',pause);
   return()=>{document.removeEventListener('visibilitychange',visibility);window.removeEventListener('blur',pause);};
 },[active,clear]);
 useEffect(()=>{
   if(!active||phase!=='playing')return;
   const interval=window.setInterval(()=>{
     const input={move:move.current,aim:aim.current,fire:heldFire.current||queuedFire.current||drag.current!==null};
     queuedFire.current=false;setState(prev=>shooterStep(prev,input));
   },SHOOTER_TICK_MS);
   return()=>window.clearInterval(interval);
 },[active,phase]);
 function reset(play=false){clear();setState(newShooter());setPhase(play?'playing':'ready');if(play)board.current?.focus({preventScroll:true});}
 function toggle(){if(phase==='playing'){play('pause');clear();setPhase('paused');}else if(phase==='ready'||phase==='over'){play('start');reset(true);}else{play('resume');setPhase('playing');board.current?.focus({preventScroll:true});}}
 function direction(value:number){if(phase!=='playing')return;aim.current=null;move.current=value;setState(s=>positionShip(s,s.shipX+value*5));}
 function shoot(){if(phase==='playing'){queuedFire.current=true;heldFire.current=true;}}
 function keyDown(e:KeyboardEvent<HTMLDivElement>){
   if(e.target!==e.currentTarget)return;
   if(e.key==='Escape'||(e.key===' '&&phase!=='playing')){e.preventDefault();if(!e.repeat)toggle();return;}
   if(e.key===' '){e.preventDefault();shoot();return;}
   if(e.key==='ArrowLeft'||e.key.toLowerCase()==='a'){e.preventDefault();if(!e.repeat)direction(-1);}
   if(e.key==='ArrowRight'||e.key.toLowerCase()==='d'){e.preventDefault();if(!e.repeat)direction(1);}
 }
 function keyUp(e:KeyboardEvent<HTMLDivElement>){const key=e.key.toLowerCase();if(key===' ')heldFire.current=false;if(key==='arrowleft'||key==='a'){if(move.current===-1)move.current=0;}if(key==='arrowright'||key==='d'){if(move.current===1)move.current=0;}}
 function updateAim(e:PointerEvent<SVGSVGElement>){const r=e.currentTarget.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*ARENA_W;aim.current=x;setState(s=>positionShip(s,x));}
 function pointerDown(e:PointerEvent<SVGSVGElement>){if(phase!=='playing'||drag.current!==null)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);drag.current=e.pointerId;queuedFire.current=true;updateAim(e);}
 function pointerMove(e:PointerEvent<SVGSVGElement>){if(drag.current===e.pointerId)updateAim(e);}
 function pointerEnd(e:PointerEvent<SVGSVGElement>){if(drag.current===e.pointerId){drag.current=null;aim.current=null;}}
 return {state,phase,best,board,toggle,reset:()=>{play('resume');reset();},direction,shoot,keyDown,keyUp,clear,pointerDown,pointerMove,pointerEnd,
   releaseDirection:(value:number)=>{if(move.current===value)move.current=0;},releaseFire:()=>{heldFire.current=false;}};
}

const stars=Array.from({length:38},(_,i)=><circle key={i} cx={(i*71+11)%320} cy={(i*43+5)%212} r={i%5===0?1.1:.55} fill="currentColor" opacity={i%5===0?.36:.18}/>);
function SpaceScene({state}:{state:Shooter}){
 return <>
   {stars}
   <path d="M8 207H312" stroke="currentColor" strokeDasharray="4 7" opacity=".2"/>
   {state.enemies.map(e=><g key={e.id} transform={`translate(${e.x} ${e.y})`} data-shooter-alien>
     <path d="M4 0H8V3H14V0H18V3H22V10H18V14H14V11H8V14H4V10H0V3H4Z" className={e.value===30?'retro-brick':'retro-body'}/>
     <path d="M5 5H8V8H5ZM14 5H17V8H14Z" className="shooter-eye"/>
   </g>)}
   {state.shots.map(b=><rect key={b.id} x={b.x-1.5} y={b.y} width="3" height="9" rx="1" className="retro-ball" data-shooter-shot/>)}
   {state.hostile.map(b=><rect key={b.id} x={b.x-2} y={b.y} width="4" height="6" className="shooter-hostile"/>)}
   <g transform={`translate(${state.shipX-SHIP_W/2} ${SHIP_Y})`} data-shooter-ship data-shield={state.shield>0}>
     {state.shield>0&&<rect x="-4" y="-4" width="32" height="24" rx="8" fill="none" stroke="currentColor" strokeDasharray="3 3"/>}
     <path d="M10 0H14V5H17V9H21V12H24V16H0V12H3V9H7V5H10Z" className="retro-head"/>
     <path d="M10 8H14V12H10Z" className="shooter-eye"/>
   </g>
 </>;
}

export default function SpaceShooter({active}:{active:boolean}){
 const {language}=useLanguage(), c=copy[language];
 const game=useShooter(active), {state,phase,best}=game;
 const playing=phase==='playing';
 const controls=[{name:c.left,Icon:ArrowLeft,down:()=>game.direction(-1),up:()=>game.releaseDirection(-1)},
   {name:c.fire,Icon:Crosshair,down:game.shoot,up:game.releaseFire},
   {name:c.right,Icon:ArrowRight,down:()=>game.direction(1),up:()=>game.releaseDirection(1)}];
 return <section className="card-surface p-4 sm:p-6 md:p-8 space-y-4" aria-label="Space Shooter" data-retro-mode="shooter">
   <header className="flex items-start justify-between gap-3"><div><span className="section-label">RETRO_04</span><h2 className="heading-md mt-2">Space Shooter</h2></div><span className="stamp">{c.free}</span></header>
   <p className="text-sm-body">{c.description}</p>
   <div className="retro-layout"><div className="retro-console">
     <div className="retro-hud"><span>{c.score} <b data-shooter-score>{state.score}</b></span><span><Trophy size={12}/> {c.best} <b>{best}</b></span><span>{c.lives} <b>{state.lives}</b></span><span>{c.wave} <b>{state.wave}</b></span></div>
     <div className="retro-board" data-retro-phase={phase} tabIndex={0} role="group" aria-label={language==='id'?'Arena Space Shooter':'Space Shooter arena'} ref={game.board} onKeyDown={game.keyDown} onKeyUp={game.keyUp} onBlur={game.clear}>
       <svg viewBox={`0 0 ${ARENA_W} ${ARENA_H}`} aria-hidden="true" className="retro-drag" onPointerDown={game.pointerDown} onPointerMove={game.pointerMove} onPointerUp={game.pointerEnd} onPointerCancel={game.pointerEnd} onLostPointerCapture={game.pointerEnd}><SpaceScene state={state}/></svg>
       {!playing&&<div className="retro-overlay"><span className="typewriter">{phase==='ready'?c.ready:phase==='paused'?c.paused:c.over}</span><button type="button" className="btn-primary !py-2 !px-4" onClick={game.toggle}><Play size={16}/>{phase==='ready'?c.start:phase==='paused'?c.resume:c.again}</button></div>}
     </div>
     <div className="retro-controls" role="group" aria-label={language==='id'?'Kontrol kapal':'Ship controls'}>{controls.map(({name,Icon,down,up})=><button key={name} type="button" className="arcade-control" disabled={!playing} aria-label={name} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);down();}} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up} onClick={e=>{if(e.detail===0){down();up();}}}><Icon size={22}/><span>{name}</span></button>)}</div>
   </div><aside className="retro-side"><span className="mono-meta">{c.heading}</span><p className="text-sm-body">{c.how}</p><p className="typewriter text-xs">{c.hint}</p>
     <div className="flex flex-wrap gap-2"><button type="button" className="btn-ghost !py-2 !px-3" disabled={phase==='ready'||phase==='over'} onClick={game.toggle}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?c.pause:c.resume}</button><button className="btn-ghost !py-2 !px-3" type="button" onClick={()=>game.reset()}><RotateCcw size={16}/> {c.reset}</button></div>
     <p role="status" className="text-sm font-medium text-accent">{phase==='over'?c.over:playing?`${c.wave} ${state.wave}`:''}</p>
   </aside></div>
 </section>;
}
