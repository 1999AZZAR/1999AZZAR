'use client';

import { useState } from 'react';
import { Gamepad2, CircuitBoard, BookOpenCheck } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import EngineeringArcade from '@/components/ui/engineering-arcade';
import SignalDecoder from '@/components/ui/signal-decoder';
import EngineeringQuiz from '@/components/ui/engineering-quiz';

const modes=[
  {id:'routing', Icon:Gamepad2, en:'Network Routing', idLabel:'Jalur Jaringan', detail:{en:'4 levels',id:'4 level'}},
  {id:'signal', Icon:CircuitBoard, en:'Signal Decoder', idLabel:'Dekoder Sinyal', detail:{en:'6 challenges',id:'6 tantangan'}},
  {id:'quiz', Icon:BookOpenCheck, en:'Engineering Quiz', idLabel:'Kuis Engineering', detail:{en:'9 random questions',id:'9 soal acak'}},
] as const;
type Mode=typeof modes[number]['id'];

export default function EngineeringLab() {
  const {language}=useLanguage();
  const id=language==='id';
  const [mode,setMode]=useState<Mode>('routing');
  const [auto,setAuto]=useState(true);
  return <div className="space-y-3 md:space-y-7">
    <header>
      <div className="flex justify-between items-center gap-3"><span className="section-label">INTERACTIVE_LAB</span><span className="stamp">{id?'MAIN & BELAJAR':'PLAY & LEARN'}</span></div>
      <h1 className="heading-xl mt-3 !text-[clamp(2rem,5vw,3.8rem)]">Engineering Arcade</h1>
      <p className="text-sm-body max-w-2xl mt-2">{id?'Pilih tantangan, pelajari konsep sistem, dan eksplorasi proyek. Tanpa akun dan tanpa batas waktu.':'Choose a challenge, learn system concepts, and explore projects. No account, no time limit.'}</p>
    </header>
    <nav className="lab-modes" aria-label={id?'Pilih aktivitas':'Choose activity'}>
      {modes.map(({id:key,Icon,en,idLabel,detail})=><button type="button" key={key} aria-pressed={mode===key} aria-controls={'lab-'+key} onClick={()=>setMode(key)} className="lab-mode" data-active={mode===key}>
        <Icon size={21} strokeWidth={1.7}/><span className="min-w-0"><strong>{id?idLabel:en}</strong><small>{detail[language]}</small></span>
      </button>)}
    </nav>
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
      <span className="typewriter text-xs">{id ? 'Tantangan berbeda setiap ronde.' : 'New challenges every round.'}</span>
      <button type="button" className="btn-ghost !py-2 !px-3 text-xs" aria-pressed={auto} onClick={()=>setAuto(v=>!v)}>{id?'Lanjut otomatis':'Auto-next'}: {auto?'ON':'OFF'}</button>
    </div>
    <div id="lab-routing" hidden={mode!=='routing'}><EngineeringArcade auto={auto&&mode==='routing'}/></div>
    <div id="lab-signal" hidden={mode!=='signal'}><SignalDecoder auto={auto&&mode==='signal'}/></div>
    <div id="lab-quiz" hidden={mode!=='quiz'}><EngineeringQuiz auto={auto&&mode==='quiz'}/></div>
  </div>;
}
