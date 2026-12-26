import {weatherLabels,type WeatherInfo,type WeatherMode} from '../types'
﻿import {useEffect,useRef,useState} from 'react'
import {Icon,Landscape,shortcutIcon} from './PixelArt'
import type {SearchEngine,ShortcutItem,SiteSettings} from '../types'
import {getGreeting} from '../utils/theme'
const engines={local:'站内',google:'Google',bing:'Bing',github:'GitHub'}
const urls={google:'https://www.google.com/search?q=',bing:'https://www.bing.com/search?q=',github:'https://github.com/search?q='}
const engineKeys=Object.keys(engines) as SearchEngine[]
const badges={local:'◆',google:'G',bing:'B',github:'GH'}
function EngineMenu({engine,choose}:{engine:SearchEngine,choose:(key:SearchEngine)=>void}){
 const [open,toggle]=useState(false)
 const wrap=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null)
 function close(){toggle(false);trigger.current?.focus()}
 useEffect(()=>{
  if(!open)return
  wrap.current?.querySelector<HTMLButtonElement>('[aria-selected=true]')?.focus()
  function outside(e:PointerEvent){if(!wrap.current?.contains(e.target as Node))toggle(false)}
  document.addEventListener('pointerdown',outside)
  return ()=>document.removeEventListener('pointerdown',outside)
 },[open])
 return <div ref={wrap} className="engine-wrap" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))toggle(false)}} onKeyDown={e=>{
  if(e.key==='Escape'&&open){e.preventDefault();close();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault()
  if(!open){toggle(true);return}
  const options=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role=option]'))
  const index=options.indexOf(e.target as HTMLButtonElement)
  options[(index+(e.key==='ArrowDown'?1:-1)+options.length)%options.length].focus()
 }}>
  <button type="button" ref={trigger} className="engine-btn" aria-label={'搜索引擎：'+engines[engine]} aria-haspopup="listbox" aria-expanded={open} onClick={()=>toggle(!open)}>{engines[engine]} <span aria-hidden="true">▾</span></button>
  {open&&<div className="engine-menu" role="listbox" aria-label="搜索引擎">
   {engineKeys.map(key=><button key={key} type="button" role="option" tabIndex={-1} aria-selected={key===engine} onMouseDown={e=>e.preventDefault()} onClick={()=>{choose(key);close()}}>
    <span aria-hidden="true">{badges[key]}</span>{engines[key]}{key===engine&&<b aria-hidden="true">✓</b>}
   </button>)}
  </div>}
 </div>
}
export function Search({query,filter,matchCount}:{matchCount?:number,query:string,filter:(q:string)=>void}){
 const [engine,set]=useState<SearchEngine>('local'),[external,edit]=useState('')
 function locate(){document.getElementById('posts')?.scrollIntoView()}
 return <><form className="search pixel-card" onSubmit={e=>{e.preventDefault();if(engine==='local'){locate();return}window.open(urls[engine]+encodeURIComponent(external),'_blank','noopener,noreferrer')}}><EngineMenu engine={engine} choose={key=>{set(key);filter('')}}/><input type="search" aria-label="搜索" placeholder={engine==='local'?'搜索文章、灵感与笔记…':'搜索网页…'} value={engine==='local'?query:external} onChange={e=>(engine==='local'?filter:edit)(e.target.value)}/><button>搜索 ↗</button></form>
 {engine==='local'&&query.trim()&&matchCount!==undefined&&<div className="search-hint">
  <span role="status">找到 {matchCount} 篇相关文章</span>
  <button type="button" onClick={locate}>定位 ↓</button>
  <button type="button" onClick={()=>filter('')}>清除</button>
 </div>}
 </>
}
export function Block({hit,count}:{hit:()=>void,count:number}){
 const [n,set]=useState(0)
 return <button className="block-box" aria-label="顶砖" onClick={()=>{hit();set(n+1)}}><span key={n} className={n?'bump':''}>?
  {n>0&&<i className="sparks" aria-hidden="true">{[0,1,2,3,4,5].map(i=><em key={i}/>)}</i>}
  {n>0&&<i className="pop"><Icon name={(['cap','coin','star'] as const)[(n-1)%3]}/>{count%3===1?'+100':'+1UP'}</i>}</span></button>
}
function Shortcuts({links}:{links?:ShortcutItem[]}){
 if(!links?.length)return null
 return <div className="links">{links.map((v,i)=><a key={v.id||i} href={v.url} target="_blank" rel="noreferrer"><b><Icon name={shortcutIcon(i)} size={28}/></b>{v.name}</a>)}</div>
}
const modes:WeatherMode[]=['auto','clear','cloudy','rain','snow','storm']
const symbols={clear:'☀',cloudy:'☁',rain:'☂',snow:'❄',storm:'ϟ'}
export function HeroStage(p:{weather:WeatherInfo|null,matchCount:number,settings:SiteSettings,links?:ShortcutItem[],day:boolean,date:Date,query:string,filter:(s:string)=>void,hit:()=>void,coins:number}){
 const [mode,change]=useState<WeatherMode>('auto')
 const kind=mode==='auto'?(p.weather?.kind||'clear'):mode
 const current=p.weather
 const description=current?[current.city,current.label,current.temp+'°C'].filter(Boolean).join(' · '):'自动天气'
 return <section className="stage"><Landscape weather={kind}/>
 <div className="weather-badge">
  <button title="点击切换天气预览 · 数据来自 Open-Meteo" onClick={()=>change(modes[(modes.indexOf(mode)+1)%modes.length])}>
   {kind==='clear'&&p.date.getHours()>=20?'☾':symbols[kind]} {mode==='auto'?description:'预览 · '+weatherLabels[kind]} ↻
  </button>
  {current&&<a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>}
 </div><div className="wrap stage-inner"><div className="intro">{p.day?<div className="flex flex-wrap gap-4 items-center"><Icon name="hero" size={64}/><div><small>{p.settings.playerTag}　/　{getGreeting(p.date)}</small><h1>{p.settings.heroTitle}</h1></div><time className="day-clock">{p.date.toTimeString().slice(0,8)}</time></div>:<><time>{p.date.toTimeString().slice(0,8)}</time><p>{getGreeting(p.date)}，{p.settings.nightSubtitle}</p></>}<Search matchCount={p.matchCount} query={p.query} filter={p.filter}/></div><div className="platform"><i className="pixel-brick"/><Block hit={p.hit} count={p.coins}/><i className="pixel-brick"/></div><Shortcuts links={p.links}/></div></section>}

