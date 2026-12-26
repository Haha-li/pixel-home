import {useEffect,useRef,useState} from 'react'
﻿import {Icon} from './PixelArt'
import type {SiteSettings,PageView,ThemeMode,ThemePeriod} from '../types'
import {labels,nextThemeMode} from '../utils/theme'

export function TopHud(p:{settings:SiteSettings,go:(v:PageView)=>void,page:PageView,coins:number,mode:ThemeMode,period:ThemePeriod,change:(v:ThemeMode)=>void}){
 const pages=p.settings.navLabels
 const [menuOpen,setOpen]=useState(false)
 const bar=useRef<HTMLElement>(null),trigger=useRef<HTMLButtonElement>(null)
 useEffect(()=>{
  if(!menuOpen)return
  function outside(e:Event){if(!bar.current?.contains(e.target as Node))setOpen(false)}
  function escape(e:KeyboardEvent){if(e.key==='Escape'){setOpen(false);trigger.current?.focus()}}
  document.addEventListener('pointerdown',outside)
  document.addEventListener('focusin',outside)
  document.addEventListener('keydown',escape)
  return ()=>{
   document.removeEventListener('pointerdown',outside)
   document.removeEventListener('focusin',outside)
   document.removeEventListener('keydown',escape)
  }
 },[menuOpen])
 function go(page:PageView){setOpen(false);p.go(page)}
 return <header ref={bar}><div className="wrap flex items-center justify-between gap-3">
  <button className="brand" onClick={()=>go('home')}><Icon name="hero"/><span>{p.settings.brandName}</span></button>
  <div className="hud-actions flex items-center gap-3">
   <b className="flex items-center"><Icon name="coin" size={22}/><span className="coin-pop" key={p.coins}>×{p.coins}</span></b>
   <button className="switch" data-tip="自动 → 晴空 → 黄昏 → 星夜 → 自动" onClick={()=>p.change(nextThemeMode(p.mode))}>{p.mode==='auto'?'自动·':''}{labels[p.period]} ↻</button>
   <button className="menu-toggle" ref={trigger} aria-expanded={menuOpen} aria-controls="site-nav" aria-label="导航菜单" onClick={()=>setOpen(!menuOpen)}>{menuOpen?'✕':'☰'}</button>
  </div>
  <nav id="site-nav" data-open={menuOpen}>{(Object.keys(pages) as (keyof typeof pages)[]).map(v=><button key={v} aria-pressed={v===p.page} onClick={()=>go(v)}>{pages[v]}</button>)}</nav>
 </div></header>
}
