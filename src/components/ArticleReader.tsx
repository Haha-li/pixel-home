import {notifyToast} from './PixelConfirm'
import {CodeBlock,MarkdownView,extractHeadings} from './MarkdownView'
import {useState,useEffect,useRef,useMemo} from 'react'
import type {BlogPost} from '../types'
import {Block} from './HeroStage'
import {Cover,Icon} from './PixelArt'
function Lightbox({src,alt,close}:{src:string,alt:string,close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const dialog=ref.current
  dialog?.showModal()
  return ()=>dialog?.close()
 },[])
 return <dialog className="pixel-lightbox" ref={ref} aria-label="图片预览" onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
  <figure><img src={src} alt={alt} referrerPolicy="no-referrer"/><figcaption>{alt}<button type="button" aria-label="关闭图片预览" onClick={close}>关闭 ×</button></figcaption></figure>
 </dialog>
}
function locate(id:string){
 document.getElementById(id)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
export function ArticleReader({post,back,like,count,prev,next,onOpen}:{prev?:BlogPost,next?:BlogPost,onOpen:(p:BlogPost)=>void,post:BlogPost,back:()=>void,like:()=>void,count:number}){
 const [progress,set]=useState(0),[copied,setCopied]=useState(false)
 const [zoom,setZoom]=useState<{src:string,alt:string}|null>(null),timer=useRef<number>(undefined)
 const content=post.body.join('\n\n'),headings=useMemo(()=>extractHeadings(content),[content])
 useEffect(()=>()=>clearTimeout(timer.current),[])
 async function copyLink(){
  try{
   await navigator.clipboard.writeText(location.href)
   clearTimeout(timer.current);setCopied(true);timer.current=window.setTimeout(()=>setCopied(false),1800)
  }catch(error){console.warn('复制链接失败',error);notifyToast('复制失败，请手动复制地址栏链接','err')}
 }
 useEffect(()=>{function sync(){const max=document.documentElement.scrollHeight-innerHeight;set(max>0?scrollY/max:1)}sync();window.addEventListener('scroll',sync);window.addEventListener('resize',sync);return ()=>{window.removeEventListener('scroll',sync);window.removeEventListener('resize',sync)}},[])
 const pct=Math.min(100,Math.max(0,Math.round(progress*100)))
 return <article className="pixel-card"><div className="readerbar">
  <button type="button" onClick={back}>← 返回</button>
  <div className="read-meter" role="progressbar" aria-label="阅读进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
   <div className="stat-bar read-track">
    <div className={'stat-fill '+(pct===100?'year':'hp')} style={{width:pct+'%'}}/>
    <span className="read-runner" style={{left:pct+'%'}} aria-hidden="true"><Icon name="hero" size={18}/></span>
   </div>
   <span className={'read-flag'+(pct===100?' done':'')} aria-hidden="true">⚑</span>
   <b className="read-pct">{pct}%</b>
  </div>
  <button type="button" onClick={copyLink} aria-live="polite">{copied?'已复制 ✓':'复制链接'}</button></div><h1>{post.title}</h1><small>{post.date} · {post.category} · {post.minutes} 分钟</small><Cover id={post.cover}/>
 {headings.length>=2&&<details className="toc" open><summary>文章目录 · {headings.length} 节</summary>
  {headings.map(h=><button type="button" key={h.id} data-level={h.level} onClick={()=>locate(h.id)}>{h.text}</button>)}
 </details>}
 <MarkdownView content={content} withIds onImageClick={(src,alt)=>setZoom({src,alt})}/>
 {zoom&&<Lightbox {...zoom} close={()=>setZoom(null)}/>}
 {post.code&&<CodeBlock code={post.code}/>}{post.tip&&<blockquote>★ {post.tip}</blockquote>}<div className="flex items-center gap-4"><Block hit={like} count={count}/>顶一下 · {count}</div>
 {(prev||next)&&<div className="post-pager">
  {prev&&<button onClick={()=>onOpen(prev)}>← 上一篇：{prev.title}</button>}
  {next&&<button onClick={()=>onOpen(next)}>下一篇：{next.title} →</button>}
 </div>}
 </article>
}

