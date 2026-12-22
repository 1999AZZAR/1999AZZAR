'use client';

import {useEffect,useRef,useState,type KeyboardEvent,type PointerEvent,type RefObject} from 'react';
import {ArrowLeft,ArrowRight,ArrowUp,ArrowDown,Play,Pause,RotateCcw,Trophy} from 'lucide-react';
import {useLanguage} from '@/context/LanguageContext';
import {useArcadeSfx} from '@/context/ArcadeAudioContext';
import {snakeCue,paddleCue} from '@/lib/arcade-cues';
import {newSnake,snakeStep,snakeTickMs,newPaddle,paddleStep,WIDTH,HEIGHT,COLS,ROWS,PADDLE_W,PADDLE_Y,brickWidth,brickHeight,type Direction,type Snake,type Paddle,type PaddleMode} from '@/lib/retro-arcade';

export type RetroMode='snake'|PaddleMode;
const names={snake:'Pixel Snake',breakout:'Brick Breaker',pong:'Pocket Pong'};
const descriptions={
 snake:{en:'Collect the dots, grow your snake, and avoid the edges and your own tail.',id:'Ambil titik, tumbuhkan ular, hindari dinding dan ekornya.'},
 breakout:{en:'Move the paddle to bounce the ball and clear wave after wave of bricks.',id:'Gerakkan papan, pantulkan bola, dan hancurkan semua bata tiap ronde.'},
 pong:{en:'Beat the computer: first to seven points, with three chances to miss.',id:'Lawan komputer: raih tujuh poin dengan tiga kesempatan gagal.'},
};
const arrows:Record<string,Direction>={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
const controls=[['left',ArrowLeft],['up',ArrowUp],['down',ArrowDown],['right',ArrowRight]] as const;
type Phase='ready'|'playing'|'paused'|'over';

type BoardProps={mode:RetroMode;state:Snake|Paddle;phase:Phase;id:boolean;board:RefObject<HTMLDivElement>;keyDown:(e:KeyboardEvent<HTMLDivElement>)=>void;keyUp:(e:KeyboardEvent<HTMLDivElement>)=>void;clear:()=>void;clearAim:()=>void;pointer:(e:PointerEvent<SVGSVGElement>)=>void;toggle:()=>void};
function RetroBoard({mode,state,phase,id,board,keyDown,keyUp,clear,clearAim,pointer,toggle}:BoardProps){
 const snake=mode==='snake',s=state as Snake,paddle=state as Paddle;
 const overlay=id?{ready:'Siap bermain?',playing:'',paused:'Dijeda',over:state.won?'MENANG!':'GAME SELESAI'}:{ready:'Ready to play?',playing:'',paused:'Paused',over:state.won?'YOU WIN!':'GAME OVER'};
 const actions=id?{ready:'Mulai',playing:'',paused:'Lanjut',over:'Main lagi'}:{ready:'Start',playing:'',paused:'Resume',over:'Play again'};
 return <div className="retro-board" tabIndex={0} role="group" aria-label={id?'Arena game, tombol arah dan spasi':'Game arena, arrow keys and space'} ref={board} onKeyDown={keyDown} onKeyUp={keyUp} onBlur={clear} data-retro-phase={phase}>
      <svg viewBox="0 0 320 240" aria-hidden="true" onPointerDown={e=>{if(!snake&&phase==='playing'){e.currentTarget.setPointerCapture(e.pointerId);pointer(e);}}} onPointerMove={e=>{if(e.pointerType==='mouse'||e.buttons)pointer(e);}} onPointerUp={clearAim} onPointerCancel={clearAim} className={snake?'':'retro-drag'}>
       <defs><pattern id={'grid-'+mode} width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="currentColor" strokeOpacity=".13"/></pattern></defs>
       <rect width="320" height="240" fill={'url(#grid-'+mode+')'}/>
       {snake?<>{s.food&&<rect x={s.food.x*20+4} y={s.food.y*20+4} width="12" height="12" rx="2" className="retro-ball"/>}{s.body.map((p,i)=><rect key={i} x={p.x*(WIDTH/COLS)+2} y={p.y*(HEIGHT/ROWS)+2} width="16" height="16" rx="2" className={i===0?'retro-head':'retro-body'} />)}</>:<>
       {mode==='breakout'?paddle.bricks.map((b,i)=>b.live&&<rect key={i} x={b.x} y={b.y} width={brickWidth} height={brickHeight} rx="2" className={'retro-brick retro-row-'+Math.floor(i/6)}/>):<><line x1="0" y1="120" x2="320" y2="120" stroke="currentColor" opacity=".35" strokeDasharray="5 6"/><rect x={paddle.opponent} y="12" width={PADDLE_W} height="7" rx="2" className="retro-body"/></>}
       <rect x={paddle.x} y={PADDLE_Y} width={PADDLE_W} height="8" rx="2" className="retro-head"/><circle cx={paddle.ball.x} cy={paddle.ball.y} r="4" className="retro-ball"/>
       </>}
      </svg>
      {phase!=='playing'&&<div className="retro-overlay"><span className="typewriter">{overlay[phase]}</span><button type="button" className="btn-primary !py-2 !px-4" onClick={toggle}><Play size={16}/>{actions[phase]}</button></div>}
     </div>;
}

function RetroControls({snake,id,phase,direction,release}:{snake:boolean;id:boolean;phase:Phase;direction:(d:Direction)=>void;release:()=>void}){
 const label=id?{left:'Kiri',right:'Kanan',up:'Atas',down:'Bawah'}:{left:'Left',right:'Right',up:'Up',down:'Down'};
 return <div className="retro-controls" role="group" aria-label={id?'Tombol arah':'Direction controls'}>
     {controls.filter(([d])=>snake||d==='left'||d==='right').map(([d,Icon])=><button type="button" className="arcade-control" key={d} disabled={phase!=='playing'} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);direction(d);}} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onClick={e=>{if(e.detail===0){direction(d);release();}}} aria-label={label[d]}><Icon size={22}/><span>{label[d]}</span></button>)}
     </div>;
}

