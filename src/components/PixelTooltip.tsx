import {useEffect,useLayoutEffect,useRef,useState} from 'react'

type Size={width:number,height:number}
export function placeTooltip(rect:Size & {left:number,top:number},tip:Size,viewport:Size){
 const center=rect.left+(rect.width-tip.width)/2,above=rect.top-tip.height-8
 const left=Math.max(8,Math.min(center,viewport.width-tip.width-8))
 const top=Math.max(8,Math.min(above<8?rect.top+rect.height+8:above,viewport.height-tip.height-8))
 return {left,top}
}
export function PixelTooltip(){
 const [target,setTarget]=useState<HTMLElement>(),tip=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const controller=new AbortController(),options={signal:controller.signal}
  const hide=()=>setTarget(undefined)
  function show(e:PointerEvent|FocusEvent){
   if('pointerType' in e&&e.pointerType==='touch')return
   if(e.type==='focusin'&&e.target instanceof Element&&!e.target.matches(':focus-visible'))return
   const el=e.target instanceof Element&&e.target.closest<HTMLElement>('[data-tip]')
   if(el&&el.dataset.tip)setTarget(el)
  }
  function leave(e:PointerEvent|FocusEvent){
   const el=e.target instanceof Element&&e.target.closest('[data-tip]')
   if(!el||e.relatedTarget instanceof Node&&el.contains(e.relatedTarget))return
   hide()
  }
  document.addEventListener('pointerover',show,options)
  document.addEventListener('pointerout',leave,options)
  document.addEventListener('focusin',show,options)
  document.addEventListener('focusout',leave,options)
  document.addEventListener('pointerdown',hide,options)
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()},options)
  window.addEventListener('scroll',hide,{...options,capture:true,passive:true})
  window.addEventListener('resize',hide,options)
  return ()=>controller.abort()
 },[])
 useLayoutEffect(()=>{
  if(!target||!tip.current)return
  const {left,top}=placeTooltip(target.getBoundingClientRect(),tip.current.getBoundingClientRect(),{width:document.documentElement.clientWidth,height:window.innerHeight})
  tip.current.style.left=left+'px';tip.current.style.top=top+'px'
 },[target])
 return target?<div ref={tip} role="tooltip" className="pixel-tip">{target.dataset.tip}</div>:null
}
