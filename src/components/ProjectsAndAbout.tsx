import type {BlogPost,SiteSettings} from '../types'
import {Stats} from './SidebarWidgets'
import {Cover} from './PixelArt'
export function ProjectsAndAbout({about,settings,posts}:{posts:BlogPost[],about:boolean,settings:SiteSettings}){
 return <div className="wrap grid gap-6 md:grid-cols-3 py-10 [overflow-wrap:anywhere]">
 {about?<><Stats posts={posts} settings={settings}/><div className="pixel-card widget md:col-span-2"><h1>{settings.aboutTitle}</h1><p className="whitespace-pre-wrap">{settings.aboutBody||'暂无介绍，可在管理端 → 站点设置中填写。'}</p></div></>:!settings.projects.length?<p className="pixel-card widget">暂无友链，可在管理端 → 站点设置中添加。</p>:settings.projects.map((p,i)=>{
 const card=<><Cover id={p.cover}/><div className="copy"><h2>{p.title}</h2><p>{p.summary}</p></div></>
 return p.url?<a key={i} className="pixel-card" href={p.url} target="_blank" rel="noopener noreferrer">{card}</a>:<div key={i} className="pixel-card">{card}</div>
 })}</div>
}
