import {parseRoute} from '../src/utils/route'
import {getSettings,type PagesContext} from './api/_shared'

declare class HTMLRewriter {
  on(selector:string,handler:{element(el:{setInnerContent(text:string):void;setAttribute(name:string,value:string):void}):void}):HTMLRewriter
  transform(response:Response):Response
}
type EventContext=Pick<PagesContext,'request'|'env'> & {next():Promise<Response>}
const isApi=(path:string)=>path==='/api'||path.startsWith('/api/')
export function shouldRewriteHtml(pathname:string,contentType:string|null){
  if(isApi(pathname)||(!pathname.startsWith('/post/')&&/\.(?!html?$)[^./]+$/i.test(pathname)))return false
  return contentType?.split(';')[0].trim().toLowerCase()==='text/html'
}
export async function onRequest(context:EventContext){
  const {request}=context
  const {pathname}=new URL(request.url)
  if(isApi(pathname)||!['GET','HEAD'].includes(request.method))return context.next()
  const response=await context.next()
  if(!shouldRewriteHtml(pathname,response.headers.get('content-type')))return response
  try{
    const {postId}=parseRoute(pathname)
    const [settings,post]=await Promise.all([getSettings(context.env.DB),postId?context.env.DB.prepare('SELECT title, summary FROM posts WHERE id=?').bind(postId).first<{title:string,summary:string}>():null])
    if(!settings&&!post)return response
    const title=post?`${post.title} · ${settings?.brandName||'WORLD 1-1'}`:settings?.pageTitle?.trim()
    const source=settings?.aboutBody?.trim()||settings?.heroTitle?.trim()||''
    const desc=post?post.summary:Array.from(source.replace(/\s+/g,' ')).slice(0,140).join('')
    const rewriter=new HTMLRewriter()
    if(title)rewriter.on('title',{element(el){el.setInnerContent(title)}})
      .on('meta[property="og:title"]',{element(el){el.setAttribute('content',title)}})
    if(desc){
      for(const selector of ['meta[name="description"]','meta[property="og:description"]']){
        rewriter.on(selector,{element(el){el.setAttribute('content',desc)}})
      }
    }
    return rewriter.transform(response)
  }catch(error){
    console.error('页面分享信息注入失败',error)
    return response
  }
}
