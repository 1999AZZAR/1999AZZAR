'use client';

import { useEffect, type RefObject } from 'react';

export function useNaturalBlink(eyeGroup: RefObject<SVGGElement>) {
  useEffect(()=>{
    const eyes=eyeGroup.current;
    if(!eyes)return;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer:number|undefined;
    const reset=()=>{
      if(timer!==undefined)window.clearTimeout(timer);
      timer=undefined;
      eyes.setAttribute('data-blink','open');
    };
    const schedule=()=>{
      reset();
      if(reduced.matches||document.hidden)return;
      timer=window.setTimeout(()=>blink(Math.random()<.14),2800+Math.random()*4700);
    };
    const blink=(double:boolean)=>{
      if(document.hidden||reduced.matches){reset();return;}
      eyes.setAttribute('data-blink','closed');
      timer=window.setTimeout(()=>{
        eyes.setAttribute('data-blink','open');
        if(double)timer=window.setTimeout(()=>blink(false),190);
        else schedule();
      },110);
    };
    schedule();
    document.addEventListener('visibilitychange',schedule);
    reduced.addEventListener('change',schedule);
    return ()=>{
      reset();
      document.removeEventListener('visibilitychange',schedule);
      reduced.removeEventListener('change',schedule);
    };
  },[eyeGroup]);
}
