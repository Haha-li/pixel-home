import {useState} from 'react'
import {Icon,Landscape} from './PixelArt'
import type {SearchEngine,ShortcutItem,SiteSettings} from '../types'
import {getGreeting} from '../utils/theme'
const engines={local:'站内',google:'Google',bing:'Bing',github:'GitHub'}
const urls={google:'https://www.google.com/search?q=',bing:'https://www.bing.com/search?q=',github:'https://github.com/search?q='}
export function Search({query,filter}:{query:string,filter:(q:string)=>void}){
 const [engine,set]=useState<SearchEngine>('local'),[external,edit]=useState('')
 return <form className="search pixel-card" onSubmit={e=>{e.preventDefault();if(engine==='local'){document.getElementById('posts')?.scrollIntoView();return}window.open(urls[engine]+encodeURIComponent(external),'_blank','noopener,noreferrer')}}><select aria-label="搜索引擎" value={engine} onChange={e=>{set(e.target.value as SearchEngine);filter('')}}>{Object.entries(engines).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select><input type="search" aria-label="搜索" placeholder={engine==='local'?'搜索文章、灵感与笔记…':'搜索网页…'} value={engine==='local'?query:external} onChange={e=>(engine==='local'?filter:edit)(e.target.value)}/><button>搜索 ↗</button></form>
}
export function Block({hit,count}:{hit:()=>void,count:number}){
 const [n,set]=useState(0)
 return <button className="block-box" aria-label="顶砖" onClick={()=>{hit();set(n+1)}}><span key={n} className={n?'bump':''}>?{n>0&&<i className="pop"><Icon name={(['cap','coin','star'] as const)[(n-1)%3]}/>{count%3===1?'+100':'+1UP'}</i>}</span></button>
}
function Shortcuts({links}:{links?:ShortcutItem[]}){
 if(!links?.length)return null
 return <div className="links">{links.map((v,i)=><a key={v.id||i} href={v.url} target="_blank" rel="noreferrer"><b>{['GH','▣','✦','N','✉','▤'][i]||v.name.slice(0,1)}</b>{v.name}</a>)}</div>
}
export function HeroStage(p:{settings:SiteSettings,links?:ShortcutItem[],day:boolean,date:Date,query:string,filter:(s:string)=>void,hit:()=>void,coins:number}){return <section className="stage"><Landscape/><div className="wrap stage-inner"><div className="intro">{p.day?<div className="flex flex-wrap gap-4 items-center"><Icon name="hero" size={64}/><div><small>{p.settings.playerTag}　/　{getGreeting(p.date)}</small><h1>{p.settings.heroTitle}</h1></div><time className="day-clock">{p.date.toTimeString().slice(0,8)}</time></div>:<><time>{p.date.toTimeString().slice(0,8)}</time><p>{getGreeting(p.date)}，{p.settings.nightSubtitle}</p></>}<Search query={p.query} filter={p.filter}/></div><div className="platform"><i className="pixel-brick"/><Block hit={p.hit} count={p.coins}/><i className="pixel-brick"/></div><Shortcuts links={p.links}/></div></section>}

