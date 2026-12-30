import {notifyToast} from '../components/PixelConfirm'
import {useEffect,useState} from 'react'
export function useUnsavedGuard(dirty:{current:boolean}){
 useEffect(()=>{
  function warn(e:BeforeUnloadEvent){
   if(!dirty.current)return
   e.preventDefault();e.returnValue=''
  }
  window.addEventListener('beforeunload',warn)
  return ()=>window.removeEventListener('beforeunload',warn)
 },[dirty])
}
import type {ShortcutItem} from '../types'
export function isHttpUrl(url:string){
 if(!/^https?:\/\//i.test(url))return false
 try{new URL(url);return true}
 catch(error){if(error instanceof TypeError)return false;throw error}
}
export function isMailtoUrl(url:string){
 if(!/^mailto:/i.test(url)||/[\r\n\s]/.test(url))return false
 const [addr]=url.slice(7).split('?')
 return /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(addr)
}
export function isShortcutUrl(url:string){return isHttpUrl(url)||isMailtoUrl(url)}
export function validLink(item:ShortcutItem){return typeof item?.name==='string'&&typeof item.url==='string'&&isShortcutUrl(item.url)}
export function useStore<T>(key:string,initial:T,valid:(value:T)=>boolean){
 const [value,set]=useState<T>(()=>{
  try{
   const raw=localStorage.getItem('world:'+key)
   if(raw===null)return initial
   const parsed=JSON.parse(raw)
   if(valid(parsed))return parsed
   throw Error('格式错误')
  }catch(error){console.warn('读取失败，使用初始值',key,error);return initial}
 })
 function save(next:T){
  set(next)
  try{localStorage.setItem('world:'+key,JSON.stringify(next))}catch(error){console.error(error);notifyToast('浏览器无法保存本次修改','err')}
 }
 return [value,save] as const
}
