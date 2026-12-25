import type {BlogPost} from '../types'
import {Cover} from './PixelArt'
export function PostGrid(p:{items:BlogPost[],likes:Record<string,number>,open:(post:BlogPost)=>void}){return <div id="posts" className="posts">{!p.items.length&&<p className="pixel-card">暂无文章，请前往管理端发布。</p>}{p.items.map(post=><button key={post.id} className="pixel-card post" onClick={()=>p.open(post)}><Cover id={post.cover}/><div className="copy"><small><strong>{post.category}</strong>　{post.date}<b className="float-right">♥ {p.likes[post.id]||0}</b></small><h2>{post.title}</h2><p>{post.summary}</p></div></button>)}</div>}
