export const MAX_IMAGE_BYTES=750*1024
export const ALLOWED_IMAGE_TYPES=new Set(['image/png','image/jpeg','image/webp','image/gif'])

// 每次压缩独占画布，避免并发编码相互覆盖。
async function compress(file:Blob):Promise<Blob>{
 const image=await createImageBitmap(file).catch(error=>{throw Error('无法读取图片，请换用 PNG 或 JPEG',{cause:error})})
 const canvas=document.createElement('canvas')
 try{
  const scale=Math.min(1,1600/Math.max(image.width,image.height))
  canvas.width=Math.max(1,Math.round(image.width*scale))
  canvas.height=Math.max(1,Math.round(image.height*scale))
  const context=canvas.getContext('2d')
  if(!context)throw Error('浏览器无法压缩图片')
  context.drawImage(image,0,0,canvas.width,canvas.height)
 }finally{image.close()}
 for(const [type,quality] of [['image/webp',0.82],['image/webp',0.65],['image/jpeg',0.8],['image/jpeg',0.6]] as const){
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,type,quality))
  if(blob&&blob.size<=MAX_IMAGE_BYTES&&ALLOWED_IMAGE_TYPES.has(blob.type))return blob
 }
 throw Error('图片压缩失败或仍超过 750KB，请裁剪后再试')
}
export async function prepareImageForUpload(file:Blob):Promise<Blob>{
 if(!file.size)throw Error('图片内容为空')
 if(file.type==='image/gif'&&file.size>MAX_IMAGE_BYTES)throw Error('GIF 动图不能超过 750KB')
 if(ALLOWED_IMAGE_TYPES.has(file.type)&&file.size<=MAX_IMAGE_BYTES)return file
 return compress(file)
}
