export type Direction = 'up'|'down'|'left'|'right';
export type Point = {x:number;y:number};
export type Snake = {body:Point[]; direction:Direction; food:Point|null; score:number; over:boolean; won:boolean};
const vectors:Record<Direction,Point>={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
export const COLS=16, ROWS=12, WIDTH=320, HEIGHT=240;
const same=(a:Point,b:Point)=>a.x===b.x&&a.y===b.y;
export function foodFor(body:Point[],random=Math.random):Point|null {
 const free:Point[]=[];
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(!body.some(p=>same(p,{x,y})))free.push({x,y});
 return free.length?free[Math.min(free.length-1,Math.floor(random()*free.length))]:null;
}
export function newSnake(random=Math.random):Snake{
 const body=[{x:5,y:6},{x:4,y:6},{x:3,y:6}];
 return {body,direction:'right',food:foodFor(body,random),score:0,over:false,won:false};
}
export function snakeStep(s:Snake,requested:Direction,random=Math.random):Snake{
 if(s.over)return s;
 const v=vectors[requested], old=vectors[s.direction];
 const dir=v.x===-old.x&&v.y===-old.y?s.direction:requested;
 const d=vectors[dir], head={x:s.body[0].x+d.x,y:s.body[0].y+d.y};
 const eat=s.food!==null&&same(head,s.food);
 if(head.x<0||head.y<0||head.x>=COLS||head.y>=ROWS||s.body.slice(0,eat?undefined:-1).some(p=>same(p,head)))return {...s,over:true};
 const body=[head,...(eat?s.body:s.body.slice(0,-1))];
 const food=eat?foodFor(body,random):s.food;
 return {...s,body,direction:dir,food,score:s.score+(eat?10:0),over:food===null,won:food===null};
}
export type PaddleMode='breakout'|'pong';
export type Brick={x:number;y:number;live:boolean};
export type Paddle={mode:PaddleMode;x:number;opponent:number;ball:Point;velocity:Point;bricks:Brick[];score:number;lives:number;round:number;over:boolean;won:boolean};
export const PADDLE_W=64, PADDLE_Y=222, BALL_R=4;
export const brickWidth=42,brickHeight=12;
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
function bricks(round:number):Brick[]{
 return Array.from({length:24},(_,i)=>({x:10+(i%6)*52,y:32+Math.floor(i/6)*19,live:!(round%3===2&&i%5===0)}));
}
export function newPaddle(mode:PaddleMode,random=Math.random):Paddle{
 return {mode,x:128,opponent:128,ball:{x:160,y:160},velocity:{x:random()<.5?-2:2,y:-3},bricks:mode==='breakout'?bricks(1):[],score:0,lives:3,round:1,over:false,won:false};
}
export function paddleStep(s:Paddle,input:number,aim:number|null,random=Math.random):Paddle{
 if(s.over)return s;
 const x=clamp(aim===null?s.x+input*5:aim-PADDLE_W/2,0,WIDTH-PADDLE_W);
 const opponent=clamp(s.opponent+clamp(s.ball.x-s.opponent-PADDLE_W/2,-2.4,2.4),0,WIDTH-PADDLE_W);
 let vx=s.velocity.x,vy=s.velocity.y,bx=s.ball.x+vx,by=s.ball.y+vy;
 let score=s.score,lives=s.lives,round=s.round,nextBricks=s.bricks,won=false,over=false;
 if(bx<BALL_R||bx>WIDTH-BALL_R){bx=clamp(bx,BALL_R,WIDTH-BALL_R);vx=-vx;}
 if(vy>0&&s.ball.y+BALL_R<=PADDLE_Y&&by+BALL_R>=PADDLE_Y&&bx>=x-BALL_R&&bx<=x+PADDLE_W+BALL_R){
   by=PADDLE_Y-BALL_R;vy=-Math.min(5,Math.abs(vy)+.04);vx=clamp((bx-x-PADDLE_W/2)/12,-4,4);if(Math.abs(vx)<.6)vx=.6;
 }
 if(s.mode==='pong'){
   if(vy<0&&s.ball.y-BALL_R>=19&&by-BALL_R<=19&&bx>=opponent-BALL_R&&bx<=opponent+PADDLE_W+BALL_R){by=19+BALL_R;vy=Math.min(5,Math.abs(vy)+.06);vx=clamp((bx-opponent-PADDLE_W/2)/12,-4,4);if(Math.abs(vx)<.6)vx=.6;}
   if(by<-BALL_R){score++;round++;won=score>=7;over=won;bx=160;by=160;vx=random()<.5?-2:2;vy=3;}
 }else{
   if(by<BALL_R){by=BALL_R;vy=Math.abs(vy);}
   const hit=s.bricks.findIndex(b=>b.live&&bx+BALL_R>=b.x&&bx-BALL_R<=b.x+brickWidth&&by+BALL_R>=b.y&&by-BALL_R<=b.y+brickHeight);
   if(hit>=0){nextBricks=s.bricks.map((b,i)=>i===hit?{...b,live:false}:b);score+=10;vy=-vy;by=s.ball.y;}
   if(nextBricks.every(b=>!b.live)){round++;nextBricks=bricks(round);bx=160;by=160;vx=random()<.5?-2:2;vy=-Math.min(5,3+round*.15);}
 }
 if(by>HEIGHT+BALL_R){lives--;over=lives===0;bx=160;by=160;vx=random()<.5?-2:2;vy=-3;}
 return {...s,x,opponent,ball:{x:bx,y:by},velocity:{x:vx,y:vy},bricks:nextBricks,score,lives,round,over,won};
}
