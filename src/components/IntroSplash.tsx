import {useLayoutEffect,useRef,useState} from 'react'
import type {PageView,ThemePeriod} from '../types'
import {playCoin,playJump,playPipe} from '../utils/sound'

export const INTRO_KEY='world:intro'
export function shouldPlayIntro(page:PageView,seen:boolean,reducedMotion:boolean){return page==='home'&&!seen&&!reducedMotion}
export function pickIntroVariant(rand=Math.random){return rand()<0.5?'pipe':'wall'}

type Props={brandName:string,period:ThemePeriod,onDone:()=>void}
type Brush=CanvasRenderingContext2D
const ink='#272338',gold='#ffce42'
const skies={day:['#388df2','#b8f5ff','#fff9ea','#64c5bb','#278e81'],sunset:['#7951a1','#ffb665','#ffddb0','#b26381','#713d69'],night:['#131834','#484994','#7479b9','#393d74','#242451']}
const clamp=(v:number)=>Math.min(1,Math.max(0,v))
function ease(v:number){const n=clamp(v);return n*n*(3-2*n)}
function rect(c:Brush,color:string,[x,y,w,h]:number[]){
 c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
function hero(c:Brush,[x,y]:number[],stride:number){
 c.save();c.translate(Math.round(x)-24,Math.round(y)-48);c.scale(3,3)
 for(const box of [[4,0,8,2],[3,2,11,9],[1,5,2,6],[3,11,9,2],[3-stride,13,4,3-Math.max(0,stride)],[9+stride,13,3,3+Math.min(0,stride)]])rect(c,ink,box)
 rect(c,'#fc924c',[4,2,8,2]);rect(c,'#fc924c',[2,4,12,2]);rect(c,'#ffe674',[7,2,3,2])
 rect(c,'#ffd69a',[5,6,8,4]);rect(c,ink,[7,6,1,2]);rect(c,ink,[11,6,1,2]);rect(c,'#33cfc4',[3,10,9,2]);c.restore()
}
function brick(c:Brush,[x,y,w,h]:number[],i:number){
 rect(c,'#52273b',[x,y,w,h]);rect(c,i%3?'#b64c39':'#c95b39',[x+2,y+2,w-4,h-4])
 rect(c,'#fa9954',[x+2,y+2,w-5,3]);rect(c,'#e87646',[x+2,y+5,3,h-10]);rect(c,'#843041',[x+5,y+h-6,w-8,4])
}
function sparks(c:Brush,y:number,p:number){
 if(p<=0||p>=1)return
 const size=Math.ceil(3*(1-p))
 for(let i=0;i<14;i++){
  const a=i*Math.PI/7,x=c.canvas.width/2+Math.cos(a)*p*103,top=y+Math.sin(a)*p*58-p*26,color=i%2?gold:'white'
  rect(c,color,[x-size*2,top,size*4,size]);rect(c,color,[x,top-size*2,size,size*4])
 }
}
function sign(c:Brush,label:string,y:number){
 const m=c.canvas.width/2,w=Math.min(340,c.canvas.width-36)
 rect(c,'#151228',[m-w/2+4,y+4,w,44]);rect(c,ink,[m-w/2,y,w,44]);rect(c,gold,[m-w/2+4,y+4,w-8,2])
 c.textAlign='center';c.font='900 22px monospace';c.fillStyle='#fff3c8';c.fillText(label,m,y+31,w-26)
}
function terrain(c:Brush,t:number,period:ThemePeriod){
 const {width:w,height:h}=c.canvas,ground=Math.round(h*.82),[top,base,cloud,far,near]=skies[period]
 const gradient=c.createLinearGradient(0,0,0,ground)
 gradient.addColorStop(0,top);gradient.addColorStop(1,base);c.fillStyle=gradient;c.fillRect(0,0,w,ground)
 if(period==='night')for(let i=1;i<70;i++)rect(c,'#ffefb9',[i*137%w,i*i*11%ground,2,2])
 for(let x=-120,i=0;x<w;x+=165,i++){
  const y=48+i*49%(ground/2),left=x+90-t*24
  rect(c,cloud,[left,y,90,12]);rect(c,cloud,[left+14,y-10,60,10]);rect(c,cloud,[left+29,y-20,26,10])
 }
 for(const [j,color] of [far,near].entries())for(let x=0;x<w;x+=6){
  const height=6*Math.round(13-j*5+Math.sin(x/42+j*5+t)*3+Math.cos(x/25)*2)
  rect(c,color,[x,ground-height,6,height])
 }
 for(let y=ground;y<h;y+=24)for(let x=-48;x<w;x+=48)brick(c,[x+(y-ground)%48,y,48,24],x/48)
 rect(c,'#278662',[0,ground,w,10]);rect(c,'#b6f660',[0,ground,w,5]);return ground
}
function pipe(c:Brush,t:number,period:ThemePeriod){
 const ground=terrain(c,t,period),m=c.canvas.width/2,y=ground-90
 sign(c,'WARP  ·  01',18)
 const a=clamp((t-.56)/.66),x=t<.56?-22+(m-106)*t/.56:m-128+128*a
 hero(c,[x,ground-90*a-265*a*(1-a)+54*ease((t-1.28)/.36)],a>0?1:Math.round(Math.sin(t*29)))
 for(const [w,h] of [[82,90],[104,31]]){
  const l=m-w/2
  rect(c,ink,[l,y,w,h]);rect(c,'#097960',[l+4,y+4,w-8,h-8]);rect(c,'#22cb7c',[l+5,y+4,w*.66,h-8]);rect(c,'#b3fc78',[l+12,y+4,12,h-8]);rect(c,'#65ee87',[l+27,y+4,5,h-8])
 }
 sparks(c,y,(t-1.26)/.51)
 for(let x=0;x<m*2;x+=16){
  const amount=ease((t-1.6-.2*Math.abs(x-m)/m)/.3)
  c.clearRect(x,0,16,Math.ceil(c.canvas.height*amount))
 }
}
function impact(c:Brush,t:number,label:string){
 const m=c.canvas.width/2,y=Math.round(c.canvas.height*.44),p=(t-.66)/.61
 if(t<1.09){
  sign(c,label,y-105)
  hero(c,[m,y+48+115*(1-ease((t-.12)/.54))+c.canvas.height*ease((t-.66)/.43)],1)
  const top=y-48-13*Math.sin(Math.PI*clamp((t-.66)/.3))
  rect(c,ink,[m-24,top,48,48]);rect(c,'#e87925',[m-21,top+3,42,42]);rect(c,gold,[m-20,top+4,39,36]);rect(c,'#fff4a5',[m-20,top+4,39,4])
  c.fillStyle=ink;c.font='900 36px monospace';c.fillText('?',m,top+36)
 }
 if(p>0&&p<1){
  const w=2+Math.round(7*Math.abs(Math.cos(p*12))),cy=y-52-68*Math.sin(p*Math.PI)
  rect(c,'#a34a25',[m-w-2,cy-10,w*2+4,22]);rect(c,gold,[m-w,cy-11,w*2,20]);rect(c,'#fffbb0',[m-w,cy-7,3,12])
 }
 sparks(c,y-24,p)
}
function wall(c:Brush,t:number,label:string){
 const {width:w,height:h}=c.canvas,radius=Math.hypot(w/2+48,h*.56+28)
 for(let y=0;y<h;y+=28)for(let x=-48+y%56/28*24;x<w;x+=48){
  const dist=Math.hypot(x+24-w/2,y+14-h*.44)
  const p=clamp((t-.88-.82*dist/radius)/.4)
  if(p===1)continue
  c.save();c.translate(x+24,y+14+70*p*p);c.scale(1-p,1-p);brick(c,[-24,-14,48,28],Math.floor(x/48)+y/28);c.restore()
 }
 impact(c,t,label)
}
// 每次挂载只启动一个循环，首页时钟更新不重启动画。
export function IntroSplash(props:Props){
 const canvas=useRef<HTMLCanvasElement>(null),dialog=useRef<HTMLDialogElement>(null),latest=useRef(props)
 const [variant]=useState(()=>pickIntroVariant())
 useLayoutEffect(()=>{latest.current=props})
 useLayoutEffect(()=>{
  const el=canvas.current,modal=dialog.current,ctx=el?.getContext('2d')
  if(!el||!modal||!ctx){latest.current.onDone();return}
  modal.showModal()
  const start=performance.now(),isPipe=variant==='pipe'
  let frame=0,phase=0
  function resize(){
   const scale=Math.min(2,innerWidth/360,innerHeight/300)
   ctx!.canvas.width=Math.round(innerWidth/scale);ctx!.canvas.height=Math.round(innerHeight/scale)
  }
  function tick(now:number){
   const t=(now-start)/1000
   if(t>=2.1){latest.current.onDone();return}
   ctx!.clearRect(0,0,ctx!.canvas.width,ctx!.canvas.height)
   if(isPipe)pipe(ctx!,t,latest.current.period)
   else wall(ctx!,t,latest.current.brandName)
   frame=requestAnimationFrame(tick)
   if(!phase&&t>=(isPipe ? 0.56 : 0.12)){phase=1;playJump()}
   if(phase===1&&t>=(isPipe ? 1.28 : 0.66)){phase=2;isPipe?playPipe():playCoin()}
  }
  resize();tick(start);window.addEventListener('resize',resize)
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize);modal.close()}
 },[variant])
 return <dialog className="intro-splash" ref={dialog} aria-label="首页开场动画" onClick={props.onDone} onCancel={e=>{e.preventDefault();props.onDone()}} onKeyDown={e=>{
  if(['Escape','Space','Enter'].includes(e.code)){e.preventDefault();props.onDone()}
 }}><canvas aria-hidden="true" ref={canvas}/><button type="button" className="intro-skip">跳过 · Esc</button></dialog>
}
