import {getSettings,type PagesContext} from './api/_shared'

declare class HTMLRewriter {
  on(selector:string,handler:{element(el:{setInnerContent(text:string):void}):void}):HTMLRewriter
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
    const title=(await getSettings(context.env.DB))?.pageTitle
    if(typeof title!=='string'||!title.trim())return response
    return new HTMLRewriter().on('title',{element(el){el.setInnerContent(title)}}).transform(response)
  }catch(error){
    console.error('页面标题注入失败',error)
    return response
  }
}
