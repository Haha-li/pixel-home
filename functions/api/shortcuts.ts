import {admin,input,json,listLinks,validateShortcutInput,type PagesContext} from './_shared'
export async function onRequestGet(c:PagesContext){return json(await listLinks(c.env.DB))}
export function onRequestPost(c:PagesContext){return admin(c,async()=>{
 const s=await input(c.request)
 if(!validateShortcutInput(s))return json({error:'请输入有效名称与 HTTP(S) 地址'},400)
 await c.env.DB.prepare('INSERT INTO shortcuts(name,url) VALUES(?,?)').bind(s.name.trim(),s.url).run()
 return json({ok:true},201)
})}