type InputRef<T>={current:T};
function makeDirection(snake:boolean,phase:Phase,desired:InputRef<Direction>,held:InputRef<number>,aim:InputRef<number|null>,setState:(f:(s:Snake|Paddle)=>Snake|Paddle)=>void){
 return (d:Direction)=>{if(phase!=='playing')return;if(snake){desired.current=d;return;}if(d!=='left'&&d!=='right')return;aim.current=null;held.current=d==='left'?-1:1;const dx=held.current*5;setState(prev=>({...prev,x:Math.max(0,Math.min(WIDTH-PADDLE_W,(prev as Paddle).x+dx))} as Paddle));};
}

const sideLabels={
 en:{heading:'HOW TO PLAY',snake:'Use the direction buttons, arrow keys or WASD. The pace starts gently and increases as you eat.',paddle:'Drag on the arena, hold left/right, or use the keyboard.',hint:'Space: start/pause. Best scores stay on this device.',pause:'Pause',resume:'Resume',reset:'Reset',won:'You won!',lost:'Try beating your best.',round:'Round '},
 id:{heading:'CARA MAIN',snake:'Gunakan tombol arah atau WASD. Tempo awal santai, meningkat saat makan.',paddle:'Geser jari di arena, tahan tombol kiri/kanan, atau gunakan keyboard.',hint:'Spasi: mulai/jeda. Rekor tersimpan di perangkat ini.',pause:'Jeda',resume:'Lanjut',reset:'Ulang',won:'Ronde selesai!',lost:'Coba pecahkan rekormu.',round:'Ronde '},
};
function RetroSide({id,snake,phase,won,round,toggle,reset}:{id:boolean;snake:boolean;phase:Phase;won:boolean;round:number;toggle:()=>void;reset:()=>void}){
 const copy=sideLabels[id?'id':'en'];const playing=phase==='playing';
 const status=phase==='over'?copy[won?'won':'lost']:!snake&&playing?copy.round+round:'';
 return <aside className="retro-side">
   <span className="mono-meta">{copy.heading}</span>
   <p className="text-sm-body">{copy[snake?'snake':'paddle']}</p><p className="typewriter text-xs">{copy.hint}</p>
   <div className="flex flex-wrap gap-2"><button type="button" className="btn-ghost !py-2 !px-3" disabled={phase==='ready'||phase==='over'} onClick={toggle}>{playing?<Pause size={16}/>:<Play size={16}/>} {copy[playing?'pause':'resume']}</button>
   <button className="btn-ghost !py-2 !px-3" type="button" onClick={reset}><RotateCcw size={16}/> {copy.reset}</button></div>
   <p role="status" className="text-sm font-medium text-accent">{status}</p>
 </aside>;
}

