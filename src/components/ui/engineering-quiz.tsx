'use client';

import { useEffect, useState } from 'react';
import { BookOpenCheck, Check, X, RotateCcw, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useAutoAdvance } from '@/hooks/use-auto-advance';
import { useArcadeSfx } from '@/context/ArcadeAudioContext';
import { engineeringQuestions, createQuizSession, quizSessionSize, type Question } from '@/lib/engineering-lab';

const words={
  en:{intro:'Nine randomly selected practical questions covering embedded systems, APIs, data and production reliability. Get an explanation after each answer.',question:'Question',score:'Score',correct:'Correct!',incorrect:'Not quite.',next:'Next question',finish:'See results',again:'Try again',complete:'Quiz complete',learn:'Learning matters more than the score. Replay to reinforce the concepts.',answer:'Correct answer',autoNext:'Auto-next in'},
  id:{intro:'Sembilan pertanyaan acak tentang embedded system, API, data, dan keandalan production. Setiap jawaban disertai penjelasan.',question:'Pertanyaan',score:'Skor',correct:'Benar!',incorrect:'Belum tepat.',next:'Pertanyaan berikutnya',finish:'Lihat hasil',again:'Coba lagi',complete:'Kuis selesai',learn:'Pemahaman lebih penting daripada skor. Ulangi untuk memperkuat konsep.',answer:'Jawaban benar',autoNext:'Lanjut otomatis dalam'},
};

function QuizResult({score,total,t,reset}:{score:number;total:number;t:typeof words.en;reset:()=>void}) {
  return <div className="lab-readout items-center text-center">
    <span className="section-label">{t.complete}</span>
    <strong data-quiz-total>{score}/{total}</strong>
    <p className="text-sm-body">{t.learn}</p>
    <button type="button" onClick={reset} className="btn-primary mt-3"><RotateCcw size={16}/>{t.again}</button>
  </div>;
}

export default function EngineeringQuiz({auto}:{auto:boolean}) {
  const {language}=useLanguage();
  const t=words[language];
  const play=useArcadeSfx('quiz');
  const [session,setSession]=useState<Question[]>(()=>engineeringQuestions.slice(0,quizSessionSize));
  const [index,setIndex]=useState(0);
  const [selected,setSelected]=useState<number|null>(null);
  const [score,setScore]=useState(0);
  const [finished,setFinished]=useState(false);
  const [ready,setReady]=useState(false);
  useEffect(()=>{setSession(createQuizSession());setReady(true);},[]);
  const question=session[index];
  const last=index===session.length-1;
  const answered=selected!==null;
  const correct=selected===question.correct;
  const choose=(i:number)=>{if(answered||!ready)return;setSelected(i);if(i===question.correct){setScore(s=>s+1);play('correct');}else play('incorrect');};
  const next=()=>{if(last){setFinished(true);play('win');return;}setIndex(i=>i+1);setSelected(null);play('move');};
  const {remaining,cancel}=useAutoAdvance(auto&&answered&&!finished&&ready,5,next);
  const manualNext=()=>{cancel();next();};
  const reset=()=>{cancel();setSession(createQuizSession(session));setIndex(0);setSelected(null);setScore(0);setFinished(false);play('start');};
  return <section className="card-surface p-4 sm:p-6 md:p-8 space-y-5" aria-labelledby="quiz-title" data-quiz-ready={ready}>
    <div className="flex items-start justify-between gap-3"><div><span className="section-label"><BookOpenCheck size={15}/> KNOWLEDGE_CHECK</span><h2 id="quiz-title" className="heading-md mt-2">Engineering Quiz</h2></div><span className="stamp">{t.score} {score}/{session.length}</span></div>
    <p className="text-sm-body">{t.intro}</p>
    {finished ? <QuizResult score={score} total={session.length} t={t} reset={reset}/> :
      <div className="space-y-4">
        <div className="flex justify-between items-center mono-meta"><span>{t.question} {index+1}/{session.length}</span><span>{question.topic}</span></div>
        <progress className="lab-progress" aria-label={t.question} max={session.length} value={index+1}/>
        <h3 className="heading-md !text-[clamp(1.1rem,3vw,1.4rem)]" data-quiz-question>{question.question[language]}</h3>
        <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label={question.question[language]}>
          {question.options.map((option,i)=><button type="button" className="lab-answer" key={i} data-quiz-choice={i} data-answer={answered?(i===question.correct?'correct':i===selected?'wrong':'idle'):'idle'} disabled={answered||!ready} onClick={()=>choose(i)}><span className="lab-option-letter">{String.fromCharCode(65+i)}</span><span>{option[language]}</span>{answered&&i===question.correct&&<Check className="shrink-0 ml-auto" size={18}/>}</button>)}
        </div>
        {answered&&<div role="status" className="lab-feedback" data-correct={correct}>{correct?<Check className="shrink-0" size={18}/>:<X className="shrink-0" size={18}/>}<div><strong>{correct?t.correct:t.incorrect}</strong>{!correct&&<p className="text-sm mt-1">{t.answer}: {question.options[question.correct][language]}</p>}<p className="text-sm mt-1">{question.explanation[language]}</p></div></div>}
        {remaining!==null&&<p className="typewriter text-xs">{t.autoNext} {remaining}s</p>}
        <div className="flex gap-3 flex-wrap"><button type="button" className="btn-ghost !py-3 !px-4" onClick={reset}><RotateCcw size={16}/>{t.again}</button>{answered&&<button type="button" onClick={manualNext} className="btn-primary !py-3 !px-4">{last?t.finish:t.next}<ArrowRight size={16}/></button>}</div>
      </div>}
  </section>;
}
