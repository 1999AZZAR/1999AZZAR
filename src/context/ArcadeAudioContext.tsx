'use client';

import {createContext,useCallback,useContext,useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {ArcadeAudio,type Cue} from '@/lib/arcade-sfx';

const STORAGE='gg-arcade-sfx-v1';
type Sound={enabled:boolean;toggle:()=>void;play:(scope:string,cue:Cue)=>void;unlock:()=>void};
const Context=createContext<Sound>({enabled:false,toggle:()=>{},play:()=>{},unlock:()=>{}});

export function ArcadeAudioProvider({scope,children}:{scope:string;children:ReactNode}){
 const [enabled,setEnabled]=useState(true);
 const enabledRef=useRef(true),scopeRef=useRef(scope),engine=useRef<ArcadeAudio|null>(null);
 const getEngine=useCallback(()=>engine.current??(engine.current=new ArcadeAudio()),[]);
 useEffect(()=>{
   try{enabledRef.current=localStorage.getItem(STORAGE)!=='off';setEnabled(enabledRef.current);}catch{}
   const visibility=()=>{if(document.hidden)engine.current?.cancel();};
   const blur=()=>engine.current?.cancel();
   document.addEventListener('visibilitychange',visibility);window.addEventListener('blur',blur);
   return()=>{document.removeEventListener('visibilitychange',visibility);window.removeEventListener('blur',blur);engine.current?.close();engine.current=null;};
 },[]);
 useEffect(()=>{scopeRef.current=scope;engine.current?.cancel();},[scope]);
 const unlock=useCallback(()=>{if(enabledRef.current&&!document.hidden)getEngine().unlock();},[getEngine]);
 const play=useCallback((requested:string,cue:Cue)=>{if(enabledRef.current&&!document.hidden&&scopeRef.current===requested)engine.current?.play(cue);},[]);
 const toggle=useCallback(()=>{
   const next=!enabledRef.current;enabledRef.current=next;setEnabled(next);
   try{localStorage.setItem(STORAGE,next?'on':'off');}catch{}
   if(next){const audio=getEngine();audio.setMuted(false);audio.unlock();audio.play('resume');}
   else engine.current?.setMuted(true);
 },[getEngine]);
 const value=useMemo(()=>({enabled,toggle,play,unlock}),[enabled,toggle,play,unlock]);
 return <Context.Provider value={value}><div onClickCapture={unlock} onKeyDownCapture={unlock}>{children}</div></Context.Provider>;
}
export function useArcadeSfx(scope:string){
 const {play}=useContext(Context);
 return useCallback((cue:Cue)=>play(scope,cue),[play,scope]);
}
export function useArcadeSoundControl(){const {enabled,toggle}=useContext(Context);return {enabled,toggle};}
