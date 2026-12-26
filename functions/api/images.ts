import {admin,cleanupUnusedImages,json,type PagesContext} from './_shared'
export function onRequestDelete(c:PagesContext){return admin(c,async()=>json(await cleanupUnusedImages(c.env.DB)))}
import {MAX_IMAGE_BYTES} from '../../src/utils/image'
export {MAX_IMAGE_BYTES}

export function detectImageMime(bytes:Uint8Array):string|null{
 const head=String.fromCharCode(...bytes.subarray(0,12))
 if(head.startsWith('\x89PNG\r\n\x1a\n'))return 'image/png'
 if(head.startsWith('\xff\xd8\xff'))return 'image/jpeg'
 if(head.startsWith('GIF8'))return 'image/gif'
 if(head.startsWith('RIFF')&&head.slice(8)==='WEBP')return 'image/webp'
 return null
}
export function onRequestPost(c:PagesContext){return admin(c,async()=>{
 const {request,env:{DB}}=c
 const type=request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
 const tooLarge=()=>json({error:'图片不能超过 750KB'},413)
 if(Number(request.headers.get('content-length'))>MAX_IMAGE_BYTES)return tooLarge()
 const bytes=new Uint8Array(await request.arrayBuffer())
 if(!bytes.length)return json({error:'图片内容为空'},400)
 if(bytes.length>MAX_IMAGE_BYTES)return tooLarge()
 const mime=detectImageMime(bytes)
 if(!mime||type!==mime)return json({error:'请上传格式正确的 PNG、JPEG、WebP 或 GIF 图片'},400)
 // 现有 Pages 部署不会自动运行 D1 迁移，首次并发上传也可安全建表。
 await DB.prepare('CREATE TABLE IF NOT EXISTS images (id TEXT PRIMARY KEY, mime TEXT NOT NULL, data BLOB NOT NULL, created_at INTEGER NOT NULL DEFAULT (unixepoch()))').run()
 const id=crypto.randomUUID().replace(/-/g,'')
 await DB.prepare('INSERT INTO images(id,mime,data) VALUES(?,?,?)').bind(id,mime,bytes).run()
 return json({id,url:'/api/images/'+id},201)
})}
