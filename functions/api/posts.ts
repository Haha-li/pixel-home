import {admin,autoCleanupImages,input,json,listPosts,normalizePostDate,validatePostInput,type PagesContext} from './_shared'
export async function onRequestGet(c:PagesContext){return json(await listPosts(c.env.DB))}
export function onRequestPost(c:PagesContext){return admin(c,async()=>{
 const p=await input(c.request)
 if(!validatePostInput(p))return json({error:'文章字段不合法'},400)
 const id=crypto.randomUUID(),date=normalizePostDate(p.date)
 await c.env.DB.prepare("INSERT INTO posts(id,title,category,cover,minutes,summary,body,code,tip,date) VALUES(?,?,?,?,?,?,?,?,?,COALESCE(?,strftime('%Y.%m.%d','now')))").bind(id,p.title.trim(),p.category.trim(),p.cover,p.minutes,p.summary,JSON.stringify(p.body),p.code,p.tip,date).run()
 await autoCleanupImages(c.env.DB)
 return json({id},201)
})}
