import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import type {ThemePeriod} from '../types'
import {createRunner,jumpRunner,stepRunner,GAME_W,GAME_H,GROUND_Y,PLAYER_X,type RunnerState} from '../utils/runner'
import {enabled,toggleSound,playJump,playCoin,playPowerUp,playPipe} from '../utils/sound'

type Props={period:ThemePeriod,best:number,onBest:(score:number)=>void,onEarnCoins:(delta:number)=>void}
type Brush=CanvasRenderingContext2D
const sky={day:['#58bafa','#b9f1fc','#fff9df','#6cbaca','#348c91'],sunset:['#9556ae','#ffbe88','#ffdbaf','#b96b91','#714775'],night:['#192056','#555aa7','#8588c9','#484887','#292852']}
const ink='#271d3f'
function paint(c:Brush,color:string){
 c.fillStyle=color
 return (box:[number,number,number,number])=>c.fillRect(Math.round(box[0]),Math.round(box[1]),box[2],box[3])
}
function landscape(c:Brush,d:number,period:ThemePeriod){
 const [top,base,cloud,far,near]=sky[period]
 const gradient=c.createLinearGradient(0,0,0,GROUND_Y)
 gradient.addColorStop(0,top);gradient.addColorStop(1,base)
 c.fillStyle=gradient;c.fillRect(0,0,GAME_W,GAME_H)
 const light=paint(c,'#fff3b0')
 for(let y=-6;y<=6;y++){
  const r=Math.round(Math.sqrt(42-y*y))*4
  light([532-r,52+y*4,r*2,4])
 }
 if(period==='night')for(let i=1;i<45;i++)light([i*73%640,i*i*17%145,2,2])
 const puff=paint(c,cloud)
 for(let i=0;i<5;i++){
  const x=(i*165+824-d*0.12%825)%825-110,y=32+i*43%82
  puff([x,y,92,8]);puff([x+12,y-9,68,10]);puff([x+30,y-20,27,12])
 }
 for(const [i,color] of [far,near].entries()){
  const hill=paint(c,color),shift=d*(i?0.36:0.18)
  for(let x=-8;x<GAME_W+8;x+=8){
   const t=(x+shift)/42+i*3,h=8*Math.round(9-i*3+2*Math.sin(t)+2*Math.sin(t*0.54))
   hill([x-shift%8,GROUND_Y-h,8,h])
  }
 }
 paint(c,ink)([0,GROUND_Y,GAME_W,44])
 for(let i=0;i<2;i++)for(let x=-48;x<GAME_W+48;x+=40){
  const left=x+i*20-d%40,y=GROUND_Y+10+i*18
  paint(c,'#99475a')([left,y,38,16]);paint(c,'#e98056')([left,y,38,11]);paint(c,'#ffc16d')([left+2,y,22,2])
 }
 paint(c,'#31b88d')([0,GROUND_Y+2,640,6]);paint(c,'#c4f975')([0,GROUND_Y+2,640,3])
}
function obstacles(c:Brush,s:RunnerState){
 for(const {x,w,h} of s.pipes){
  const y=GROUND_Y-h
  paint(c,ink)([x+4,y,w-8,h]);paint(c,'#147567')([x+7,y,w-14,h]);paint(c,'#44d789')([x+8,y,17,h]);paint(c,'#b6ff98')([x+11,y,5,h])
  paint(c,ink)([x,y,w,16]);paint(c,'#26b785')([x+3,y+3,w-6,10]);paint(c,'#b6ff98')([x+4,y+3,w-10,3])
 }
 for(const b of s.blocks){
  const x=b.x,y=b.y-Math.round(8*Math.sin(b.bump*Math.PI))
  paint(c,ink)([x,y,32,32]);paint(c,b.hit?'#895669':'#ed832d')([x+2,y+2,28,28])
  paint(c,b.hit?'#b67b69':'#ffcf48')([x+3,y+3,25,23]);paint(c,b.hit?'#da9581':'#fff4a5')([x+3,y+3,25,3])
  c.font='bold 22px monospace';c.fillStyle=ink;c.fillText(b.hit?'·':'?',Math.round(x+9),y+23)
 }
 for(const coin of s.pickups){
  if(coin.taken)continue
  const {x,y}=coin,w=2+Math.round(5*Math.abs(Math.cos(s.distance/42+x/80)))
  paint(c,'#94461d')([x-w-2,y-8,w*2+4,16]);paint(c,'#ffb819')([x-w,y-9,w*2,17]);paint(c,'#fff793')([x-w,y-6,3,10])
 }
}
// 原创小狐狸信使，尾巴和脚步按奔跑节奏交替。
function fox(c:Brush,p:RunnerState['player']){
 const x=PLAYER_X,y=Math.round(p.y),stride=p.vy?3:Math.round(3*Math.sin(p.step))
 const dark=paint(c,ink),fur=paint(c,'#ff7a38'),white=paint(c,'#fff2cd')
 dark([x-13,y+13+stride,17,11]);fur([x-11,y+15+stride,14,7]);white([x-11,y+15+stride,5,7])
 dark([x+1,y+1,7,12]);dark([x+15,y,7,13]);dark([x,y+6,24,19]);dark([x+20,y+11,7,7])
 fur([x+3,y+4,3,7]);fur([x+17,y+3,3,7]);fur([x+2,y+8,20,15]);white([x+12,y+13,12,4]);dark([x+16,y+9,3,4])
 paint(c,'#23e0da')([x-4,y+17,27,4]);white([x+11,y+21,8,3]);dark([x+3-stride,y+24,7,6]);dark([x+15+stride,y+24,7,6])
}
function draw(c:Brush,s:RunnerState,period:ThemePeriod){
 landscape(c,s.distance,period);obstacles(c,s);fox(c,s.player)
 for(const p of s.particles){
  if(!p.text){paint(c,p.color)([p.x,p.y,4,4]);continue}
  c.font='bold 18px monospace';c.fillStyle=ink;c.fillText(p.text,p.x+1,p.y+2);c.fillStyle=p.color;c.fillText(p.text,p.x,p.y)
 }
}
export function PixelGame(props:Props){
 const [open,setOpen]=useState(false)
 return open?<Arcade {...props} close={()=>setOpen(false)}/>:<button className="game-fab" title="像素跑酷" aria-label="打开像素跑酷小游戏" onClick={()=>setOpen(true)}>
  <svg aria-hidden="true" width="30" height="24" viewBox="0 0 20 16" shapeRendering="crispEdges"><path fill="currentColor" d="M3 2h14v2h2v4h1v6h-5v-2h-2v-2H7v2H5v2H0V8h1V4h2z"/><path fill="#fff5d2" d="M4 4h2v2h2v2H6v2H4V8H2V6h2z"/><path fill="#ffbd48" d="M12 7h2v2h-2zm3-3h2v2h-2z"/></svg>
 </button>
}
function Arcade(props:Props & {close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),canvas=useRef<HTMLCanvasElement>(null)
 const [game]=useState(createRunner),[sound,setSound]=useState(enabled)
 const [hud,show]=useState({score:0,coins:0,status:game.status})
 const syncedCoinsRef=useRef(0),latest=useRef(props)
 useLayoutEffect(()=>{latest.current=props})
 // 每次只结算未同步部分；长局提前按接口上限分批提交。
 function settle(){
  const delta=game.coins-syncedCoinsRef.current
  if(delta>0){syncedCoinsRef.current=game.coins;latest.current.onEarnCoins(delta)}
  if(game.score>latest.current.best)latest.current.onBest(game.score)
 }
 function jump(){if(jumpRunner(game))playJump()}
 function restart(){
  settle();Object.assign(game,createRunner());syncedCoinsRef.current=0
  canvas.current?.focus();jump()
 }
 function close(){settle();dialog.current?.close();props.close()}
 useEffect(()=>{
  const modal=dialog.current,screen=canvas.current
  if(!modal||!screen)return
  modal.showModal();screen.focus()
  const ctx=screen.getContext('2d')
  if(!ctx)throw Error('浏览器无法启动像素画布')
  let frame=0,last=performance.now(),score=-1,coins=-1,status=''
  function tick(now:number){
   const events=stepRunner(game,(now-last)/1000);last=now
   if(events.block)playPowerUp()
   if(events.coin)playCoin()
   if(events.over)playPipe()
   if(events.over||game.coins-syncedCoinsRef.current>=100)settle()
   if(score!==game.score||coins!==game.coins||status!==game.status){
    score=game.score;coins=game.coins;status=game.status;show({score,coins,status:game.status})
   }
   draw(ctx!,game,latest.current.period)
   frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
  return ()=>{cancelAnimationFrame(frame);modal.close()}
 },[game])
 return <dialog ref={dialog} className="game-backdrop" aria-modal="true" aria-label="像素跑酷小游戏" onCancel={e=>{e.preventDefault();close()}} onKeyDown={e=>{
  if(e.code==='KeyR'&&game.status==='over'){restart();return}
  if(!['Space','ArrowUp','KeyW'].includes(e.code))return
  if(e.code==='Space'&&e.target instanceof HTMLButtonElement)return
  e.preventDefault();if(!e.repeat)jump()
 }}>
  <div className="game-modal">
   <div className="game-hud"><strong>PIXEL RUN</strong><span>分数 {hud.score}</span><b>金币 ×{hud.coins}</b><span>最高 {Math.max(hud.score,props.best)}</span>
    <button aria-pressed={sound} onClick={()=>{setSound(toggleSound());canvas.current?.focus()}}>音效 {sound?'开':'关'}</button>
    <button aria-label="关闭游戏" onClick={close}>×</button>
   </div>
   <div className="game-screen">
    <canvas ref={canvas} width={GAME_W} height={GAME_H} className="game-canvas" tabIndex={0} aria-label="小狐狸跑酷，按空格跳跃，再按一次二段跳" onPointerDown={e=>{if(e.button===0)jump()}}/>
    {hud.status==='idle'&&<div className="game-prompt"><strong>小狐快递</strong>点击或按空格出发</div>}
    {hud.status==='over'&&<div className="game-prompt"><strong>本局 {hud.score} 分</strong><button onClick={restart}>再来一局 · R</button></div>}
   </div>
   <p>空格 / ↑ / W / 点击画面跳跃，连按可二段跳 · 躲开水管，顶 ? 砖、吃金币计入主页</p>
  </div>
 </dialog>
}
