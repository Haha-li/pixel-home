import type {ReactNode} from 'react'

export function estimateMinutes(text:string){
 const count=text.match(/[\p{Script=Han}]|[a-zA-Z0-9]+/gu)?.length || 0
 return Math.max(1,Math.ceil(count/300))
}
export function safeHttpUrl(url:string){return /^https?:\/\//i.test(url)&&URL.canParse(url)}
export function extractSummary(text:string,max=90){
 const plain=text.replace(/```[\s\S]*?```/g,' ').replace(/!?\[([^\]]*)\]\([^)]*\)/g,'$1')
  .replace(/^(?:#{1,3}|>|[-*]|\d+\.)\s+|^---$/gm,'').replace(/[*`]/g,'').replace(/\s+/g,' ').trim()
 return Array.from(plain).slice(0,max).join('')
}
function mark(token:string,key:number){
 if(token.startsWith('**'))return <strong key={key}>{token.slice(2,-2)}</strong>
 if(token.startsWith('*'))return <em key={key}>{token.slice(1,-1)}</em>
 if(token.startsWith('`'))return <code key={key}>{token.slice(1,-1)}</code>
 const split=token.indexOf(']('),label=token.slice(token.indexOf('[')+1,split),url=token.slice(split+2,-1)
 if(!safeHttpUrl(url))return label
 if(token.startsWith('!'))return <img key={key} alt={label} src={url} loading="lazy" referrerPolicy="no-referrer"/>
 return <a key={key} href={url} target="_blank" rel="noopener noreferrer">{label}</a>
}
function inline(line:string){
 return line.split(/(!?\[[^\[\]\n]*\]\([^\s)]+\)|`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).map((v,i)=>i%2?mark(v,i):v)
}
function block(line:string,key:number){
 const h=/^(#{1,3})\s+(.+)/.exec(line)
 if(h){const Tag=(['h1','h2','h3'] as const)[h[1].length-1];return <Tag key={key}>{inline(h[2])}</Tag>}
 if(line.trim()==='---')return <hr key={key}/>
 if(line.startsWith('> '))return <blockquote key={key}>{inline(line.slice(2))}</blockquote>
 return <p key={key}>{inline(line)}</p>
}
function renderLines(lines:string[]){
 const nodes:ReactNode[]=[]
 let i=0
 while(i<lines.length){
  const start=i,line=lines[i++]
  if(!line.trim())continue
  if(line.startsWith('```')){
   const end=lines.indexOf('```',i)
   nodes.push(<pre key={start}><code>{lines.slice(i,end<0?lines.length:end).join('\n')}</code></pre>)
   i=end<0?lines.length:end+1;continue
  }
  const list=/^(?:[-*]|\d+\.)\s+/.test(line)
  if(!list){nodes.push(block(line,start));continue}
  const ordered=/^\d/.test(line),Tag=ordered?'ol':'ul',pattern=ordered?/^\d+\.\s+/:/^[-*]\s+/
  while(i<lines.length&&pattern.test(lines[i]))i++
  nodes.push(<Tag key={start}>{lines.slice(start,i).map((v,j)=><li key={j}>{inline(v.replace(pattern,''))}</li>)}</Tag>)
 }
 return nodes
}
export function MarkdownView({content}:{content:string}){
 return <div className="md-view">{renderLines(content.replaceAll('\r\n','\n').split('\n'))}</div>
}
