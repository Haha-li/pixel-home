import {buildActivityGrid,slicePipeCategories} from '../data/posts'
import type {BlogPost,SiteSettings} from '../types'
import {Icon} from './PixelArt'
export function Stats({settings,posts}:{posts:BlogPost[],settings:SiteSettings}){return <div className="pixel-card widget"><h2>{settings.statsTitle}</h2><div className="flex items-center gap-4 my-3"><Icon name="hero" size={58}/><div className="grow">HP <meter max="100" value={settings.hp}/> <br/>XP <meter max="100" value={settings.xp}/></div></div><small>{settings.skills.join('　/　')}</small><div className="heat" aria-label="最近 84 天发文情况">
 {buildActivityGrid(posts).map(cell=>{
   const label=cell.date+' · '+(cell.count?'发布 '+cell.count+' 篇':'无发文')
   return <i key={cell.date} title={label} style={{opacity:[.14,.45,.68,.85,1][cell.level]}}/>
 })}
 </div></div>}
export function SidebarWidgets(p:{posts:BlogPost[],settings:SiteSettings,categories:string[],openAll:()=>void,category:string,choose:(s:string)=>void,playing:boolean,play:()=>void}) {
 const {pipes,hasMore}=slicePipeCategories(p.categories)
 const pipeClass='flex flex-col items-center gap-1 text-center min-w-0 [overflow-wrap:anywhere]'
 return <aside>{<Stats posts={p.posts} settings={p.settings}/>}<div className="pixel-card widget"><h2>{p.settings.pipesTitle}</h2><div className="grid grid-cols-4 gap-3 mt-3">
  {pipes.map(c=><button key={c} className={pipeClass} onClick={()=>p.choose(c)} aria-pressed={c===p.category}><Icon name="pipe" size={40}/><span>{c}</span></button>)}
  {hasMore&&<button className={pipeClass} onClick={p.openAll}><Icon name="pipe" size={40}/><span>更多 ↗</span></button>}</div></div><div className="pixel-card widget flex gap-3 items-center"><Icon name="tape" size={52}/><div className="grow"><b>{p.settings.playerTitle}</b><p>{p.settings.trackName} {p.playing&&<i className="bars">▂▅▇▃</i>}</p></div><button aria-label={p.playing?'暂停':'播放'} onClick={p.play}>{p.playing?'Ⅱ':'▶'}</button></div></aside>}


