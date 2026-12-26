import {getYearProgress,getCountdownDays} from '../utils/theme'
﻿import {buildActivityGrid,slicePipeCategories} from '../data/posts'
import type {BlogPost,SiteSettings} from '../types'
import {Icon} from './PixelArt'
const intensity=[.14,.45,.68,.85,1]
export function Stats({settings,posts}:{posts:BlogPost[],settings:SiteSettings}){return <div className="pixel-card widget"><h2>{settings.statsTitle}</h2><div className="flex items-center gap-4 my-3"><Icon name="hero" size={58}/><div className="grow grid gap-2">
 {(['hp','xp'] as const).map(key=><div className="stat-row" key={key}>
  <span>{key.toUpperCase()}</span>
  <div className="stat-bar" role="meter" aria-label={key.toUpperCase()} aria-valuemin={0} aria-valuemax={100} aria-valuenow={settings[key]}>
   <div className={'stat-fill '+key} style={{width:settings[key]+'%'}}/>
  </div><span>{settings[key]}%</span>
 </div>)}
 </div></div>
 {settings.skills.length>0&&<div className="skills flex flex-wrap gap-1.5">{settings.skills.map((skill,i)=><span className="skill-tag" key={i}>{skill}</span>)}</div>}
 <div className="heat" aria-label="最近 84 天发文情况">
 {buildActivityGrid(posts).map(cell=>{
   const label=cell.date+' · '+(cell.count?'发布 '+cell.count+' 篇':'无发文')
   return <i key={cell.date} role="img" aria-label={label} data-tip={label} style={{opacity:intensity[cell.level]}}/>
 })}
 </div>
 <div className="heat-legend"><span>最近 84 天发文</span><span>少</span>
  {intensity.map((opacity,i)=>{
   const label=i===4?'4 篇及以上':i+' 篇'
   return <i key={i} role="img" style={{opacity}} aria-label={label} data-tip={label}/>
  })}<span>多</span>
 </div></div>}
export function SidebarWidgets(p:{posts:BlogPost[],settings:SiteSettings,categories:string[],openAll:()=>void,category:string,choose:(s:string)=>void,now:Date}) {
 const {pipes,hasMore}=slicePipeCategories(p.categories)
 const pipeClass='flex flex-col items-center gap-1 text-center min-w-0 [overflow-wrap:anywhere]'
 return <aside>{<Stats posts={p.posts} settings={p.settings}/>}<div className="pixel-card widget pipes-widget"><h2>{p.settings.pipesTitle}</h2><div className="grid gap-3 mt-3" style={{gridTemplateColumns:`repeat(${Math.min(4,pipes.length)},minmax(0,1fr))`}}>
  {pipes.map(c=><button key={c} className={pipeClass} onClick={()=>p.choose(c)} aria-pressed={c===p.category}><span className="pipe-stack">
    <i className="pipe-shroom" aria-hidden="true"><Icon name="cap" size={24}/></i>
    <Icon name="pipe" size={40}/>
   </span><span>{c}</span></button>)}
  {hasMore&&<button className={pipeClass} onClick={p.openAll}><span className="pipe-stack"><Icon name="pipe" size={40}/></span><span>更多 ↗</span></button>}</div></div>
  <TimeWidget now={p.now} settings={p.settings}/>
 </aside>
}
function countdownText(days:number,label:string){
 if(days===0)return '🎉 '+label+' 就是今天！'
 if(days<0)return '✓ '+label+' 已过 '+(-days)+' 天'
 return '⚑ 距离 '+label+' 还有 '+days+' 天'
}
function TimeWidget({now,settings}:{now:Date,settings:SiteSettings}){
 const {percent,dayOfYear,totalDays,daysLeft}=getYearProgress(now)
 const days=getCountdownDays(settings.countdownDate,now)
 return <div className="pixel-card widget">
  <h2>{settings.timeWidgetTitle}</h2>
  <div className="flex items-center justify-between my-3"><span>{now.getFullYear()} 年已过去</span><b>{percent.toFixed(1)}%</b></div>
  <div className="stat-bar" role="progressbar" aria-label="年度进度" aria-valuenow={percent}>
   <div className="stat-fill year" style={{width:percent+'%'}}/>
  </div>
  <p className="mt-2">第 {dayOfYear} / {totalDays} 天 · 剩余 {daysLeft} 天</p>
  {days!==null&&<div className="countdown-pill">{countdownText(days,settings.countdownLabel.trim()||settings.countdownDate)}</div>}
 </div>
}


