import {getSettings,listPosts,type PagesContext} from './api/_shared'
import {buildRoutePath} from '../src/utils/route'
import type {BlogPost,SiteSettings} from '../src/types'

function xml(value:string){
 return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;')
}
export function buildRssXml(origin:string,settings:Partial<SiteSettings>|null,posts:BlogPost[]):string{
 const title=xml(settings?.pageTitle||settings?.brandName||'WORLD 1-1')
 const desc=xml(settings?.aboutBody||settings?.heroTitle||'16-bit 像素风个人主页与博客')
 const items=posts.map(post=>{
  const url=xml(origin+buildRoutePath('post',post.id))
  const date=new Date(post.date.replaceAll('.','-')+'T00:00:00Z')
  const published=Number.isFinite(date.getTime())?`<pubDate>${date.toUTCString()}</pubDate>`:''
  return `<item><title>${xml(post.title)}</title><link>${url}</link><guid>${url}</guid><description>${xml(post.summary)}</description><category>${xml(post.category)}</category>${published}</item>`
 })
 return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${title}</title><link>${xml(origin)}/</link><description>${desc}</description><language>zh-CN</language>${items.join('')}</channel></rss>`
}
export async function onRequestGet(c:PagesContext){
 const [settings,posts]=await Promise.all([getSettings(c.env.DB),listPosts(c.env.DB)])
 return new Response(buildRssXml(new URL(c.request.url).origin,settings,posts),{headers:{'Content-Type':'application/rss+xml; charset=utf-8','Cache-Control':'public, max-age=600'}})
}
