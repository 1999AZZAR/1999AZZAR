'use client';

import { useEffect, useState } from 'react';
import { Gamepad2, Rocket, BookOpenCheck, MoveRight, Grid3X3, CircleDot, Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import EngineeringArcade from '@/components/ui/engineering-arcade';
import SpaceShooter from '@/components/ui/space-shooter';
import EngineeringQuiz from '@/components/ui/engineering-quiz';
import RetroArcade from '@/components/ui/retro-arcade';
import { ArcadeAudioProvider,useArcadeSoundControl } from '@/context/ArcadeAudioContext';

const modes=[
  {id:'routing', Icon:Gamepad2, en:'Network Routing', idLabel:'Jalur Jaringan', detail:{en:'4 levels',id:'4 level'}},
  {id:'shooter', Icon:Rocket, en:'Space Shooter', idLabel:'Space Shooter', detail:{en:'Retro · waves',id:'Retro · ronde'}},
  {id:'quiz', Icon:BookOpenCheck, en:'Engineering Quiz', idLabel:'Kuis Engineering', detail:{en:'9 random questions',id:'9 soal acak'}},
  {id:'snake', Icon:MoveRight, en:'Pixel Snake', idLabel:'Pixel Snake', detail:{en:'Retro · endless',id:'Retro · tanpa batas'}},
  {id:'breakout', Icon:Grid3X3, en:'Brick Breaker', idLabel:'Brick Breaker', detail:{en:'Retro · waves',id:'Retro · ronde'}},
  {id:'pong', Icon:CircleDot, en:'Pocket Pong', idLabel:'Pocket Pong', detail:{en:'Retro · vs CPU',id:'Retro · vs CPU'}},
] as const;
type Mode=typeof modes[number]['id'];

function SoundControl({id}:{id:boolean}){
  const {enabled,toggle}=useArcadeSoundControl();
  return <button type="button" onClick={toggle} className="btn-ghost !py-2 !px-2 text-xs arcade-sfx-toggle" aria-label={id?'Efek suara':'Sound effects'} aria-pressed={enabled} data-arcade-sfx={enabled?'on':'off'}>{enabled?<Volume2 size={16}/>:<VolumeX size={16}/>} SFX: {enabled?'ON':'OFF'}</button>;
}

export default function EngineeringLab() {
  const {language}=useLanguage();
  const id=language==='id';
  const [mode,setMode]=useState<Mode>('routing');
  const [auto,setAuto]=useState(true);
  useEffect(()=>{const read=()=>{const hash=window.location.hash.slice(1);if(hash==='signal'){setMode('shooter');window.history.replaceState(null,'','#shooter');}else if(modes.some(m=>m.id===hash))setMode(hash as Mode);};read();window.addEventListener('hashchange',read);return()=>window.removeEventListener('hashchange',read);},[]);
  const select=(key:Mode)=>{setMode(key);window.history.replaceState(null,'','#'+key);};
  return <ArcadeAudioProvider scope={mode}><div className="space-y-3 md:space-y-7">
    <header>
      <div className="flex justify-between items-center gap-3"><span className="section-label">INTERACTIVE_LAB</span><SoundControl id={id}/></div>
      <h1 className="heading-xl mt-3 !text-[clamp(2rem,5vw,3.8rem)]">Engineering Arcade</h1>
      <p className="text-sm-body max-w-2xl mt-2">{id?'Enam permainan: dua tantangan engineering dan empat arcade retro. Main gratis, pecahkan rekor, tanpa akun.':'Six games: two engineering challenges and four retro arcade classics. Free to play, beat your best, no account.'}</p>
    </header>
    <nav className="lab-modes" aria-label={id?'Pilih aktivitas':'Choose activity'}>
      {modes.map(({id:key,Icon,en,idLabel,detail})=><button type="button" key={key} aria-pressed={mode===key} aria-controls={'lab-'+key} onClick={()=>select(key)} className="lab-mode" data-active={mode===key}>
        <Icon size={21} strokeWidth={1.7}/><span className="min-w-0"><strong>{id?idLabel:en}</strong><small>{detail[language]}</small></span>
      </button>)}
    </nav>
    <div className="lab-autonext flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2" hidden={mode!=='routing'&&mode!=='quiz'}>
      <span className="typewriter text-xs">{id ? 'Tantangan berbeda setiap ronde.' : 'New challenges every round.'}</span>
      <button type="button" className="btn-ghost !py-2 !px-3 text-xs" aria-pressed={auto} onClick={()=>setAuto(v=>!v)}>{id?'Lanjut otomatis':'Auto-next'}: {auto?'ON':'OFF'}</button>
    </div>
    <div id="lab-routing" hidden={mode!=='routing'}><EngineeringArcade auto={auto&&mode==='routing'}/></div>
    <div id="lab-shooter" hidden={mode!=='shooter'}><SpaceShooter active={mode==='shooter'}/></div>
    <div id="lab-quiz" hidden={mode!=='quiz'}><EngineeringQuiz auto={auto&&mode==='quiz'}/></div>
    {(['snake','breakout','pong'] as const).map(key=><div id={'lab-'+key} key={key} hidden={mode!==key}><RetroArcade mode={key} active={mode===key}/></div>)}
  </div></ArcadeAudioProvider>;
}
