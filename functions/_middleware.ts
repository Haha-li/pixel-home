import {getSettings,type PagesContext} from './api/_shared'

declare class HTMLRewriter {
  on(selector:string,handler:{element(el:{setInnerContent(text:string):void;setAttribute(name:string,value:string):void}):void}):HTMLRewriter
  transform(response:Response):Response
}
type EventContext=Pick<PagesContext,'request'|'env'> & {next():Promise<Response>}
const isApi=(path:string)=>path==='/api'||path.startsWith('/api/')
export function shouldRewriteHtml(pathname:string,contentType:string|null){
  if(isApi(pathname)||/\.(?!html?$)[^./]+$/i.test(pathname))return false
  return contentType?.split(';')[0].trim().toLowerCase()==='text/html'
}
export async function onRequest(context:EventContext){
  const {request}=context
  const {pathname}=new URL(request.url)
  if(isApi(pathname)||!['GET','HEAD'].includes(request.method))return context.next()
  const response=await context.next()
  if(!shouldRewriteHtml(pathname,response.headers.get('content-type')))return response
  try{
    const settings=await getSettings(context.env.DB)
    if(!settings)return response
    const title=settings.pageTitle?.trim()
    const source=settings.aboutBody?.trim()||settings.heroTitle?.trim()||''
    const desc=Array.from(source.replace(/\s+/g,' ')).slice(0,140).join('')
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
