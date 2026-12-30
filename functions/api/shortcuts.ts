import {admin,input,json,listLinks,validateReorderIds,validateShortcutInput,type PagesContext} from './_shared'
export async function onRequestGet(c:PagesContext){return json(await listLinks(c.env.DB))}
export function onRequestPost(c:PagesContext){return admin(c,async()=>{
 const s=await input(c.request)
 if(!validateShortcutInput(s))return json({error:'请输入有效名称与 HTTP(S) 或 mailto: 地址'},400)
 await c.env.DB.prepare('INSERT INTO shortcuts(name,url,sort_order) VALUES(?,?,COALESCE((SELECT MAX(sort_order)+1 FROM shortcuts),0))').bind(s.name.trim(),s.url.trim()).run()
 return json({ok:true},201)
})}

export function onRequestPut(c:PagesContext){return admin(c,async()=>{
 const ids:unknown=(await input(c.request))?.ids
 if(!validateReorderIds(ids))return json({error:'排序需要 1–200 个不重复的入口 ID'},400)
 const db=c.env.DB
 const current=await listLinks(db)
 const submitted=new Set(ids)
 if(current.length!==ids.length||current.some(link=>!link.id||!submitted.has(link.id)))return json({error:'快捷入口已变更，请刷新后重新排序'},409)
 await db.batch(ids.map((id,i)=>db.prepare('UPDATE shortcuts SET sort_order=? WHERE id=?').bind(i,id)))
 return json({ok:true})
})}
