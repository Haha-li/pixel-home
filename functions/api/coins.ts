import {json,type PagesContext} from './_shared'
export async function onRequestPost(c:PagesContext){
 const raw=await c.request.text()
 let delta=1
 if(raw){
  try{delta=JSON.parse(raw)?.delta}catch(error){if(error instanceof SyntaxError)return json({error:'请求格式错误'},400);throw error}
 }
 if(!Number.isSafeInteger(delta)||delta<1||delta>100)return json({error:'金币数量应为 1 至 100 的整数'},400)
 const row=await c.env.DB.prepare("UPDATE site_meta SET value=value+? WHERE key='coins' RETURNING CAST(value AS INTEGER) AS coins").bind(delta).first()
 return row?json(row):json({error:'缺少金币记录'},503)
}
