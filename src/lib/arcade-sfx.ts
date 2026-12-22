/** Short original synthesized 8-bit cues. No samples, music, or network requests. */
export type Cue = 'start'|'pause'|'resume'|'move'|'blocked'|'connect'|'correct'|'incorrect'|'turn'|'eat'|'wall'|'paddle'|'brick'|'point'|'fire'|'enemyFire'|'hit'|'life'|'wave'|'win'|'over';
type Note = { hz:number; end:number; offset:number; duration:number; gain:number; wave:OscillatorType };
const tone=(hz:number,end:number,duration:number,offset=0,wave:OscillatorType='square',gain=.16):Note=>({hz,end,offset,duration,gain,wave});
export const CUES:Record<Cue,readonly Note[]>={
 start:[tone(392,392,.075),tone(523,523,.075,.08),tone(784,784,.11,.16,'triangle',.22)],
 pause:[tone(392,196,.09,0,'triangle',.15)],
 resume:[tone(330,550,.11,0,'triangle',.17)],
 move:[tone(280,230,.032,0,'triangle',.13)],
 blocked:[tone(124,82,.08,0,'triangle',.18)],
 connect:[tone(440,440,.065),tone(660,660,.10,.07,'triangle',.22)],
 correct:[tone(523,523,.065),tone(659,659,.075,.07),tone(784,784,.12,.15,'triangle',.20)],
 incorrect:[tone(220,165,.11,0,'triangle',.19),tone(139,100,.08,.09,'triangle',.14)],
 turn:[tone(350,250,.035,0,'triangle',.11)],
 eat:[tone(520,780,.06),tone(890,1040,.07,.06,'triangle',.19)],
 wall:[tone(210,160,.037,0,'square',.12)],
 paddle:[tone(310,410,.055,0,'square',.16)],
 brick:[tone(740,560,.045),tone(450,650,.05,.04,'triangle',.16)],
 point:[tone(523,523,.07),tone(784,784,.10,.07)],
 fire:[tone(820,260,.075,0,'square',.13)],
 enemyFire:[tone(210,110,.065,0,'triangle',.10)],
 hit:[tone(175,90,.09,0,'sawtooth',.13),tone(400,180,.05,.04,'triangle',.14)],
 life:[tone(160,70,.18,0,'triangle',.23),tone(200,110,.10,.09,'square',.11)],
 wave:[tone(392,392,.07),tone(523,523,.07,.08),tone(659,659,.07,.16),tone(880,880,.17,.24,'triangle',.22)],
 win:[tone(523,523,.09),tone(659,659,.09,.10),tone(784,784,.09,.20),tone(1046,1046,.20,.30,'triangle',.22)],
 over:[tone(392,330,.10),tone(294,220,.12,.11),tone(165,82,.22,.24,'triangle',.22)],
};
const MAX_VOICES=12;
const MIN_GAP:Partial<Record<Cue,number>>={move:40,blocked:110,turn:65,wall:65,paddle:65,fire:100,enemyFire:160};
type Voice={osc:OscillatorNode;gain:GainNode};
type Pending={cue:Cue;at:number};
function browserContext():AudioContext|null {
 if(typeof window==='undefined')return null;
 const Constructor=window.AudioContext ?? (window as typeof window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
 return Constructor?new Constructor():null;
}

/** One context per arcade. Only unlock() may create/resume it, from a browser gesture. */
export class ArcadeAudio {
 private context:AudioContext|null=null;
 private master:GainNode|null=null;
 private voices=new Set<Voice>();
 private last=new Map<Cue,number>();
 private pending:Pending|null=null;
 private resuming=false;
 private muted=false;
 private createContext:()=>AudioContext|null;
 constructor(createContext:()=>AudioContext|null=browserContext){this.createContext=createContext;}
 setMuted(muted:boolean){this.muted=muted;if(muted)this.cancel();}
 unlock(){
   if(this.muted)return;
   try{
     if(!this.context||this.context.state==='closed'){
       this.context=this.createContext();
       if(!this.context)return;
       this.master=this.context.createGain();this.master.gain.value=.27;this.master.connect(this.context.destination);
     }
     const ctx=this.context;
     if(ctx.state==='running')return;
     // A later gesture may be the first browser-recognized activation; retry
     // resume rather than getting stuck behind a prior suspended promise.
     this.resuming=true;
     void ctx.resume().then(()=>{
       if(this.context!==ctx)return;
       const p=this.pending;this.pending=null;
       if(p&&performance.now()-p.at<=250)this.play(p.cue);
     }).catch(()=>{this.pending=null;}).finally(()=>{if(this.context===ctx)this.resuming=false;});
   }catch{this.resuming=false;}
 }
 play(cue:Cue){
   const ctx=this.context;
   if(this.muted||!ctx||!this.master)return;
   const now=performance.now();
   if(ctx.state!=='running'){if(this.resuming)this.pending={cue,at:now};return;}
   if(now-(this.last.get(cue)??-Infinity)<(MIN_GAP[cue]??75))return;
   const notes=CUES[cue];
   if(this.voices.size+notes.length>MAX_VOICES)return;
   this.last.set(cue,now);
   for(const note of notes)this.note(ctx,this.master,note);
 }
 private note(ctx:AudioContext,master:GainNode,n:Note){
   const at=ctx.currentTime+n.offset,end=at+n.duration;
   let voice:Voice|undefined;
   try{
     const osc=ctx.createOscillator(),gain=ctx.createGain(),v={osc,gain};voice=v;
     osc.type=n.wave;osc.frequency.setValueAtTime(n.hz,at);osc.frequency.exponentialRampToValueAtTime(n.end,end);
     gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(n.gain,at+Math.min(.008,n.duration/3));
     gain.gain.exponentialRampToValueAtTime(.0001,end);
     osc.connect(gain);gain.connect(master);
     this.voices.add(v);osc.onended=()=>this.drop(v);
     osc.start(at);osc.stop(end+.008);
   }catch{if(voice)this.drop(voice);/* Audio is optional on restricted devices. */}
 }
 private drop(v:Voice){
   if(!this.voices.delete(v))return;
   try{v.osc.disconnect();v.gain.disconnect();}catch{}
 }
 cancel(){
   this.pending=null;this.last.clear();
   for(const v of this.voices){try{v.osc.stop();}catch{}this.drop(v);}
 }
 close(){
   this.cancel();const ctx=this.context;this.context=null;this.master=null;this.resuming=false;
   if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{});
 }
}
