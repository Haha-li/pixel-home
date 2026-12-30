import {isShortcutUrl} from '../../src/utils/storage'
import {getCountdownDays} from '../../src/utils/theme'
import {isValidCover} from '../../src/types'
﻿import type {BlogPost,ShortcutItem} from '../../src/types'
interface Statement {
 bind(...args:unknown[]):Statement
 first<T>():Promise<T|null>
 all<T>():Promise<{results:T[]}>
 run():Promise<{meta:{changes:number}}>
}
interface D1Database {
 prepare(sql:string):Statement
 batch(stmts:Statement[]):Promise<unknown[]>
}
interface Env {DB:D1Database;ADMIN_TOKEN?:string}
export type PagesContext={env:Env;request:Request;params:{id:string}}
export function json(data:unknown,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store'}})}
const SESSION_COOKIE='pixel_session',SESSION_TTL_SECONDS=86400
const encoder=new TextEncoder()
function cookieHeader(request:Request,value:string){
 const secure=new URL(request.url).protocol==='https:'?'; Secure':''
 return `${SESSION_COOKIE}=${value}; HttpOnly; SameSite=Strict; Path=/api${secure}`
}
function hex(bytes:Uint8Array){return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')}
function sessionKey(secret:string){
 return crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])
}
// 每次签发独立随机数，密钥只在当前请求内使用。
export async function createSessionCookie(request:Request,secret:string){
 const exp=Math.floor(Date.now()/1000)+SESSION_TTL_SECONDS
 const payload=`${exp}.${hex(crypto.getRandomValues(new Uint8Array(16)))}`
 const signature=await crypto.subtle.sign('HMAC',await sessionKey(secret),encoder.encode(payload))
 return cookieHeader(request,`${payload}.${hex(new Uint8Array(signature))}`)
}
export function clearSessionCookie(request:Request){return cookieHeader(request,'')+'; Max-Age=0'}
export async function verifySessionCookie(request:Request,secret:string){
 const origin=request.headers.get('Origin')
 if(origin&&origin!==new URL(request.url).origin)return false
 const cookie=request.headers.get('Cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(SESSION_COOKIE+'='))
 if(!cookie)return false
 const parts=/^(\d{10})\.([a-f0-9]{32})\.([a-f0-9]{64})$/.exec(cookie.slice(SESSION_COOKIE.length+1))
 if(!parts||Number(parts[1])<=Math.floor(Date.now()/1000))return false
 const signature=Uint8Array.from(parts[3].match(/../g)!,pair=>parseInt(pair,16))
 return crypto.subtle.verify('HMAC',await sessionKey(secret),signature,encoder.encode(`${parts[1]}.${parts[2]}`))
}
export async function verifyBearerSecret(token:string,secret:string){
 const digest=(s:string)=>crypto.subtle.digest('SHA-256',encoder.encode(s))
 const [a,b]=await Promise.all([digest(token),digest(secret)])
 const cryptoApi=crypto.subtle as SubtleCrypto & {timingSafeEqual(a:ArrayBuffer,b:ArrayBuffer):boolean}
 return cryptoApi.timingSafeEqual(a,b)
}
export async function requireAdmin(request:Request,env:Env){
 if(!env.ADMIN_TOKEN?.trim())return json({error:'未配置 ADMIN_TOKEN'},503)
 if(await verifySessionCookie(request,env.ADMIN_TOKEN))return null
 const auth=request.headers.get('Authorization')
 if(auth?.startsWith('Bearer ')&&await verifyBearerSecret(auth.slice(7),env.ADMIN_TOKEN))return null
 return json({error:'管理员令牌无效或会话已过期，请重新登录'},401)
}
function text(v:unknown,max:number){return typeof v==='string'&&v.trim().length>0&&v.length<=max}
export function normalizePostDate(value:unknown):string|null{
 if(typeof value!=='string')return null
 const iso=value.trim().replaceAll('.','-')
 if(getCountdownDays(iso)===null)return null
 return iso.replaceAll('-','.')
}
export function validatePostInput(p:Partial<BlogPost>){
 if(p?.date!==undefined&&normalizePostDate(p.date)===null)return false
 if(!p||!text(p.title,160)||!text(p.category,32)||p.category?.trim()==='全部')return false
 if(!text(p.summary,600)||!isValidCover(p.cover))return false
 if(!Number.isInteger(p.minutes)||Number(p.minutes)<1||Number(p.minutes)>999)return false
 if(!Array.isArray(p.body)||!p.body.length||!p.body.every(s=>text(s,50000)))return false
 return typeof p.code==='string'&&typeof p.tip==='string'
}
export function validateShortcutInput(s:ShortcutItem){
 if(!s||!text(s.name,16)||typeof s.url!=='string')return false
 const url=s.url.trim()
 return url.length<=2048&&isShortcutUrl(url)
}
export async function admin(c:PagesContext,action:()=>Promise<Response>){
 const denied=await requireAdmin(c.request,c.env)
 if(denied)return denied
 return action()
}
export async function input(request:Request){
 const raw=await request.text()
 if(raw.length>500000)return null
 try{return JSON.parse(raw)}catch(error){if(error instanceof SyntaxError)return null;throw error}
}
export async function listPosts(db:D1Database){
 const rows=await db.prepare("SELECT * FROM posts ORDER BY replace(date, '-', '.') DESC, created_at DESC, rowid DESC").all<BlogPost & {body:string}>()
 return rows.results.map(p=>({...p,body:JSON.parse(p.body)}))
}
export async function listLinks(db:D1Database){return (await db.prepare('SELECT id,name,url FROM shortcuts ORDER BY sort_order,id').all<ShortcutItem>()).results}
export async function remove(c:PagesContext,table:'posts'|'shortcuts'){
 const result=await c.env.DB.prepare(`DELETE FROM ${table} WHERE id=?`).bind(c.params.id).run()
 return result.meta.changes?json({ok:true}):json({error:'记录不存在'},404)
}
export {validateSettingsInput} from '../../src/data/defaults'
export async function getSettings(db:D1Database){
 const row=await db.prepare("SELECT value FROM site_meta WHERE key='settings'").first<{value:string}>()
 return row?JSON.parse(row.value):null
}

export function validateReorderIds(raw:unknown):raw is number[]{
 if(!Array.isArray(raw)||!raw.length||raw.length>200)return false
 return raw.every(id=>Number.isSafeInteger(id)&&id>0)&&new Set(raw).size===raw.length
}

// 引用检查和删除在同一条 SQL 中完成，并发清理不会重复计数。
export async function cleanupUnusedImages(db:D1Database,minAgeSeconds=0){
 const sql=`DELETE FROM images WHERE (? <= 0 OR created_at <= unixepoch() - ?)
  AND NOT EXISTS (SELECT 1 FROM posts WHERE cover = '/api/images/' || images.id
   OR instr(body, '/api/images/' || images.id) > 0)
  AND NOT EXISTS (SELECT 1 FROM site_meta WHERE key='settings'
   AND instr(value, '/api/images/' || images.id) > 0)`
 let result
 try{result=await db.prepare(sql).bind(minAgeSeconds,minAgeSeconds).run()}
 catch(error){
  if(error instanceof Error&&/no such table: (?:main\.)?images\b/i.test(error.message))return {deleted:0,remaining:0,bytes:0}
  throw error
 }
 const stats=await db.prepare('SELECT COUNT(*) AS remaining, COALESCE(SUM(length(data)),0) AS bytes FROM images').first<{remaining:number,bytes:number}>()
 if(!stats)throw Error('无法获取图片统计')
 return {deleted:result.meta.changes,remaining:stats.remaining,bytes:stats.bytes}
}
export async function autoCleanupImages(db:D1Database){
 await cleanupUnusedImages(db,86400).catch(error=>console.error('自动清理未用图片失败',error))
}
