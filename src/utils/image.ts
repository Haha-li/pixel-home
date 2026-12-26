export const MAX_IMAGE_BYTES=750*1024
export const ALLOWED_IMAGE_TYPES=new Set(['image/png','image/jpeg','image/webp','image/gif'])

function decodeImage(file:Blob){
 return createImageBitmap(file).catch(error=>{throw Error('无法读取图片，请换用 PNG 或 JPEG',{cause:error})})
}
// 每次压缩独占画布，避免并发编码相互覆盖。
async function compress(file:Blob):Promise<Blob>{
 const image=await decodeImage(file)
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

const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
// 原地转换，调用方须独占像素缓冲区。
export function pixelateRgba(data:Uint8ClampedArray,width:number,height:number):void{
 for(let i=0;i<width*height;i++){
  const offset=i*4,x=i%width,y=Math.floor(i/width)
  const dither=(bayer[(y%4)*4+x%4]/15-0.5)*24
  const gray=(data[offset]+data[offset+1]+data[offset+2])/3
  for(let c=offset;c<offset+3;c++){
   const value=gray+(data[c]-gray)*1.15+dither
   data[c]=Math.round(value/51)*51
  }
  data[offset+3]=255
 }
}
function coverCanvas(width:number,height:number){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 const context=canvas.getContext('2d')
 if(!context)throw Error('浏览器无法绘制像素封面')
 return context
}
// 每次生成使用独立画布，只上传转换后的 PNG。
export async function generatePixelCover(file:Blob):Promise<Blob>{
 if(!file.size)throw Error('图片内容为空')
 let grid:CanvasRenderingContext2D
 const image=await decodeImage(file)
 try{
  const scale=Math.min(80/image.width,30/image.height)
  const width=Math.max(1,Math.round(image.width*scale)),height=Math.max(1,Math.round(image.height*scale))
  grid=coverCanvas(width,height)
  grid.fillStyle='#252957';grid.fillRect(0,0,width,height)
  grid.drawImage(image,0,0,width,height)
 }finally{image.close()}
 const {width,height}=grid.canvas
 const pixels=grid.getImageData(0,0,width,height)
 pixelateRgba(pixels.data,width,height)
 grid.putImageData(pixels,0,0)
 const output=coverCanvas(width*6,height*6)
 output.imageSmoothingEnabled=false
 output.drawImage(grid.canvas,0,0,output.canvas.width,output.canvas.height)
 const png=await new Promise<Blob|null>(resolve=>output.canvas.toBlob(resolve,'image/png'))
 if(!png)throw Error('像素封面编码失败')
 return prepareImageForUpload(png)
}
