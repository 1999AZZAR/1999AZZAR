'use client';

import { useRef, useState, useEffect, useCallback, type RefObject, type KeyboardEvent } from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bot, Check, Cpu, Database, Router, RotateCcw } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useAutoAdvance } from '@/hooks/use-auto-advance';
import { useArcadeSfx } from '@/context/ArcadeAudioContext';
import { levels, createRoutingRound, newGame, moveGame, isComplete, locate, type Direction, type Game, type Level } from '@/lib/arcade';

const labels = {
  en: { simulation: 'LOCAL SIMULATION', intro: 'Move the robot to node 01, node 02, then the server. Use the large, labeled direction buttons.', start:'Start playing', moves:'MOVES', board:'Game board, use arrow keys or WASD', map:'Map, rows 1 through 6. S start, A first node, B second node, G server, # wall, dot path.', instructions:'Keyboard: focus the board, then use arrow keys or WASD.', controls:'MOVE ROBOT', up:'Up', left:'Left', down:'Down', right:'Right', stages:['Connect node 01.','Connect node 02.','Reach the server.'], win:'Network connected.', autoNext:'Auto-next in', step:'moves.', robot:'Robot position', target:'Target', reset:'Reset', again:'Play again', next:'Next level', visit:'Visit project', disclaimer:'Conceptual illustration, not a connection to production services.' },
  id: { simulation:'SIMULASI LOKAL', intro:'Gerakkan robot ke node 01, node 02, lalu server. Gunakan tombol arah besar berlabel.', start:'Mulai bermain', moves:'LANGKAH', board:'Papan permainan, gunakan tombol arah atau WASD', map:'Peta, baris 1 sampai 6. S awal, A node pertama, B node kedua, G server, # tembok, titik jalan.', instructions:'Keyboard: fokus pada papan, lalu gunakan tombol arah atau WASD.', controls:'GERAKKAN ROBOT', up:'Atas', left:'Kiri', down:'Bawah', right:'Kanan', stages:['Hubungkan node 01.','Hubungkan node 02.','Capai server.'], win:'Jaringan tersambung.', autoNext:'Lanjut otomatis dalam', step:'langkah.', robot:'Posisi robot', target:'Target', reset:'Ulang', again:'Main lagi', next:'Level berikutnya', visit:'Buka proyek', disclaimer:'Ilustrasi konsep, bukan koneksi ke layanan produksi.' },
};
type Copy = typeof labels.en;
const keyboard: Record<string, Direction> = {ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right', w:'up', a:'left', s:'down', d:'right'};
const controls = [{key:'left',Icon:ArrowLeft}, {key:'up',Icon:ArrowUp}, {key:'down',Icon:ArrowDown}, {key:'right',Icon:ArrowRight}] as const;

function TileIcon({tile, player, linked}:{tile:string; player:boolean; linked:boolean}) {
  if (player) return <Bot size={23}/>;
  if (linked) return <Check size={20}/>;
  if (tile==='A') return <Cpu size={20}/>;
  if (tile==='B') return <Router size={20}/>;
  if (tile==='G') return <Database size={21}/>;
  return null;
}

function Tile({tile,x,y,game}:{tile:string; x:number; y:number; game:Game}) {
  const player=game.position[0]===x && game.position[1]===y;
  const linked=(tile==='A'&&game.linked>=1)||(tile==='B'&&game.linked>=2);
  const text:Record<string,string>={A:'01',B:'02',G:'SRV'};
  return <div aria-hidden="true" className="arcade-tile" data-tile={tile} data-player={player} data-linked={linked}>
    <TileIcon tile={tile} player={player} linked={linked}/>
    {!player && text[tile] && <span>{text[tile]}</span>}
  </div>;
}

function Board({level,game,copy,boardRef,move}:{level:Level; game:Game; copy:Copy; boardRef:RefObject<HTMLDivElement>; move:(direction:Direction)=>void}) {
  function onKeyDown(event:KeyboardEvent<HTMLDivElement>) {
    const direction=keyboard[event.key] ?? keyboard[event.key.toLowerCase()];
    if (!direction) return;
    event.preventDefault();
    move(direction);
  }
  return <>
    <div ref={boardRef} tabIndex={0} role="group" aria-label={copy.board} aria-describedby="arcade-instructions arcade-map arcade-status" className="arcade-board" onKeyDown={onKeyDown}>
      {level.board.flatMap((row,y)=>[...row].map((tile,x)=><Tile key={x+':'+y} tile={tile} x={x} y={y} game={game}/>))}
    </div>
    <p className="sr-only" id="arcade-map">{copy.map} {level.board.join('; ')}</p>
    <p className="sr-only sm:not-sr-only text-xs mt-2 text-text-2" id="arcade-instructions">{copy.instructions}</p>
  </>;
}

function DirectionControls({copy,won,move}:{copy:Copy;won:boolean;move:(d:Direction)=>void}) {
  return <div className="arcade-keypad" role="group" aria-label={copy.controls}>
    <span className="mono-meta block mb-2">{copy.controls}</span>
    <div className="arcade-controls">
      {controls.map(({key,Icon})=><button type="button" key={key} data-direction={key} disabled={won} aria-label={copy[key]} onClick={()=>move(key)} className="arcade-control"><Icon size={23}/><span>{copy[key]}</span></button>)}
    </div>
  </div>;
}

function RoutingActions({level,index,game,won,copy,reset,next,remaining}:{level:Level;index:number;game:Game;won:boolean;copy:Copy;reset:()=>void;next:()=>void;remaining:number|null}) {
  const message=won?copy.win:copy.stages[game.linked];
  const target=locate(level,['A','B','G'][game.linked]);
  return <div className="space-y-3 mt-3">
    <p id="arcade-status" role="status" className="text-sm font-medium text-accent">{message} {game.moves} {copy.step}<span className="sr-only"> {copy.robot} {game.position[0]+1}, {game.position[1]+1}. {copy.target} {target.map(v=>v+1).join(', ')}.</span></p>
    {remaining!==null&&<p className="typewriter text-xs">{copy.autoNext} {remaining}s</p>}
    <div className="flex flex-wrap gap-2"><button type="button" className="btn-ghost !py-3 !px-4" onClick={reset}><RotateCcw size={16}/> {copy.reset}</button>{won&&<button type="button" className="btn-primary !py-3 !px-4" onClick={next}>{index===levels.length-1?copy.again:copy.next} <ArrowRight size={16}/></button>}</div>
  </div>;
}

function ProjectPanel({level,index,game,won,copy,language}:{level:Level; index:number; game:Game; won:boolean; copy:Copy; language:'en'|'id'}) {
  const completed=won?3:game.linked;
  return <div className="border border-border rounded-md bg-paper/60 p-4 md:p-6 flex flex-col gap-4">
    <div><span className="mono-meta">PROJECT_{String(index+1).padStart(2,'0')}</span><h3 className="heading-md mt-2">{level.project}</h3><p className="text-sm-body mt-3">{level.description[language]}</p></div>
    <ol className="grid gap-2 text-sm font-mono">
      {['NODE 01','NODE 02','SERVER'].map((label,i)=><li key={label} className="flex items-center gap-2"><span className={i<completed?'text-accent':'text-text/50'}>{i<completed?'✓':'○'}</span>{label}</li>)}
    </ol>
    <a href={level.url} target="_blank" rel="noopener noreferrer" className="mono-meta inline-flex gap-2 items-center self-start">{copy.visit} <ArrowUpRight size={13}/></a>
    <p className="typewriter text-[0.65rem] text-text-2">{copy.disclaimer}</p>
  </div>;
}

export default function EngineeringArcade({auto}:{auto:boolean}) {
  const { language } = useLanguage();
  const copy=labels[language];
  const [session,setSession]=useState<Level[]>(()=>[...levels]);
  const [index,setIndex]=useState(0);
  const [round,setRound]=useState(1);
  const [ready,setReady]=useState(false);
  const [game,setGame]=useState(()=>newGame(levels[0]));
  const boardRef=useRef<HTMLDivElement>(null);
  const play=useArcadeSfx('routing');
  const gameRef=useRef(game);
  const commitGame=useCallback((value:Game)=>{gameRef.current=value;setGame(value);},[]);
  useEffect(()=>{
    const generated=createRoutingRound();
    setSession(generated);commitGame(newGame(generated[0]));setReady(true);
  },[commitGame]);
  const level=session[index];
  const won=isComplete(level,game);
  const move=(direction:Direction)=>{
    if(!ready||won)return;
    const previous=gameRef.current,nextGame=moveGame(level,previous,direction);
    if(nextGame===previous){play('blocked');return;}
    commitGame(nextGame);
    play(isComplete(level,nextGame)?'win':nextGame.linked>previous.linked?'connect':'move');
  };
  const next=()=>{
    const n=(index+1)%session.length;
    if(n===0){
      const generated=createRoutingRound();
      setSession(generated);commitGame(newGame(generated[0]));setRound(v=>v+1);
    }else commitGame(newGame(session[n]));
    setIndex(n);play('start');boardRef.current?.focus();
  };
  const {remaining,cancel}=useAutoAdvance(auto&&won&&ready,3,next);
  const reset=()=>{cancel();commitGame(newGame(level));play('resume');boardRef.current?.focus();};
  const manualNext=()=>{cancel();next();};
  return <section className="card-surface p-4 sm:p-6 md:p-8 space-y-4" aria-labelledby="arcade-title" id="engineering-arcade" data-routing-ready={ready}>
    <div className="flex flex-wrap justify-between items-center gap-2">
      <div><span className="section-label">SYSTEM_ROUTING</span><h2 className="heading-md mt-2" id="arcade-title">Network Routing</h2></div>
      <span className="stamp">{copy.simulation}</span>
    </div>
    <p className="text-sm-body">{copy.intro}</p>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
      <div className="arcade-playfield">
        <div className="flex justify-between items-center mono-meta mb-2"><span>LEVEL_{String(index+1).padStart(2,'0')} / 04</span><span>R{round} · {copy.moves} {game.moves}</span></div>
        <Board level={level} game={game} copy={copy} boardRef={boardRef} move={move}/>
        <DirectionControls copy={copy} won={won||!ready} move={move}/>
        <RoutingActions level={level} index={index} game={game} won={won} copy={copy} reset={reset} next={manualNext} remaining={remaining}/>
      </div>
      <ProjectPanel level={level} index={index} game={game} won={won} copy={copy} language={language}/>
    </div>
  </section>;
}
