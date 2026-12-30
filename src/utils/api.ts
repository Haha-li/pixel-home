import type {BlogPost,ShortcutItem,SiteSettings} from '../types'
export type Bootstrap={settings?:Partial<SiteSettings>|null,posts:BlogPost[],shortcuts:(ShortcutItem & {id:number})[],coins:number}
export type Draft=Omit<BlogPost,'id'|'likes'>
// 每次请求独立计时，避免并发请求相互取消。
async function fetchWithTimeout(url:string,init:RequestInit,ms=12000){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),ms)
 try{return await fetch(url,{...init,signal:controller.signal})}
 finally{clearTimeout(timer)}
}
export async function fetchBootstrap():Promise<Bootstrap|null>{
 const r=await fetchWithTimeout('/api/bootstrap',{cache:'no-store'})
 if(r.status===404)return null
 if(!r.ok)throw Error(`数据加载失败 (${r.status})`)
 if(!r.headers.get('content-type')?.includes('application/json'))return null
 return r.json()
}
async function send(path:string,token='',options:{method?:string,data?:unknown}={}){
 const headers=new Headers({'Content-Type':'application/json'})
 if(token)headers.set('Authorization','Bearer '+token)
 const r=await fetchWithTimeout('/api/'+path,{method:options.method||'POST',headers,body:JSON.stringify(options.data),redirect:'error'})
 return readResult(r)
}
export async function uploadImage(token:string,blob:Blob):Promise<{id:string,url:string}>{
 const response=await fetchWithTimeout('/api/images',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':blob.type},body:blob,redirect:'error'},20000)
 const result=await readResult(response)
 if(!/^[a-f0-9]{32}$/.test(result?.id)||result.url!=='/api/images/'+result.id)throw Error('图片地址无效')
 return result
}
async function readResult(r:Response){
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error(`接口不可用 (${r.status})`)
 const result=await r.json()
 if(!r.ok)throw Error(result.error||`请求失败 (${r.status})`)
 return result
}
export const verifyAdminToken=(t:string)=>send('auth/verify',t)
export const createPost=(t:string,data:Draft)=>send('posts',t,{data})
export const updatePost=(t:string,id:string,data:Draft)=>send('posts/'+encodeURIComponent(id),t,{method:'PUT',data})
export const cleanupImages=(token:string):Promise<{deleted:number,remaining:number,bytes:number}>=>send('images',token,{method:'DELETE'})
export const deletePost=(t:string,id:string)=>send('posts/'+encodeURIComponent(id),t,{method:'DELETE'})
export const addShortcut=(t:string,data:ShortcutItem)=>send('shortcuts',t,{data})
export const updateShortcut=(t:string,id:number,data:ShortcutItem)=>send('shortcuts/'+id,t,{method:'PUT',data})
export const deleteShortcut=(t:string,id:number)=>send('shortcuts/'+id,t,{method:'DELETE'})
export const likePost=(id:string):Promise<{likes:number}>=>send('posts/'+encodeURIComponent(id)+'/like')
export const incrementCoins=(delta=1):Promise<{coins:number}>=>send('coins','',delta===1?{}:{data:{delta}})

export const updateSettings=(token:string,data:SiteSettings)=>send('settings',token,{method:'PUT',data})

// 刷新保留最新内容和顺序，单调递增的计数不受响应顺序影响。
export function mergeBootstrap(prev:Bootstrap|null|undefined,incoming:Bootstrap):Bootstrap{
 if(!prev)return incoming
 const likes=new Map(prev.posts.map(p=>[p.id,p.likes||0]))
 return {...incoming,coins:Math.max(prev.coins,incoming.coins),posts:incoming.posts.map(p=>({
  ...p,likes:Math.max(p.likes||0,likes.get(p.id)||0)
 }))}
}
export function applyPostLikes(data:Bootstrap,id:string,likes:number):Bootstrap{
 return {...data,posts:data.posts.map(p=>p.id===id?{...p,likes:Math.max(p.likes||0,likes)}:p)}
}
export function applyCoins(data:Bootstrap,coins:number):Bootstrap{
 return {...data,coins:Math.max(data.coins,coins)}
}

export function moveItem<T>(list:T[],from:number,to:number):T[]{
 const valid=(i:number)=>Number.isInteger(i)&&i>=0&&i<list.length
 if(from===to||!valid(from)||!valid(to))return list
 const result=list.slice()
 result.splice(from,1)
 result.splice(to,0,list[from])
 return result
}
export const reorderShortcuts=(token:string,ids:number[])=>send('shortcuts',token,{method:'PUT',data:{ids}})
import {weatherLabels,type WeatherInfo} from '../types'
export async function fetchWeather():Promise<WeatherInfo|null>{
 try{
  const r=await fetchWithTimeout('/api/weather',{},6500)
  if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))return null
  const info:WeatherInfo=await r.json()
  if(!Object.prototype.hasOwnProperty.call(weatherLabels,info.kind)||!Number.isFinite(info.temp))return null
  if(typeof info.city!=='string'||typeof info.label!=='string')return null
  return info
 }catch(error){console.warn('天气请求失败',error);return null}
}
