'use client';

import { useRef, useState } from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bot, Check, Cpu, Database, Router, RotateCcw, Play } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { levels, newGame, moveGame, isComplete, locate, type Direction } from '@/lib/arcade';

export default function EngineeringArcade() {
  const { language } = useLanguage();
  const id = language === 'id';
  const [index,setIndex] = useState(0);
  const [game,setGame] = useState(() => newGame(levels[0]));
  const [started,setStarted] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);
  const level = levels[index];
  const won = isComplete(level,game);
  const move = (direction: Direction) => setGame(previous => moveGame(level,previous,direction));
  const reset = () => {setGame(newGame(level)); boardRef.current?.focus();};
  const next = () => {const n = (index + 1) % levels.length; setIndex(n); setGame(newGame(levels[n])); boardRef.current?.focus();};
  const message = won
    ? (id ? 'Jaringan tersambung.' : 'Network connected.')
    : (id ? ['Hubungkan node 01.','Hubungkan node 02.','Capai server.'][game.linked] : ['Connect node 01.','Connect node 02.','Reach the server.'][game.linked]);
  const controls = [
    {key:'up',Icon:ArrowUp,label:id?'Atas':'Up'},
    {key:'left',Icon:ArrowLeft,label:id?'Kiri':'Left'},
    {key:'down',Icon:ArrowDown,label:id?'Bawah':'Down'},
    {key:'right',Icon:ArrowRight,label:id?'Kanan':'Right'},
  ] as const;
  return <section className="card-surface p-6 md:p-9 space-y-6" aria-labelledby="arcade-title" id="engineering-arcade">
    <div className="flex flex-wrap justify-between items-start gap-4">
      <div><span className="section-label">INTERACTIVE_LAB / 01</span><h2 className="heading-lg mt-3" id="arcade-title">Engineering Arcade</h2></div>
      <span className="stamp">{id?'SIMULASI LOKAL':'LOCAL SIMULATION'}</span>
    </div>
    <p className="text-sm-body max-w-2xl">{id?'Pandulah robot melewati jalur jaringan. Hubungkan dua node secara berurutan, lalu capai server. Empat level memperkenalkan sistem yang saya kerjakan.':'Guide the robot through a network. Link two nodes in sequence, then reach the server. Four levels introduce systems I have worked on.'}</p>
    {!started ? <button type="button" className="btn-primary" onClick={()=>{setStarted(true); requestAnimationFrame(()=>boardRef.current?.focus());}}><Play size={15}/>{id?'Mulai bermain':'Start playing'}</button> :
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
      <div>
        <div className="flex justify-between items-center mono-meta mb-3"><span>LEVEL_{String(index+1).padStart(2,'0')} / 04</span><span>{id?'LANGKAH':'MOVES'} {game.moves}</span></div>
        <div ref={boardRef} tabIndex={0} role="group" aria-label={id?'Papan permainan, gunakan tombol arah atau WASD':'Game board, use arrow keys or WASD'} aria-describedby="arcade-instructions arcade-map arcade-status" className="arcade-board" onKeyDown={event=>{
          const directions: Record<string,Direction>={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right'};
          const direction=directions[event.key] ?? directions[event.key.toLowerCase()];
          if (direction) {event.preventDefault();move(direction);}
        }}>
          {level.board.flatMap((row,y)=>[...row].map((tile,x)=>{
            const player=game.position[0]===x&&game.position[1]===y;
            const linked=(tile==='A'&&game.linked>=1)||(tile==='B'&&game.linked>=2);
            const icon=player?<Bot size={23}/>:tile==='A'||tile==='B'?linked?<Check size={20}/>:tile==='A'?<Cpu size={20}/>:<Router size={20}/>:tile==='G'?<Database size={21}/>:null;
            return <div key={x+':'+y} aria-hidden="true" className="arcade-tile" data-tile={tile} data-player={player} data-linked={linked}>{icon}{!player&&(tile==='A'||tile==='B')&&<span>{tile==='A'?'01':'02'}</span>}{!player&&tile==='G'&&<span>SRV</span>}</div>;
          }))}
        </div>
        <p className="sr-only" id="arcade-map">{id?'Peta, baris 1 sampai 6. S awal, A node pertama, B node kedua, G server, # tembok, titik jalan.':'Map, rows 1 through 6. S start, A first node, B second node, G server, # wall, dot path.'} {level.board.join('; ')}</p>
        <p className="text-xs mt-3 text-text-2" id="arcade-instructions">{id?'Fokus pada papan: tombol arah/WASD. Atau gunakan kontrol di bawah.':'Focus the board: arrows/WASD. Or use the controls below.'}</p>
        <div className="arcade-controls mt-3" role="group" aria-label={id?'Kontrol arah':'Direction controls'}>{controls.map(({key,Icon,label})=><button type="button" key={key} data-direction={key} disabled={won} aria-label={label} onClick={()=>move(key)} className="arcade-control"><Icon size={19}/></button>)}</div>
      </div>
      <div className="border border-border rounded-md bg-paper/60 p-5 md:p-6 flex flex-col gap-5">
        <div><span className="mono-meta">PROJECT_{String(index+1).padStart(2,'0')}</span><h3 className="heading-md mt-2">{level.project}</h3><p className="text-sm-body mt-3">{level.description[id?'id':'en']}</p></div>
        <ol className="grid gap-2 text-sm font-mono">{[1,2,3].map(step=><li key={step} className="flex items-center gap-2"><span className={step<=game.linked||(step===3&&won)?'text-accent':'text-text/50'}>{step<=game.linked||(step===3&&won)?'✓':'○'}</span>{step===3?(id?'SERVER':'SERVER'):(id?'NODE':'NODE')+' 0'+step}</li>)}</ol>
        <p id="arcade-status" role="status" className="text-sm font-medium text-accent">{message} {game.moves} {id?'langkah.':'moves.'}<span className="sr-only"> {id?'Posisi robot':'Robot position'} {game.position[0]+1}, {game.position[1]+1}. {id?'Target':'Target'} {locate(level,game.linked===0?'A':game.linked===1?'B':'G').map(v=>v+1).join(', ')}.</span></p>
        <div className="flex flex-wrap gap-2 mt-auto"><button type="button" className="btn-ghost !py-2 !px-3" onClick={reset}><RotateCcw size={14}/> {id?'Ulang':'Reset'}</button>{won&&<button type="button" className="btn-primary !py-2 !px-3" onClick={next}>{index===levels.length-1?(id?'Main lagi':'Play again'):(id?'Level berikutnya':'Next level')} <ArrowRight size={14}/></button>}</div>
        <a href={level.url} target="_blank" rel="noopener noreferrer" className="mono-meta inline-flex gap-2 items-center self-start">{id?'Buka proyek':'Visit project'} <ArrowUpRight size={13}/></a>
        <p className="typewriter text-[0.65rem] text-text-2">{id?'Ilustrasi konsep, bukan koneksi ke layanan produksi.':'Conceptual illustration, not a connection to production services.'}</p>
      </div>
    </div>}
  </section>;
}
