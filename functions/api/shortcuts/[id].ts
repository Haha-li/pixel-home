import {admin,input,json,remove,validateShortcutInput,type PagesContext} from '../_shared'
export function onRequestDelete(c:PagesContext){return admin(c,()=>remove(c,'shortcuts'))}
export function onRequestPut(c:PagesContext){return admin(c,async()=>{
 const s=await input(c.request)
 if(!validateShortcutInput(s))return json({error:'请输入有效名称与 HTTP(S) 或 mailto: 地址'},400)
 const result=await c.env.DB.prepare('UPDATE shortcuts SET name=?,url=? WHERE id=?').bind(s.name.trim(),s.url.trim(),c.params.id).run()
 return result.meta.changes?json({ok:true}):json({error:'记录不存在'},404)
})}
