import {json,type PagesContext} from '../../_shared'
export async function onRequestPost(c:PagesContext){
 const row=await c.env.DB.prepare('UPDATE posts SET likes=likes+1 WHERE id=? RETURNING likes').bind(c.params.id).first()
 return row?json(row):json({error:'文章不存在'},404)
}
