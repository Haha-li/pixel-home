import {isHttpUrl as safeHttpUrl} from '../utils/storage'
﻿import {useEffect,useState,useRef,type ReactNode} from 'react'

export function estimateMinutes(text:string){
 const count=text.match(/[\p{Script=Han}]|[a-zA-Z0-9]+/gu)?.length || 0
 return Math.max(1,Math.ceil(count/300))
}
export {safeHttpUrl}
export function isSafeImageUrl(url:string){return safeHttpUrl(url)||/^\/api\/images\/[a-zA-Z0-9_-]+$/.test(url)}
export function extractSummary(text:string,max=90){
 const plain=text.replace(/```[\s\S]*?```/g,' ').replace(/!?\[([^\]]*)\]\([^)]*\)/g,'$1')
  .replace(/^(?:#{1,3}|>|[-*]|\d+\.)\s+|^---$/gm,'').replace(/[*`]/g,'').replace(/\s+/g,' ').trim()
 return Array.from(plain).slice(0,max).join('')
}
type Options={withIds?:boolean,onImageClick?:(src:string,alt:string)=>void}
const heading=/^(#{1,3})\s+(.+)/
export function extractHeadings(content:string){
 const headings:{id:string,level:2|3,text:string}[]=[]
 let fenced=false
 for(const line of content.replaceAll('\r\n','\n').split('\n')){
  if(fenced){if(line==='```')fenced=false;continue}
  if(line.startsWith('```')){fenced=true;continue}
  const match=heading.exec(line)
  if(!match||match[1].length===1)continue
  const text=match[2].replace(/!?\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/[*`]/g,'').trim()
  headings.push({id:`h-${headings.length}`,level:match[1].length===2?2:3,text})
 }
 return headings
}
function mark(token:string,key:number,onImageClick:Options['onImageClick']){
 if(token.startsWith('**'))return <strong key={key}>{token.slice(2,-2)}</strong>
 if(token.startsWith('*'))return <em key={key}>{token.slice(1,-1)}</em>
 if(token.startsWith('`'))return <code key={key}>{token.slice(1,-1)}</code>
 const split=token.indexOf(']('),label=token.slice(token.indexOf('[')+1,split),url=token.slice(split+2,-1)
 if(!(token.startsWith('!')?isSafeImageUrl(url):safeHttpUrl(url)))return label
 if(token.startsWith('!')){
  const img=<img key={key} alt={label} src={url} loading="lazy" referrerPolicy="no-referrer" className={onImageClick?'zoomable':undefined}/>
  return onImageClick?<button type="button" className="zoom-image" aria-label={'放大图片：'+label} key={key} onClick={()=>onImageClick(url,label)}>{img}</button>:img
 }
 return <a key={key} href={url} target="_blank" rel="noopener noreferrer">{label}</a>
}
function inline(line:string,options:Options){
 return line.split(/(!?\[[^\[\]\n]*\]\([^\s)]+\)|`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).map((v,i)=>i%2?mark(v,i,options.onImageClick):v)
}
function block(line:string,key:number,options:Options & {index:number}){
 const h=heading.exec(line)
 if(h){const Tag=(['h1','h2','h3'] as const)[h[1].length-1];return <Tag key={key} id={options.withIds&&Tag!=='h1'?`h-${options.index++}`:undefined}>{inline(h[2],options)}</Tag>}
 if(line.trim()==='---')return <hr key={key}/>
 if(line.startsWith('> '))return <blockquote key={key}>{inline(line.slice(2),options)}</blockquote>
 return <p key={key}>{inline(line,options)}</p>
}
export function CodeBlock({code}:{code:string}){
 const [status,setStatus]=useState('复制')
 const timer=useRef<number>(undefined)
 useEffect(()=>()=>clearTimeout(timer.current),[])
 async function copy(){
  clearTimeout(timer.current)
  setStatus('复制中…')
  try{
   await navigator.clipboard.writeText(code)
   setStatus('已复制 ✓')
   timer.current=window.setTimeout(()=>setStatus('复制'),1800)
  }catch(error){
   console.error('复制失败',error)
   setStatus('复制失败，请手动复制')
  }
 }
 return <div className="code-wrap">
  <button type="button" disabled={status==='复制中…'} onClick={copy} aria-live="polite">{status}</button>
  <pre><code>{code}</code></pre>
 </div>
}
function renderLines(lines:string[],props:Options){
 const options={...props,index:0}
 const nodes:ReactNode[]=[]
 let i=0
 while(i<lines.length){
  const start=i,line=lines[i++]
  if(!line.trim())continue
  if(line.startsWith('```')){
   const end=lines.indexOf('```',i)
   nodes.push(<CodeBlock key={start} code={lines.slice(i,end<0?lines.length:end).join('\n')}/>)
   i=end<0?lines.length:end+1;continue
  }
  const list=/^(?:[-*]|\d+\.)\s+/.test(line)
  if(!list){nodes.push(block(line,start,options));continue}
  const ordered=/^\d/.test(line),Tag=ordered?'ol':'ul',pattern=ordered?/^\d+\.\s+/:/^[-*]\s+/
  while(i<lines.length&&pattern.test(lines[i]))i++
  nodes.push(<Tag key={start}>{lines.slice(start,i).map((v,j)=><li key={j}>{inline(v.replace(pattern,''),options)}</li>)}</Tag>)
 }
 return nodes
}
export function MarkdownView({content,...options}:{content:string}&Options){
 return <div className="md-view">{renderLines(content.replaceAll('\r\n','\n').split('\n'),options)}</div>
}
