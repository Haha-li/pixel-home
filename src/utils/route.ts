import type {PageView} from '../types'

export function parseRoute(pathname:string,hash=''):{page:PageView,postId?:string}{
 if(pathname==='/admin'||hash==='#/admin')return {page:'admin'}
 const match=/^\/post\/([^/?#]+)$/.exec(pathname)
 if(match){
  try{return {page:'post',postId:decodeURIComponent(match[1])}}
  catch(error){if(!(error instanceof URIError))throw error}
 }
 for(const page of ['blog','projects','about'] as const)if(pathname==='/'+page)return {page}
 return {page:'home'}
}
export function buildRoutePath(page:PageView,postId?:string):string{
 if(page==='post')return postId?'/post/'+encodeURIComponent(postId):'/blog'
 return page==='home'?'/':'/'+page
}
