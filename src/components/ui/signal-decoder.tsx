'use client';

import { useEffect, useState } from 'react';
import { Binary, Check, RotateCcw, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useAutoAdvance } from '@/hooks/use-auto-advance';
import { bitValue, signalChallenges, createSignalRound } from '@/lib/engineering-lab';

const words={
  en:{intro:'Set the bit switches to match the decimal target. Each active bit adds its displayed weight.',challenge:'Challenge',target:'TARGET',current:'CURRENT',switches:'Bit switches',check:'Check signal',reset:'Reset',next:'Next challenge',again:'Play again',correct:'Signal decoded!',low:'Too low. Turn on more weight.',high:'Too high. Turn off some weight.',hint:'Read from left to right. ON adds its weight; OFF adds zero.',total:'Decoded all six signals. Nice work!',bit:'Bit',autoNext:'Auto-next in'},
  id:{intro:'Atur sakelar bit hingga jumlahnya sesuai target desimal. Setiap bit aktif menambah bobot yang tertera.',challenge:'Tantangan',target:'TARGET',current:'SAAT INI',switches:'Sakelar bit',check:'Periksa sinyal',reset:'Ulang',next:'Tantangan berikutnya',again:'Main lagi',correct:'Sinyal berhasil didekode!',low:'Terlalu kecil. Aktifkan bobot tambahan.',high:'Terlalu besar. Nonaktifkan beberapa bobot.',hint:'Baca dari kiri ke kanan. ON menambah bobot; OFF bernilai nol.',total:'Keenam sinyal berhasil didekode. Mantap!',bit:'Bit',autoNext:'Lanjut otomatis dalam'},
};

function initialBits(width:number) { return Array<boolean>(width).fill(false); }

export default function SignalDecoder({auto}:{auto:boolean}) {
  const {language}=useLanguage();
  const t=words[language];
  const [session,setSession]=useState<{width:number;target:number}[]>(()=>[...signalChallenges]);
  const [index,setIndex]=useState(0);
  const [round,setRound]=useState(1);
  const [ready,setReady]=useState(false);
  const [bits,setBits]=useState(()=>initialBits(signalChallenges[0].width));
  const [checked,setChecked]=useState(false);
  useEffect(()=>{
    const generated=createSignalRound();
    setSession(generated);setBits(initialBits(generated[0].width));setReady(true);
  },[]);
  const challenge=session[index];
  const current=bitValue(bits);
  const won=checked && current===challenge.target;
  const last=index===session.length-1;
  const next=()=>{
    const n=(index+1)%session.length;
    if(n===0){
      const generated=createSignalRound();
      setSession(generated);setBits(initialBits(generated[0].width));setRound(v=>v+1);
    }else setBits(initialBits(session[n].width));
    setIndex(n);setChecked(false);
  };
  const {remaining,cancel}=useAutoAdvance(auto&&won&&ready,3,next);
  const reset=()=>{cancel();setBits(initialBits(challenge.width));setChecked(false);};
  const manualNext=()=>{cancel();next();};
  const toggle=(i:number)=>{setBits(previous=>previous.map((value,j)=>i===j?!value:value));setChecked(false);};
  const feedback=won?(last?t.total:t.correct):current<challenge.target?t.low:t.high;
  return <section className="card-surface p-4 sm:p-6 md:p-8 space-y-5" aria-labelledby="signal-title" data-signal-ready={ready}>
    <div className="flex items-start justify-between gap-3"><div><div className="section-label"><Binary size={15}/> DIGITAL_LOGIC</div><h2 id="signal-title" className="heading-md mt-2">Signal Decoder</h2></div><span className="stamp">R{round} · {t.challenge} {index+1}/6</span></div>
    <p className="text-sm-body">{t.intro}</p>
    <div className="grid grid-cols-2 gap-3">
      <div className="lab-readout"><span className="mono-meta">{t.target}</span><strong data-signal-target>{challenge.target}</strong><span className="typewriter">{challenge.width}-BIT</span></div>
      <div className="lab-readout"><span className="mono-meta">{t.current}</span><strong data-signal-value>{current}</strong><span className="typewriter">{bits.map(Number).join('')}</span></div>
    </div>
    <div className="lab-bit-row" role="group" aria-label={t.switches} style={{gridTemplateColumns:`repeat(${challenge.width}, minmax(0, 1fr))`}}>
      {bits.map((active,i)=>{
        const weight=2**(bits.length-i-1);
        return <button key={i} type="button" className="lab-bit" aria-label={t.bit+' '+weight} aria-pressed={active} disabled={won||!ready} data-bit-weight={weight} onClick={()=>toggle(i)}><span className="mono-meta">{weight}</span><strong>{active?1:0}</strong><small>{active?'ON':'OFF'}</small></button>;
      })}
    </div>
    <p className="text-xs text-text-2">{t.hint}</p>
    {checked && <div role="status" data-signal-result={won?'correct':'retry'} className="lab-feedback" data-correct={won}>{won&&<Check size={18}/>}<span>{feedback}</span></div>}
    {remaining!==null&&<p className="typewriter text-xs">{t.autoNext} {remaining}s</p>}
    <div className="flex flex-wrap gap-3"><button type="button" className="btn-ghost !py-3 !px-4" onClick={reset}><RotateCcw size={16}/>{t.reset}</button>{won?<button type="button" className="btn-primary !py-3 !px-4" onClick={manualNext}>{last?t.again:t.next}<ArrowRight size={16}/></button>:<button type="button" className="btn-primary !py-3 !px-4" disabled={!ready} onClick={()=>setChecked(true)}><Check size={16}/>{t.check}</button>}</div>
  </section>;
}
