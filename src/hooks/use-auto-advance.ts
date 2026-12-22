'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export function useAutoAdvance(enabled: boolean, delaySeconds: number, advance: () => void) {
  const latest=useRef(advance);
  const timer=useRef<number | null>(null);
  const interval=useRef<number | null>(null);
  const [remaining,setRemaining]=useState<number|null>(null);
  useEffect(()=>{latest.current=advance;},[advance]);
  const cancel=useCallback(()=>{
    if(timer.current!==null)window.clearTimeout(timer.current);
    if(interval.current!==null)window.clearInterval(interval.current);
    timer.current=null;interval.current=null;setRemaining(null);
  },[]);
  useEffect(()=>{
    if(!enabled){cancel();return;}
    const start=()=>{
      cancel();
      if(document.hidden)return;
      const deadline=Date.now()+delaySeconds*1000;
      setRemaining(delaySeconds);
      interval.current=window.setInterval(()=>setRemaining(Math.max(1,Math.ceil((deadline-Date.now())/1000))),250);
      timer.current=window.setTimeout(()=>{cancel();latest.current();},delaySeconds*1000);
    };
    start();
    document.addEventListener('visibilitychange',start);
    return ()=>{document.removeEventListener('visibilitychange',start);cancel();};
  },[enabled,delaySeconds,cancel]);
  return {remaining,cancel};
}
