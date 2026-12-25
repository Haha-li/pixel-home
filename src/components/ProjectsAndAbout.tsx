import type {SiteSettings} from '../types'
import {Stats} from './SidebarWidgets'
import {Cover} from './PixelArt'
export function ProjectsAndAbout({about,settings}:{about:boolean,settings:SiteSettings}){
 return <div className="wrap grid gap-6 md:grid-cols-3 py-10 [overflow-wrap:anywhere]">
 {about?<><Stats settings={settings}/><div className="pixel-card widget md:col-span-2"><h1>{settings.aboutTitle}</h1><p className="whitespace-pre-wrap">{settings.aboutBody}</p></div></>:settings.projects.map((p,i)=>{
 const card=<><Cover id={p.cover}/><div className="copy"><h2>{p.title}</h2><p>{p.summary}</p></div></>
 return p.url?<a key={i} className="pixel-card" href={p.url} target="_blank" rel="noopener noreferrer">{card}</a>:<div key={i} className="pixel-card">{card}</div>
 })}</div>
}
