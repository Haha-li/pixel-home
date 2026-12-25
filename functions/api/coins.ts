import {json,type PagesContext} from './_shared'
export async function onRequestPost(c:PagesContext){
 const row=await c.env.DB.prepare("UPDATE site_meta SET value=value+1 WHERE key='coins' RETURNING CAST(value AS INTEGER) AS coins").first()
 return row?json(row):json({error:'缺少金币记录'},503)
}
