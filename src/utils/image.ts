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
  const dither=(bayer[(y%4)*4+x%4]/15-0.5)*10
  const gray=(data[offset]+data[offset+1]+data[offset+2])/3
  for(let c=offset;c<offset+3;c++){
   const value=gray+(data[c]-gray)*1.1+dither
   data[c]=Math.round(Math.max(0,Math.min(255,value))*7/255)*255/7
  }
  data[offset+3]=255
 }
}
// 原地填充，调用方独占画布；等比缩放后只有一个方向需要补边。
export function fillEdges(data:Uint8ClampedArray,{width,height}:{width:number,height:number},{x,y,w,h}:{x:number,y:number,w:number,h:number}):void{
 const vertical=w<width
 const length=vertical?h:w,step=vertical?width:1
 const start=y*width+x
 function extend(edge:number,stride:number,count:number){
  if(!count)return
  const offsets=Array.from({length},(_,i)=>(edge+i*step)*4)
  const mean=[0,1,2].map(c=>offsets.reduce((sum,i)=>sum+data[i+c],0)/length)
  for(const i of offsets){
   const color=mean.map((v,c)=>(v+data[i+c])/2)
   color.push(255)
   for(let n=1;n<=count;n++)data.set(color,i+4*n*stride)
  }
 }
 if(vertical){
  extend(start,-1,x)
  extend(start+w-1,1,width-x-w)
  return
 }
 extend(start,-width,y)
 extend(start+(h-1)*width,width,height-y-h)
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
 const width=128,height=48,grid=coverCanvas(width,height)
 const image=await decodeImage(file)
 try{
  const scale=Math.min(width/image.width,height/image.height)
  const w=Math.max(1,Math.round(image.width*scale)),h=Math.max(1,Math.round(image.height*scale))
  const x=Math.floor((width-w)/2),y=Math.floor((height-h)/2)
  grid.fillStyle='#252957';grid.fillRect(0,0,width,height)
  grid.drawImage(image,x,y,w,h)
  const pixels=grid.getImageData(0,0,width,height)
  fillEdges(pixels.data,grid.canvas,{x,y,w,h})
  pixelateRgba(pixels.data,width,height)
  grid.putImageData(pixels,0,0)
 }finally{image.close()}
 const output=coverCanvas(width*4,height*4)
 output.imageSmoothingEnabled=false
 output.drawImage(grid.canvas,0,0,output.canvas.width,output.canvas.height)
 const png=await new Promise<Blob|null>(resolve=>output.canvas.toBlob(resolve,'image/png'))
 if(!png)throw Error('像素封面编码失败')
 return prepareImageForUpload(png)
}
