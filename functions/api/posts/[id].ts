import {admin,autoCleanupImages,input,json,normalizePostDate,remove,validatePostInput,type PagesContext} from '../_shared'
export function onRequestDelete(c:PagesContext){return admin(c,async()=>{
 const response=await remove(c,'posts')
 if(response.ok)await autoCleanupImages(c.env.DB)
 return response
})}
export function onRequestPut(c:PagesContext){return admin(c,async()=>{
 const p=await input(c.request)
 if(!validatePostInput(p))return json({error:'文章字段不合法'},400)
 const date=normalizePostDate(p.date)
 const result=await c.env.DB.prepare('UPDATE posts SET title=?,category=?,cover=?,minutes=?,summary=?,body=?,code=?,tip=?,date=COALESCE(?,date) WHERE id=?').bind(p.title.trim(),p.category.trim(),p.cover,p.minutes,p.summary,JSON.stringify(p.body),p.code,p.tip,date,c.params.id).run()
 if(!result.meta.changes)return json({error:'文章不存在'},404)
 await autoCleanupImages(c.env.DB)
 return json({ok:true})
})}
