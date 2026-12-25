import {CodeBlock,MarkdownView} from './MarkdownView'
import {useState,useEffect} from 'react'
import type {BlogPost} from '../types'
import {Block} from './HeroStage'
import {Cover} from './PixelArt'
export function ArticleReader({post,back,like,count,prev,next,onOpen}:{prev?:BlogPost,next?:BlogPost,onOpen:(p:BlogPost)=>void,post:BlogPost,back:()=>void,like:()=>void,count:number}){
 const [progress,set]=useState(0)
 useEffect(()=>{function sync(){const max=document.documentElement.scrollHeight-innerHeight;set(max>0?scrollY/max:1)}sync();window.addEventListener('scroll',sync);window.addEventListener('resize',sync);return ()=>{window.removeEventListener('scroll',sync);window.removeEventListener('resize',sync)}},[])
 return <article className="pixel-card"><div className="readerbar"><button onClick={back}>← 返回</button><progress value={progress}/>⚑</div><h1>{post.title}</h1><small>{post.date} · {post.category} · {post.minutes} 分钟</small><Cover id={post.cover}/><MarkdownView content={post.body.join('\n\n')}/>{post.code&&<CodeBlock code={post.code}/>}{post.tip&&<blockquote>★ {post.tip}</blockquote>}<div className="flex items-center gap-4"><Block hit={like} count={count}/>顶一下 · {count}</div>
 {(prev||next)&&<div className="post-pager">
  {prev&&<button onClick={()=>onOpen(prev)}>← 上一篇：{prev.title}</button>}
  {next&&<button onClick={()=>onOpen(next)}>下一篇：{next.title} →</button>}
 </div>}
 </article>
}

