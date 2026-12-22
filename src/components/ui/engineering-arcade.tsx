'use client';

import { useRef, useState, type RefObject, type KeyboardEvent } from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bot, Check, Cpu, Database, Router, RotateCcw, Play } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { levels, newGame, moveGame, isComplete, locate, type Direction, type Game, type Level } from '@/lib/arcade';

const labels = {
  en: { simulation: 'LOCAL SIMULATION', intro: 'Guide the robot through a network. Link two nodes in sequence, then reach the server. Four levels introduce systems I have worked on.', start:'Start playing', moves:'MOVES', board:'Game board, use arrow keys or WASD', map:'Map, rows 1 through 6. S start, A first node, B second node, G server, # wall, dot path.', instructions:'Focus the board: arrows/WASD. Or use the controls below.', controls:'Direction controls', up:'Up', left:'Left', down:'Down', right:'Right', stages:['Connect node 01.','Connect node 02.','Reach the server.'], win:'Network connected.', step:'moves.', robot:'Robot position', target:'Target', reset:'Reset', again:'Play again', next:'Next level', visit:'Visit project', disclaimer:'Conceptual illustration, not a connection to production services.' },
  id: { simulation:'SIMULASI LOKAL', intro:'Pandulah robot melewati jalur jaringan. Hubungkan dua node secara berurutan, lalu capai server. Empat level memperkenalkan sistem yang saya kerjakan.', start:'Mulai bermain', moves:'LANGKAH', board:'Papan permainan, gunakan tombol arah atau WASD', map:'Peta, baris 1 sampai 6. S awal, A node pertama, B node kedua, G server, # tembok, titik jalan.', instructions:'Fokus pada papan: tombol arah/WASD. Atau gunakan kontrol di bawah.', controls:'Kontrol arah', up:'Atas', left:'Kiri', down:'Bawah', right:'Kanan', stages:['Hubungkan node 01.','Hubungkan node 02.','Capai server.'], win:'Jaringan tersambung.', step:'langkah.', robot:'Posisi robot', target:'Target', reset:'Ulang', again:'Main lagi', next:'Level berikutnya', visit:'Buka proyek', disclaimer:'Ilustrasi konsep, bukan koneksi ke layanan produksi.' },
};
type Copy = typeof labels.en;
const keyboard: Record<string, Direction> = {ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right', w:'up', a:'left', s:'down', d:'right'};
const controls = [{key:'up',Icon:ArrowUp}, {key:'left',Icon:ArrowLeft}, {key:'down',Icon:ArrowDown}, {key:'right',Icon:ArrowRight}] as const;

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
    <p className="text-xs mt-3 text-text-2" id="arcade-instructions">{copy.instructions}</p>
  </>;
}

function DirectionControls({copy,won,move}:{copy:Copy;won:boolean;move:(d:Direction)=>void}) {
  return <div className="arcade-controls mt-3" role="group" aria-label={copy.controls}>
    {controls.map(({key,Icon})=><button type="button" key={key} data-direction={key} disabled={won} aria-label={copy[key]} onClick={()=>move(key)} className="arcade-control"><Icon size={19}/></button>)}
  </div>;
}

function StatusPanel({level,index,game,won,copy,language,reset,next}:{level:Level; index:number; game:Game; won:boolean; copy:Copy; language:'en'|'id'; reset:()=>void; next:()=>void}) {
  const completed=won?3:game.linked;
  const message=won?copy.win:copy.stages[game.linked];
  const target=locate(level,['A','B','G'][game.linked]);
  return <div className="border border-border rounded-md bg-paper/60 p-5 md:p-6 flex flex-col gap-5">
    <div><span className="mono-meta">PROJECT_{String(index+1).padStart(2,'0')}</span><h3 className="heading-md mt-2">{level.project}</h3><p className="text-sm-body mt-3">{level.description[language]}</p></div>
    <ol className="grid gap-2 text-sm font-mono">
      {['NODE 01','NODE 02','SERVER'].map((label,i)=><li key={label} className="flex items-center gap-2"><span className={i<completed?'text-accent':'text-text/50'}>{i<completed?'✓':'○'}</span>{label}</li>)}
    </ol>
    <p id="arcade-status" role="status" className="text-sm font-medium text-accent">{message} {game.moves} {copy.step}<span className="sr-only"> {copy.robot} {game.position[0]+1}, {game.position[1]+1}. {copy.target} {target.map(v=>v+1).join(', ')}.</span></p>
    <div className="flex flex-wrap gap-2 mt-auto"><button type="button" className="btn-ghost !py-2 !px-3" onClick={reset}><RotateCcw size={14}/> {copy.reset}</button>{won&&<button type="button" className="btn-primary !py-2 !px-3" onClick={next}>{index===levels.length-1?copy.again:copy.next} <ArrowRight size={14}/></button>}</div>
    <a href={level.url} target="_blank" rel="noopener noreferrer" className="mono-meta inline-flex gap-2 items-center self-start">{copy.visit} <ArrowUpRight size={13}/></a>
    <p className="typewriter text-[0.65rem] text-text-2">{copy.disclaimer}</p>
  </div>;
}

export default function EngineeringArcade() {
  const { language } = useLanguage();
  const copy=labels[language];
  const [index,setIndex]=useState(0);
  const [game,setGame]=useState(()=>newGame(levels[0]));
  const [started,setStarted]=useState(false);
  const boardRef=useRef<HTMLDivElement>(null);
  const level=levels[index];
  const won=isComplete(level,game);
  const move=(direction:Direction)=>setGame(previous=>moveGame(level,previous,direction));
  const reset=()=>{setGame(newGame(level)); boardRef.current?.focus();};
  const next=()=>{const n=(index+1)%levels.length;setIndex(n);setGame(newGame(levels[n]));boardRef.current?.focus();};
  return <section className="card-surface p-6 md:p-9 space-y-6" aria-labelledby="arcade-title" id="engineering-arcade">
    <div className="flex flex-wrap justify-between items-start gap-4">
      <div><span className="section-label">INTERACTIVE_LAB / 01</span><h2 className="heading-lg mt-3" id="arcade-title">Engineering Arcade</h2></div>
      <span className="stamp">{copy.simulation}</span>
    </div>
    <p className="text-sm-body max-w-2xl">{copy.intro}</p>
    {!started ? <button type="button" className="btn-primary" onClick={()=>{setStarted(true);requestAnimationFrame(()=>boardRef.current?.focus());}}><Play size={15}/>{copy.start}</button> :
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
        <div>
          <div className="flex justify-between items-center mono-meta mb-3"><span>LEVEL_{String(index+1).padStart(2,'0')} / 04</span><span>{copy.moves} {game.moves}</span></div>
          <Board level={level} game={game} copy={copy} boardRef={boardRef} move={move}/>
          <DirectionControls copy={copy} won={won} move={move}/>
        </div>
        <StatusPanel level={level} index={index} game={game} won={won} copy={copy} language={language} reset={reset} next={next}/>
      </div>}
  </section>;
}
