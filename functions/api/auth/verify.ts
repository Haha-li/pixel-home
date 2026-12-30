import {clearSessionCookie,createSessionCookie,input,json,requireAdmin,verifyBearerSecret,verifySessionCookie,type PagesContext} from '../_shared'

function sessionResponse(cookie:string){
 const response=json({ok:true})
 response.headers.set('Set-Cookie',cookie)
 return response
}
export async function onRequestGet({request,env}:PagesContext){
 const secret=env.ADMIN_TOKEN
 if(!secret?.trim())return json({authenticated:false})
 return json({authenticated:await verifySessionCookie(request,secret)})
}
export async function onRequestPost({request,env}:PagesContext){
 const secret=env.ADMIN_TOKEN
 if(!secret?.trim())return json({error:'未配置 ADMIN_TOKEN'},503)
 const token=(await input(request))?.token
 if(typeof token==='string'){
  if(!await verifyBearerSecret(token,secret))return json({error:'管理员令牌无效'},401)
 }else{
  const denied=await requireAdmin(request,env)
  if(denied)return denied
 }
 return sessionResponse(await createSessionCookie(request,secret))
}
export function onRequestDelete({request}:PagesContext){return sessionResponse(clearSessionCookie(request))}
