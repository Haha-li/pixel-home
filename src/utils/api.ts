import type {BlogPost,ShortcutItem,SiteSettings} from '../types'
export type Bootstrap={settings?:Partial<SiteSettings>|null,posts:BlogPost[],shortcuts:(ShortcutItem & {id:number})[],coins:number}
export type Draft=Omit<BlogPost,'id'|'date'|'likes'>
export async function fetchBootstrap():Promise<Bootstrap|null>{
 const r=await fetch('/api/bootstrap',{signal:AbortSignal.timeout(12000),cache:'no-store'})
 if(r.status===404)return null
 if(!r.ok)throw Error(`数据加载失败 (${r.status})`)
 if(!r.headers.get('content-type')?.includes('application/json'))return null
 return r.json()
}
async function send(path:string,token='',options:{method?:string,data?:unknown}={}){
 const headers=new Headers({'Content-Type':'application/json'})
 if(token)headers.set('Authorization','Bearer '+token)
 const r=await fetch('/api/'+path,{method:options.method||'POST',headers,body:JSON.stringify(options.data),signal:AbortSignal.timeout(12000),redirect:'error'})
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error(`接口不可用 (${r.status})`)
 const result=await r.json()
 if(!r.ok)throw Error(result.error||`请求失败 (${r.status})`)
 return result
}
export const verifyAdminToken=(t:string)=>send('auth/verify',t)
export const createPost=(t:string,data:Draft)=>send('posts',t,{data})
export const updatePost=(t:string,id:string,data:Draft)=>send('posts/'+encodeURIComponent(id),t,{method:'PUT',data})
export const deletePost=(t:string,id:string)=>send('posts/'+encodeURIComponent(id),t,{method:'DELETE'})
export const addShortcut=(t:string,data:ShortcutItem)=>send('shortcuts',t,{data})
export const deleteShortcut=(t:string,id:number)=>send('shortcuts/'+id,t,{method:'DELETE'})
export const likePost=(id:string):Promise<{likes:number}>=>send('posts/'+encodeURIComponent(id)+'/like')
export const incrementCoins=():Promise<{coins:number}>=>send('coins')

export const updateSettings=(token:string,data:SiteSettings)=>send('settings',token,{method:'PUT',data})