function useRetroGame(mode:RetroMode,active:boolean){
 const [state,setState]=useState<Snake|Paddle>(()=>mode==='snake'?newSnake(()=>.4):newPaddle(mode,()=>.4));
 const [phase,setPhase]=useState<Phase>('ready');
 const [best,setBest]=useState(0);
 const board=useRef<HTMLDivElement>(null), desired=useRef<Direction>('right'), held=useRef(0), aim=useRef<number|null>(null);
 const storage='gg-arcade-best-v1-'+mode;
 const snake=mode==='snake', over=state.over;
 const tick=snake?snakeTickMs(state.score):20;
 const play=useArcadeSfx(mode), previous=useRef(state);
 useEffect(()=>{
   const before=previous.current;previous.current=state;
   if(!active||phase!=='playing')return;
   const cue=mode==='snake'?snakeCue(before as Snake,state as Snake):paddleCue(mode,before as Paddle,state as Paddle);
   if(cue)play(cue);
 },[state,mode,phase,active,play]);
 useEffect(()=>{try{setBest(Math.max(0,Number(localStorage.getItem(storage))||0));}catch{}},[storage]);
 useEffect(()=>{
   if(state.score>best){setBest(state.score);try{localStorage.setItem(storage,String(state.score));}catch{}}
   if(over){setPhase('over');held.current=0;aim.current=null;}
 },[state.score,best,over,storage]);
 useEffect(()=>{
   if(!active){setPhase(p=>p==='playing'?'paused':p);held.current=0;aim.current=null;}
   function visibility(){if(document.hidden){setPhase(p=>p==='playing'?'paused':p);held.current=0;aim.current=null;}}
   document.addEventListener('visibilitychange',visibility);return()=>document.removeEventListener('visibilitychange',visibility);
 },[active]);
 useEffect(()=>{
   if(!active||phase!=='playing')return;
   const interval=window.setInterval(()=>setState(s=>mode==='snake'?snakeStep(s as Snake,desired.current):paddleStep(s as Paddle,held.current,aim.current)),tick);
   return()=>window.clearInterval(interval);
 },[active,phase,mode,tick]);
 function reset(play=false){
   held.current=0;aim.current=null;desired.current='right';
   setState(mode==='snake'?newSnake():newPaddle(mode));setPhase(play?'playing':'ready');
   if(play)board.current?.focus({preventScroll:true});
 }
 function toggle(){if(phase==='playing'){play('pause');setPhase('paused');held.current=0;aim.current=null;}else if(phase==='ready'||phase==='over'){play('start');reset(true);}else{play('resume');setPhase('playing');board.current?.focus({preventScroll:true});}}
 const direction=makeDirection(snake,phase,desired,held,aim,setState);
 function keyDown(e:KeyboardEvent<HTMLDivElement>){
   if(e.target!==e.currentTarget)return;
   if(e.key===' '||e.key==='Escape'){e.preventDefault();if(!e.repeat)toggle();return;}
   const d=arrows[e.key]||arrows[e.key.toLowerCase()];
   if(d&&(snake||d==='left'||d==='right')){e.preventDefault();direction(d);}
 }
 function keyUp(e:KeyboardEvent<HTMLDivElement>){if(arrows[e.key]||arrows[e.key.toLowerCase()])held.current=0;}
 function pointer(e:PointerEvent<SVGSVGElement>){if(snake||phase!=='playing')return;const r=e.currentTarget.getBoundingClientRect();aim.current=(e.clientX-r.left)/r.width*WIDTH;if(e.type==='pointerdown'){const x=Math.max(0,Math.min(WIDTH-PADDLE_W,aim.current-PADDLE_W/2));setState(prev=>({...prev,x} as Paddle));}}
 return {state,phase,best,board,held,aim,toggle,reset:()=>{play('resume');reset();},direction,keyDown,keyUp,pointer,snake};
}

export default function RetroArcade({mode,active}:{mode:RetroMode;active:boolean}){
 const {language}=useLanguage(),id=language==='id';
 const {state,phase,best,board,held,aim,toggle,reset,direction,keyDown,keyUp,pointer,snake}=useRetroGame(mode,active);
 const won=state.won;
 const paddle=state as Paddle;
 return <section className="card-surface p-4 sm:p-6 md:p-8 space-y-4" aria-label={names[mode]} data-retro-mode={mode}>
   <header className="flex items-start justify-between gap-3"><div><span className="section-label">RETRO_0{mode==='snake'?1:mode==='breakout'?2:3}</span><h2 className="heading-md mt-2">{names[mode]}</h2></div><span className="stamp">{id?'MAIN GRATIS':'FREE PLAY'}</span></header>
   <p className="text-sm-body">{descriptions[mode][language]}</p>
   <div className="retro-layout">
    <div className="retro-console">
     <div className="retro-hud"><span>{id?'SKOR':'SCORE'} <b data-retro-score>{state.score}</b></span><span><Trophy size={12}/> {id?'REKOR':'BEST'} <b>{best}</b></span>{!snake&&<span>{id?'NYAWA':'LIVES'} <b>{paddle.lives}</b></span>}</div>
     <RetroBoard mode={mode} state={state} phase={phase} id={id} board={board} keyDown={keyDown} keyUp={keyUp} clear={()=>{held.current=0;aim.current=null;}} clearAim={()=>{aim.current=null;}} pointer={pointer} toggle={toggle}/>
     <RetroControls snake={snake} id={id} phase={phase} direction={direction} release={()=>{held.current=0;}}/>
    </div>
    <RetroSide id={id} snake={snake} phase={phase} won={won} round={paddle.round} toggle={toggle} reset={()=>reset()}/>
   </div>
 </section>;
}
