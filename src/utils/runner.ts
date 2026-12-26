export const GAME_W=640,GAME_H=280,GROUND_Y=236,PLAYER_X=88,PLAYER_W=26,PLAYER_H=30
 type Pipe={id:number,x:number,w:number,h:number}
 type Block=Pipe & {y:number,hit:boolean,bump:number}
 type Particle={x:number,y:number,vx:number,vy:number,life:number,color:string,text?:string}
export type RunnerState={
 status:'idle'|'running'|'over'
 player:{y:number,vy:number,jumps:number,step:number}
 speed:number,distance:number,score:number,coins:number
 pipes:Pipe[],blocks:Block[],pickups:{id:number,x:number,y:number,taken:boolean}[],particles:Particle[]
 nextPipe:number,nextBlock:number,nextId:number
}
// 每个弹窗独占一局，输入和逐帧更新在主线程串行修改，不共享对象。
export function createRunner():RunnerState{
 return {status:'idle',player:{y:GROUND_Y-PLAYER_H,vy:0,jumps:0,step:0},speed:230,distance:0,score:0,coins:0,
  pipes:[{id:1,x:540,w:40,h:46}],blocks:[{id:2,x:316,y:136,w:32,h:32,hit:false,bump:0}],
  pickups:[220,260,300,494,560,626].map((x,i)=>({id:i+3,x,y:[196,175,196,161,131,161][i],taken:false})),
  particles:[],nextPipe:1090,nextBlock:810,nextId:9}
}
function burst(s:RunnerState,at:{x:number,y:number},gold:boolean){
 const color=gold?'#ffe465':'#fff1ce'
 for(let i=-2;i<=2;i++)s.particles.push({...at,vx:i*44-20,vy:-120+Math.abs(i)*33,life:0.32,color})
 if(gold)s.particles.push({...at,vx:0,vy:-115,life:0.56,color,text:'+1'})
}
export function jumpRunner(s:RunnerState):boolean{
 const p=s.player
 if(s.status==='over'||p.jumps>=2)return false
 s.status='running';p.vy=p.jumps?-460:-520;p.jumps++
 burst(s,{x:PLAYER_X+8,y:p.y+PLAYER_H},false)
 return true
}
function advance(s:RunnerState,dt:number){
 s.speed=Math.min(440,230+s.distance/70)
 const dx=s.speed*dt,previous=Math.floor(s.distance/12)
 s.distance+=dx;s.score+=Math.floor(s.distance/12)-previous
 s.nextBlock-=dx;s.nextPipe-=dx
 for(const group of [s.pipes,s.blocks,s.pickups])for(const obj of group)obj.x-=dx
 s.blocks=s.blocks.filter(b=>b.x>-32)
 s.pipes=s.pipes.filter(p=>p.x>-p.w)
 s.pickups=s.pickups.filter(c=>!c.taken&&c.x>-10)
 for(const b of s.blocks)b.bump=Math.max(0,b.bump-dt*5)
 for(const p of s.particles){
  p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt
  if(!p.text)p.vy+=440*dt
 }
 s.particles=s.particles.filter(p=>p.life>0)
}
function spawn(s:RunnerState,rand:()=>number){
 // 每两根水管之间只放一块砖，给顶砖后的下一跳留出助跑距离。
 if(s.nextBlock<=GAME_W){
  s.blocks.push({id:s.nextId++,x:s.nextBlock,y:GROUND_Y-76-Math.floor(rand()*33),w:32,h:32,hit:false,bump:0})
  s.nextBlock=Infinity
 }
 if(s.nextPipe>GAME_W+78)return
 const x=s.nextPipe,h=32+Math.floor(rand()*37)
 s.pipes.push({id:s.nextId++,x,w:40,h})
 for(let i=-1;i<=1;i++)s.pickups.push({id:s.nextId++,x:x+20+i*64,y:GROUND_Y-h-52+Math.abs(i)*26,taken:false})
 const gap=510+rand()*120+s.speed*0.25
 s.nextBlock=x+gap/2;s.nextPipe=x+gap
}
function overlaps({x,w}:Pipe,pad=0){return x+pad<PLAYER_X+PLAYER_W&&x+w-pad>PLAYER_X}
function land(p:RunnerState['player'],surface:number){p.y=surface-PLAYER_H;p.vy=0;p.jumps=0}
function collideBlock(s:RunnerState,b:Block,prev:number){
 const p=s.player,bottom=b.y+b.h
 if(!overlaps(b))return false
 if(p.vy>=0){
  if(prev+PLAYER_H<=b.y+8&&p.y+PLAYER_H>=b.y)land(p,b.y)
  return false
 }
 if(prev<bottom-6||p.y>bottom)return false
 p.y=bottom;p.vy=110
 if(b.hit)return false
 b.hit=true;b.bump=1;s.coins++;s.score+=10
 burst(s,{x:b.x+16,y:b.y-8},true)
 return true
}
function collect(s:RunnerState){
 let taken=false
 for(const c of s.pickups){
  if(Math.abs(c.x-PLAYER_X-PLAYER_W/2)>PLAYER_W/2+8)continue
  if(Math.abs(c.y-s.player.y-PLAYER_H/2)>PLAYER_H/2+9)continue
  c.taken=true;taken=true;s.coins++;s.score+=5
  burst(s,{x:c.x,y:c.y},true)
 }
 return taken
}
export function stepRunner(s:RunnerState,rawDt:number,rand=Math.random){
 const dt=Math.min(0.05,Math.max(0,rawDt))
 if(s.status!=='running'||!dt)return {coin:false,block:false,over:false}
 advance(s,dt);spawn(s,rand)
 const p=s.player,prev=p.y
 p.vy+=1500*dt;p.y+=p.vy*dt;p.step+=dt*12
 const block=s.blocks.some(b=>collideBlock(s,b,prev))
 if(p.y+PLAYER_H>=GROUND_Y)land(p,GROUND_Y)
 const coin=collect(s)
 const over=s.pipes.some(pipe=>overlaps(pipe,4)&&p.y+PLAYER_H>GROUND_Y-pipe.h+4)
 if(over)s.status='over'
 return {coin,block,over}
}
