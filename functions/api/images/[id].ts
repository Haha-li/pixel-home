import {json,type PagesContext} from '../_shared'

export async function onRequestGet(c:PagesContext){
 const {id}=c.params
 if(!/^[a-zA-Z0-9_-]{8,64}$/.test(id))return json({error:'图片编号无效'},400)
 const row=await c.env.DB.prepare('SELECT mime,data FROM images WHERE id=?').bind(id)
  .first<{mime:string,data:number[]}>().catch(error=>{
   if(error instanceof Error&&error.message.includes('no such table'))return null
   throw error
  })
 if(!row)return json({error:'图片不存在'},404)
 return new Response(new Uint8Array(row.data),{headers:{
  'Content-Type':row.mime,'Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff'
 }})
}
