import {json,getSettings,listPosts,listLinks,type PagesContext} from './_shared'
export async function onRequestGet({env:{DB}}:PagesContext){
 const [posts,shortcuts,settings,meta]=await Promise.all([listPosts(DB),listLinks(DB),getSettings(DB),DB.prepare("SELECT CAST(value AS INTEGER) AS coins FROM site_meta WHERE key='coins'").first<{coins:number}>()])
 if(!meta)return json({error:'缺少站点数据，请检查迁移'},503)
 return json({posts,shortcuts,settings,coins:meta.coins})
}

