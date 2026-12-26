import {useEffect,useState} from 'react'
import {distributeMasonry} from '../data/posts'
import type {BlogPost} from '../types'
import {Cover} from './PixelArt'
export function PostGrid(p:{filtered:boolean,moreCount:number,onViewAll:()=>void,items:BlogPost[],likes:Record<string,number>,open:(post:BlogPost)=>void}){
 const [media]=useState(()=>typeof window==='undefined'?null:window.matchMedia('(max-width: 650px)'))
 const [narrow,setNarrow]=useState(Boolean(media?.matches))
 useEffect(()=>{
  if(!media)return
  const sync=()=>setNarrow(media.matches)
  media.addEventListener('change',sync)
  return ()=>media.removeEventListener('change',sync)
 },[media])
 const columns=distributeMasonry(p.items,narrow?1:2)
 return <div id="posts" className="posts">
  {!p.items.length?<p className="pixel-card widget">{p.filtered?'没有匹配的文章，请更换关键词或分类。':'暂无文章，请前往管理端发布。'}</p>:
   <div className="posts-masonry">{columns.map((column,i)=><div className="posts-col" key={i}>
    {column.map(post=><button key={post.id} className="pixel-card post" onClick={()=>p.open(post)}><Cover id={post.cover}/><div className="copy"><small><strong>{post.category}</strong>　{post.date}<b className="float-right">♥ {p.likes[post.id]||0}</b></small><h2>{post.title}</h2><p>{post.summary}</p></div></button>)}
   </div>)}</div>}
 {p.moreCount>0&&<button className="more-posts" onClick={p.onViewAll}>查看全部文章（共 {p.moreCount} 篇）↗</button>}
 </div>}
