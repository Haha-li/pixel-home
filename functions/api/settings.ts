import {admin,autoCleanupImages,getSettings,input,json,validateSettingsInput,type PagesContext} from './_shared'
export async function onRequestGet(c:PagesContext){return json(await getSettings(c.env.DB))}
export function onRequestPut(c:PagesContext){return admin(c,async()=>{
 const data=await input(c.request)
 if(!validateSettingsInput(data))return json({error:'配置不合法，请核对文案、友链链接和属性范围'},400)
 await c.env.DB.prepare("INSERT INTO site_meta(key,value) VALUES('settings',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(JSON.stringify(data)).run()
 await autoCleanupImages(c.env.DB)
 return json({ok:true})
})}
