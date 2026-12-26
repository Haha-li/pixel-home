import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import type {ThemePeriod} from '../types'
import {createRunner,jumpRunner,stepRunner,togglePause,GAME_W,GAME_H,GROUND_Y,PLAYER_X,type RunnerState} from '../utils/runner'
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
function hero(c:Brush,p:RunnerState['player']){
 const stride=p.vy?1:Math.round(Math.sin(p.step))
 c.save();c.translate(PLAYER_X-3,Math.round(p.y)-2);c.scale(2,2)
 const dark=paint(c,'#272338')
 dark([4,0,8,2]);dark([3,2,11,9]);dark([1,5,2,6]);dark([3,11,9,2])
 dark([3-stride,13,4,3-Math.max(0,stride)]);dark([9+stride,13,3,3+Math.min(0,stride)])
 const hat=paint(c,'#fc924c')
 hat([4,2,8,2]);hat([2,4,12,2]);paint(c,'#ffe674')([7,2,3,2])
 paint(c,'#ffd69a')([5,6,8,4]);paint(c,'#272338')([7,6,1,2]);dark([11,6,1,2])
 paint(c,'#33cfc4')([3,10,9,2]);c.restore()
}
function enemies(c:Brush,s:RunnerState){
 for(const e of s.enemies){
  const step=Math.sin(s.distance/16)>0?2:-2
  c.save();c.translate(Math.round(e.x),e.y)
  if(e.dead){c.translate(0,e.h*0.75);c.scale(1,0.25)}
  if(e.kind==='bird')bird(c,step)
  else mushroom(c,step)
  c.restore()
 }
}
function mushroom(c:Brush,step:number){
 const dark=paint(c,ink),cap=paint(c,'#994659'),spots=paint(c,'#ffd28c')
 dark([4-step,18,7,6]);dark([15+step,18,7,6]);dark([3,6,20,15]);dark([0,7,26,6])
 cap([2,6,22,5]);cap([5,3,16,5]);cap([8,0,10,5]);spots([7,4,4,3]);spots([15,2,3,3]);spots([19,7,3,2])
 paint(c,'#5ad9ac')([5,18,16,2]);paint(c,'white')([6,12,4,4]);paint(c,'white')([15,12,4,4])
 dark([8,12,2,2]);dark([15,12,2,2])
}
function bird(c:Brush,step:number){
 const blue=paint(c,'#3654cc'),white=paint(c,'#e1fcff')
 paint(c,ink)([4,6,20,12]);blue([5,4,12,10]);blue([18,8,10,5]);white([7,14,13,4]);paint(c,ink)([7,7,3,4])
 paint(c,'#ffc14b')([0,10,7,4]);blue([14,6+step*2,10,8]);white([18,4+step*2,8,4])
}
function draw(c:Brush,s:RunnerState,period:ThemePeriod){
 landscape(c,s.distance,period);obstacles(c,s);enemies(c,s);hero(c,s.player)
 for(const p of s.particles){
  if(!p.text){paint(c,p.color)([p.x,p.y,4,4]);continue}
  c.font='bold 18px monospace';c.fillStyle=ink;c.fillText(p.text,p.x+1,p.y+2);c.fillStyle=p.color;c.fillText(p.text,p.x,p.y)
 }
}
export function PixelGame(props:Props){
 const [open,setOpen]=useState(false)
 return open?<Arcade {...props} close={()=>setOpen(false)}/>:<button className="game-fab" data-tip="HUHU RUN" aria-label="打开 HUHU RUN 像素跑酷" onClick={()=>setOpen(true)}>
  <svg aria-hidden="true" width="30" height="24" viewBox="0 0 20 16" shapeRendering="crispEdges"><path fill="currentColor" d="M3 2h14v2h2v4h1v6h-5v-2h-2v-2H7v2H5v2H0V8h1V4h2z"/><path fill="#fff5d2" d="M4 4h2v2h2v2H6v2H4V8H2V6h2z"/><path fill="#ffbd48" d="M12 7h2v2h-2zm3-3h2v2h-2z"/></svg>
 </button>
}
function Arcade(props:Props & {close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),canvas=useRef<HTMLCanvasElement>(null)
 const [game]=useState(createRunner),[sound,setSound]=useState(enabled)
 const [hud,show]=useState({score:0,coins:0,status:game.status})
 const initialBestRef=useRef(props.best),recordAt=useRef(0),overAt=useRef(0)
 const syncedCoinsRef=useRef(0),latest=useRef(props)
 useLayoutEffect(()=>{latest.current=props})
 // 每次只结算未同步部分；长局提前按接口上限分批提交。
 function settle(){
  const delta=game.coins-syncedCoinsRef.current
  if(delta>0){syncedCoinsRef.current=game.coins;latest.current.onEarnCoins(delta)}
  if(game.score>latest.current.best)latest.current.onBest(game.score)
 }
 function jump(){if(jumpRunner(game))playJump()}
 function pause(){
  if(!togglePause(game))return
  show({score:game.score,coins:game.coins,status:game.status})
  canvas.current?.focus({preventScroll:true})
 }
 function action(){
  if(game.status==='paused')return pause()
  if(game.status!=='over')return jump()
  if(performance.now()-overAt.current>=300)restart()
 }
 function restart(){
  initialBestRef.current=Math.max(game.score,latest.current.best);recordAt.current=0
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
  function autoPause(){
   if(game.status!=='running')return
   togglePause(game);show({score:game.score,coins:game.coins,status:game.status})
  }
  function visibility(){if(document.hidden)autoPause()}
  document.addEventListener('visibilitychange',visibility)
  window.addEventListener('blur',autoPause)
  function record(now:number){
   if(!initialBestRef.current||game.score<=initialBestRef.current)return
   if(!recordAt.current){recordAt.current=now;playPowerUp()}
   const elapsed=now-recordAt.current
   if(elapsed>=1800)return
   const brush=ctx!
   brush.save();brush.font='bold 22px monospace';brush.textAlign='center'
   brush.lineWidth=5;brush.strokeStyle=ink;brush.fillStyle='#ffdd54'
   const y=34+Math.round(10*Math.exp(-elapsed/200))
   brush.strokeText('NEW BEST!',GAME_W/2,y);brush.fillText('NEW BEST!',GAME_W/2,y);brush.restore()
  }
  function tick(now:number){
   const events=stepRunner(game,(now-last)/1000);last=now
   if(events.block||events.stomp)playPowerUp()
   if(events.coin)playCoin()
   if(events.over){overAt.current=performance.now();playPipe()}
   if(events.over||game.coins-syncedCoinsRef.current>=100)settle()
   if(score!==game.score||coins!==game.coins||status!==game.status){
    score=game.score;coins=game.coins;status=game.status;show({score,coins,status:game.status})
   }
   draw(ctx!,game,latest.current.period);record(now)
   frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
  return ()=>{
   document.removeEventListener('visibilitychange',visibility)
   window.removeEventListener('blur',autoPause)
   cancelAnimationFrame(frame);modal.close()
  }
 },[game])
 return <dialog ref={dialog} className="game-backdrop" aria-modal="true" aria-label="HUHU RUN 像素跑酷" onPointerDown={e=>{if(e.target===dialog.current)close()}} onCancel={e=>{e.preventDefault();close()}} onKeyDown={e=>{
  if(e.repeat){if(e.code==='Space'||e.code==='ArrowUp')e.preventDefault();return}
  if(e.code==='KeyP')return pause()
  if(e.code==='KeyR'&&game.status==='over'){restart();return}
  if(!['Space','ArrowUp','KeyW'].includes(e.code))return
  if(e.code==='Space'&&e.target instanceof HTMLButtonElement)return
  e.preventDefault();action()
 }}>
  <div className="game-modal">
   <div className="game-hud"><strong>HUHU RUN</strong><span>分数 {hud.score}</span><b>金币 ×{hud.coins}</b><span>最高 {Math.max(hud.score,props.best)}</span>
    <button disabled={hud.status==='idle'||hud.status==='over'} onClick={pause}>{hud.status==='paused'?'继续':'暂停'} · P</button>
    <button aria-pressed={sound} onClick={()=>{setSound(toggleSound());canvas.current?.focus()}}>音效 {sound?'开':'关'}</button>
    <button aria-label="关闭游戏" onClick={close}>×</button>
   </div>
   <div className="game-screen">
    <canvas ref={canvas} width={GAME_W} height={GAME_H} className="game-canvas" tabIndex={0} aria-label="HUHU RUN 像素跑酷，按空格跳跃，再按一次二段跳" onPointerDown={e=>{if(e.button===0)action()}}/>
    {hud.status==='idle'&&<div className="game-prompt"><strong>HUHU RUN</strong>点击或按空格出发</div>}
    {hud.status==='paused'&&<div className="game-prompt"><strong>已暂停</strong>按 P / 空格 / 点击继续</div>}
    {hud.status==='over'&&<div className="game-prompt"><strong>{hud.score>initialBestRef.current?'★ 新纪录！':''}本局 {hud.score} 分</strong><button onClick={action}>再来一局 · 空格 / R</button></div>}
   </div>
   <p>空格 / ↑ / W / 点击画面跳跃，连按可二段跳 · 躲开水管，踩怪 +20 分 · 顶 ? 砖、吃金币计入主页</p>
  </div>
 </dialog>
}
