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
// Forgiving start; accelerate only as the player collects food.
export function snakeTickMs(score:number):number {return Math.max(160,275-Math.floor(Math.max(0,score)/10)*8);}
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
function serve(s:Paddle,vy:number,random:()=>number):Paddle{
 return {...s,ball:{x:160,y:160},velocity:{x:random()<.5?-2:2,y:vy}};
}
function bounceVelocity(ballX:number,paddleX:number,speed:number):Point{
 const x=clamp((ballX-paddleX-PADDLE_W/2)/12,-4,4);
 return {x:Math.abs(x)<.6?.6:x,y:speed};
}
function insidePaddle(x:number,paddleX:number){return x>=paddleX-BALL_R&&x<=paddleX+PADDLE_W+BALL_R;}
function advanceBall(s:Paddle,x:number,opponent:number):Paddle{
 let vx=s.velocity.x,bx=s.ball.x+vx;
 if(bx<BALL_R||bx>WIDTH-BALL_R){bx=clamp(bx,BALL_R,WIDTH-BALL_R);vx=-vx;}
 const by=s.ball.y+s.velocity.y;
 return {...s,x,opponent,ball:{x:bx,y:by},velocity:{x:vx,y:s.velocity.y}};
}
function bouncePlayer(previous:Paddle,s:Paddle):Paddle{
 if(s.velocity.y<=0||previous.ball.y+BALL_R>PADDLE_Y||s.ball.y+BALL_R<PADDLE_Y||!insidePaddle(s.ball.x,s.x))return s;
 return {...s,ball:{x:s.ball.x,y:PADDLE_Y-BALL_R},velocity:bounceVelocity(s.ball.x,s.x,-Math.min(5,Math.abs(s.velocity.y)+.04))};
}
function pongRules(previous:Paddle,s:Paddle,random:()=>number):Paddle{
 if(s.velocity.y<0&&previous.ball.y-BALL_R>=19&&s.ball.y-BALL_R<=19&&insidePaddle(s.ball.x,s.opponent))return {...s,ball:{x:s.ball.x,y:19+BALL_R},velocity:bounceVelocity(s.ball.x,s.opponent,Math.min(5,Math.abs(s.velocity.y)+.06))};
 if(s.ball.y<-BALL_R){const score=s.score+1;return serve({...s,score,round:s.round+1,won:score>=7,over:score>=7},3,random);}
 return s;
}
function intersects(b:Brick,ball:Point){return b.live&&ball.x+BALL_R>=b.x&&ball.x-BALL_R<=b.x+brickWidth&&ball.y+BALL_R>=b.y&&ball.y-BALL_R<=b.y+brickHeight;}
function breakoutRules(previous:Paddle,s:Paddle,random:()=>number):Paddle{
 if(s.ball.y<BALL_R)s={...s,ball:{x:s.ball.x,y:BALL_R},velocity:{x:s.velocity.x,y:Math.abs(s.velocity.y)}};
 const hit=s.bricks.findIndex(b=>intersects(b,s.ball));
 if(hit>=0)s={...s,bricks:s.bricks.map((b,i)=>i===hit?{...b,live:false}:b),score:s.score+10,ball:{x:s.ball.x,y:previous.ball.y},velocity:{x:s.velocity.x,y:-s.velocity.y}};
 if(s.bricks.every(b=>!b.live)){const round=s.round+1;return serve({...s,round,bricks:bricks(round)},-Math.min(5,3+round*.15),random);}
 return s;
}
export function paddleStep(s:Paddle,input:number,aim:number|null,random=Math.random):Paddle{
 if(s.over)return s;
 const x=clamp(aim===null?s.x+input*5:aim-PADDLE_W/2,0,WIDTH-PADDLE_W);
 const opponent=clamp(s.opponent+clamp(s.ball.x-s.opponent-PADDLE_W/2,-2.4,2.4),0,WIDTH-PADDLE_W);
 const moved=bouncePlayer(s,advanceBall(s,x,opponent));
 const next=s.mode==='pong'?pongRules(s,moved,random):breakoutRules(s,moved,random);
 if(next.ball.y>HEIGHT+BALL_R){const lives=next.lives-1;return serve({...next,lives,over:lives===0},-3,random);}
 return next;
}
