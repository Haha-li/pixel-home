import {useEffect,useState} from 'react'
﻿import {Icon} from './PixelArt'
import {playJump} from '../utils/sound'
export function GroundFooter({brandName,showTop}:{brandName:string,showTop:boolean}){
 const [scrolled,setScrolled]=useState(false)
 useEffect(()=>{
  if(!showTop)return
  const sync=()=>setScrolled(window.scrollY>280)
  sync()
  window.addEventListener('scroll',sync,{passive:true})
  return ()=>window.removeEventListener('scroll',sync)
 },[showTop])
 function backToTop(){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({top:0,behavior:reduced?'auto':'smooth'})
 }
 return <footer>
  <div className="wrap flex items-end gap-5">
   <span className="footer-pipe">
    <i className="piranha" aria-hidden="true"><Icon name="piranha" size={38}/></i>
    <Icon name="pipe" size={54}/>
   </span>
   <div className="patrol-track"><div className="hero-patrol">
    <button className="hero-idle" aria-label="探险家跳跃" onClick={e=>{playJump();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)e.currentTarget.animate([{translate:'0 0'},{translate:'0 -44px'},{translate:'0 0'}],440)}}><Icon name="hero" size={42}/></button>
   </div></div>
   <span className="lamp-glow"><Icon name="lamp" size={58}/></span><b className="text-5xl flag-wave">⚑</b></div>
  <div className="ground-bar">
   <span>© {new Date().getFullYear()} {brandName} · <a href="/admin">管理</a> · <a href="/rss.xml" target="_blank" rel="noreferrer">RSS</a></span>
  </div>
  {showTop&&scrolled&&<button className="back-top" aria-label="回到顶部" data-tip="回到顶部" onClick={backToTop}>
   <svg width="24" height="24" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true" shapeRendering="crispEdges"><path d="M1 0h10v1H1zM5 2h2v2h2v2h2v2H8V6H7v5H5V6H4v2H1V6h2V4h2z"/></svg>
  </button>}
 </footer>
}

