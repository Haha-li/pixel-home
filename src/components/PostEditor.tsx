import {COVER_IDS,COVER_LABELS,isCustomCover} from '../types'
﻿import {useEffect,useRef,useState} from 'react'
import type {BlogPost,CoverId} from '../types'
import {getCountdownDays} from '../utils/theme'
import type {Draft} from '../utils/api'
import {ALLOWED_IMAGE_TYPES,generatePixelCover,prepareImageForUpload} from '../utils/image'
import {getCategories} from '../data/posts'
import {askConfirm} from './PixelConfirm'
import {Cover} from './PixelArt'
import {MarkdownView,estimateMinutes,extractSummary} from './MarkdownView'

const tools=[['H2','## ',''],['H3','### ',''],['加粗','**','**'],['斜体','*','*'],['行内代码','`','`'],['代码块','```\n','\n```'],['引用','> ',''],['列表','- ',''],['链接','[','](https://example.com)'],['分割线','---','']]
import type {DirtyProps,Feedback} from './AdminPanel'
export function publicationSummary(summary:string,text:string,title:string){return summary.trim()||extractSummary(text)||title.trim()}
type EditorProps=Feedback & {uploadImage:(blob:Blob)=>Promise<{id:string,url:string}>}
type Props=EditorProps & DirtyProps & {posts:BlogPost[],publish:(draft:Draft,id?:string)=>Promise<boolean>,remove:(id:string)=>void}
export function PostEditor({dirtyRef:dirty,posts,publish,remove,busy,notify,uploadImage}:Props){
 const [active,setActive]=useState<BlogPost>(),[version,reset]=useState(0)
 async function switchTo(post?:BlogPost):Promise<boolean>{
  if(dirty.current&&!await askConfirm({title:'未保存的文章',message:'当前文章尚未保存，确认放弃修改？',cancelText:'继续编辑',confirmText:'放弃修改',danger:true}))return false
  dirty.current=false;setActive(post);reset(v=>v+1)
  return true
 }
 return <div className="studio grid gap-6 lg:grid-cols-[260px_1fr]">
  <div className="library min-w-0"><button className="gold w-full" onClick={async()=>{if(await switchTo()){notify('已切换到新建文章');requestAnimationFrame(()=>document.querySelector<HTMLInputElement>('.writer .headline')?.focus())}}}>＋ 新建文章</button>
   <h3 className="my-4 font-bold">已发布 · {posts.length}</h3>
   {posts.map(p=><div className="library-row" key={p.id}><button aria-pressed={active?.id===p.id} onClick={()=>switchTo(p)}>{p.title}<small>{p.category} · {p.date}</small></button><button className="danger" onClick={()=>remove(p.id)}>删除</button></div>)}
  </div>
  <Writer uploadImage={uploadImage} busy={busy} notify={notify} key={version} post={posts.find(p=>p.id===active?.id)} categories={getCategories(posts).slice(1)} changed={()=>{dirty.current=true}} submit={async draft=>{
   const id=posts.find(p=>p.id===active?.id)?.id
   if(await publish(draft,id)){dirty.current=false;await switchTo()}
  }}/>
 </div>
}
type WriterProps=EditorProps & {post?:BlogPost,categories:string[],changed:()=>void,submit:(draft:Draft)=>Promise<void>}
function todayInput(){
 const d=new Date()
 return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
}
function Writer({post,categories,changed,submit,busy,notify,uploadImage}:WriterProps){
 const [date,setDate]=useState(()=>post?.date?post.date.replaceAll('.','-'):todayInput())
 const [view,show]=useState('写作'),[title,setTitle]=useState(post?.title||''),[category,setCategory]=useState(post?.category||'')
 const [cover,setCover]=useState<CoverId>(post?.cover||'cave'),[summary,setSummary]=useState(post?.summary||'')
 const [text,write]=useState(post?.body.join('\n\n')||''),[code,setCode]=useState(post?.code||''),[tip,setTip]=useState(post?.tip||'')
 const ref=useRef<HTMLTextAreaElement>(null),minutes=estimateMinutes(text)
 const fileRef=useRef<HTMLInputElement>(null),[uploading,setUploading]=useState(false)
 const [customCovers,setCustomCovers]=useState<CoverId[]>(()=>isCustomCover(post?.cover)?[post.cover]:[])
 const coverRef=useRef<HTMLInputElement>(null),[generatingCover,setGeneratingCover]=useState(false)
 async function handleCoverFile(file:File){
  if(generatingCover)return
  setGeneratingCover(true);notify('正在生成像素封面…')
  try{
   const {url}=await uploadImage(await generatePixelCover(file))
   if(!coverRef.current)return
   if(!isCustomCover(url))throw Error('封面地址无效')
   setCustomCovers(list=>list.includes(url)?list:[...list,url])
   setCover(url);changed();notify('像素封面已生成','ok')
  }catch(error){if(coverRef.current)notify(String(error),'err')}
  finally{setGeneratingCover(false)}
 }
 const [imgMenu,setImgMenu]=useState(false),menuRef=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  if(!imgMenu)return
  function outside(e:PointerEvent){if(e.target instanceof Node&&!menuRef.current?.contains(e.target))setImgMenu(false)}
  function escape(e:KeyboardEvent){if(e.key==='Escape')setImgMenu(false)}
  document.addEventListener('pointerdown',outside)
  document.addEventListener('keydown',escape)
  return ()=>{
   document.removeEventListener('pointerdown',outside)
   document.removeEventListener('keydown',escape)
  }
 },[imgMenu])
 function replaceSelection(el:HTMLTextAreaElement,content:string,range:[number,number]){
  const {selectionStart:a,selectionEnd:b,scrollTop}=el,pageY=window.scrollY
  write(prev=>prev.slice(0,a)+content+prev.slice(b));changed()
  requestAnimationFrame(()=>{
   if(ref.current!==el)return
   el.focus({preventScroll:true})
   el.setSelectionRange(...range)
   el.scrollTop=scrollTop
   if(window.scrollY!==pageY)window.scrollTo(window.scrollX,pageY)
  })
 }
 // 上传期间允许继续写作，完成时以当前编辑器的正文和选区为准。
 async function handleImage(file:File){
  if(uploading)return notify('请等当前图片上传完成')
  setUploading(true);notify('正在上传图片…')
  try{
   const {url}=await uploadImage(await prepareImageForUpload(file))
   const el=ref.current
   if(!el)return
   const alt=file.name.replace(/\.[^.]+$/,'').replace(/[\[\]()\r\n]/g,'').trim()||'图片'
   const {selectionStart:a,selectionEnd:b,value}=el
   const before=a&&value[a-1]!=='\n'?'\n':''
   const after=value[b]==='\n'?'':'\n'
   const content=`${before}![${alt}](${url})${after}`
   const end=a+content.length
   replaceSelection(el,content,[end,end]);notify('图片已上传并插入','ok')
  }catch(error){if(ref.current)notify(String(error),'err')}
  finally{setUploading(false)}
 }
 function receiveImage(data:DataTransfer,event:{preventDefault():void}){
  const item=Array.from(data.items||[]).find(i=>i.kind==='file'&&i.type.startsWith('image/'))
  const file=item?.getAsFile()||Array.from(data.files).find(f=>f.type.startsWith('image/'))
  if(!file)return
  event.preventDefault();void handleImage(file)
 }
 function insert([label,left,right]:string[]){
  const el=ref.current
  if(!el)return
  const a=el.selectionStart,b=el.selectionEnd,selection=text.slice(a,b)
  const block=!right||label==='代码块'
  const prefix=block&&a>0&&text[a-1]!=='\n'?'\n':''
  const suffix=block?'\n':''
  const value=label==='分割线'?'':selection||label
  const start=a+prefix.length+left.length
  replaceSelection(el,prefix+left+value+right+suffix,[start,start+value.length]);notify('已插入：'+label)
 }
 function publish(){
  if(generatingCover)return notify('请等封面生成完成再保存','err')
  if(uploading)return notify('请等图片上传完成再保存','err')
  if(!title.trim())return notify('请先填写文章标题','err')
  if(!text.trim())return notify('请先填写正文','err')
  if(!category.trim()||category.trim()==='全部')return notify('请输入有效分类，不能使用“全部”。','err')
  if(getCountdownDays(date)===null)return notify('请选择有效的发布日期','err')
  const body=text.trim().split('\n\n')
  if(body.some(s=>s.length>50000))return notify('单段不能超过 50000 字，请用空行分段。','err')
  void submit({title,category,date:date.replaceAll('-','.'),cover,summary:publicationSummary(summary,text,title),body:body.every(s=>s.trim())?body:[text.trim()],minutes,code,tip})
 }
 return <form className="writer min-w-0 grid gap-5" onChange={changed} onSubmit={e=>{e.preventDefault();publish()}}>
  <div className="flex flex-wrap gap-3 items-center"><h2>{post?'编辑文章':'新建文章'}</h2><small className="grow">{text.replace(/\s/g,'').length} 字 · 约 {minutes} 分钟</small>
  <div className="flex gap-1 flex-wrap">{['写作','分屏预览','纯预览'].map(v=><button key={v} type="button" disabled={(uploading||generatingCover)&&v==='纯预览'} aria-pressed={view===v} onClick={()=>show(v)}>{v}</button>)}</div></div>
  {view!=='纯预览'&&<>
   <input className="headline" aria-label="文章标题" placeholder="写下一个好标题…" value={title} maxLength={160} onChange={e=>setTitle(e.target.value)}/>
   <div className="grid gap-4 md:grid-cols-[1fr_2fr]"><div><label>文章分类<input placeholder="输入或选择分类" value={category} maxLength={32} onChange={e=>setCategory(e.target.value)}/></label>
    <div className="flex flex-wrap gap-2 mt-2">{categories.map(c=><button type="button" key={c} aria-pressed={category===c} onClick={()=>{setCategory(c);changed()}}>{c}</button>)}</div>
    <label className="block mt-3">发布日期<input type="date" required value={date} onChange={e=>setDate(e.target.value)}/></label></div>
    <fieldset disabled={generatingCover}><legend>选择封面</legend><div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
     {COVER_IDS.map(id=><button type="button" className="thumb" key={id} aria-pressed={id===cover} onClick={()=>{setCover(id);changed()}}><Cover id={id}/>{COVER_LABELS[id]}</button>)}
     {customCovers.map((id,i)=><button type="button" className="thumb" key={id} aria-pressed={id===cover} onClick={()=>{setCover(id);changed()}}><Cover id={id}/>{customCovers.length>1?`自定义 ${i+1}`:'自定义像素'}</button>)}
    </div>
    <div className="flex flex-wrap items-center gap-3 mt-3">
     <button type="button" onClick={()=>coverRef.current?.click()}>{generatingCover?'生成中…':'上传生成像素封面'}</button>
     <small>建议 8:3 横图，其他比例会自动融合背景</small>
    </div>
    <input ref={coverRef} hidden type="file" accept="image/*" onChange={e=>{
     const file=e.target.files?.[0];e.target.value=''
     if(file)void handleCoverFile(file)
    }}/></fieldset>
   </div>
   <div><div className="flex justify-between items-center"><label htmlFor="summary">文章摘要（选填） · {summary.length}/600</label><button type="button" onClick={()=>{
     const result=extractSummary(text)
     if(!result)return notify('请先输入可提取的正文文字','err')
     setSummary(result);changed();notify('已从正文提取摘要','ok')
    }}>从正文提取 ↗</button></div><p className="text-sm mt-1">用于首页文章卡片，留空时自动截取正文前 90 字。</p><textarea id="summary" rows={2} placeholder="在首页卡片中展示的简短介绍" maxLength={600} value={summary} onChange={e=>setSummary(e.target.value)}/></div>
  </>}
  <div className={'grid gap-4 '+(view==='分屏预览'?'md:grid-cols-2':'')}>
   {view!=='纯预览'&&<div className="paper"><div className="tools">{tools.map(t=><button key={t[0]} type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>insert(t)}>{t[0]}</button>)}
     <div className="tool-drop" ref={menuRef}>
      <button type="button" disabled={uploading} aria-expanded={imgMenu} aria-haspopup="menu" onMouseDown={e=>e.preventDefault()} onClick={()=>setImgMenu(v=>!v)}>{uploading?'上传中…':'图片 ▾'}</button>
      {imgMenu&&<div className="tool-menu" role="menu" aria-label="插入图片">
       <button type="button" role="menuitem" onMouseDown={e=>e.preventDefault()} onClick={()=>{setImgMenu(false);fileRef.current?.click()}}>上传本地图片</button>
       <button type="button" role="menuitem" onMouseDown={e=>e.preventDefault()} onClick={()=>{setImgMenu(false);insert(['图片','![','](https://example.com/image.png)'])}}>插入图片链接</button>
      </div>}
     </div>
     <input ref={fileRef} type="file" hidden accept={Array.from(ALLOWED_IMAGE_TYPES).join(',')} onChange={e=>{
      const file=e.target.files?.[0];e.target.value=''
      if(file)void handleImage(file)
     }}/>
    </div><textarea ref={ref} aria-label="Markdown 正文" placeholder="从这里开始写作，支持 Markdown，可直接粘贴或拖入图片…"
     onPaste={e=>receiveImage(e.clipboardData,e)} onDragOver={e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()}}
     onDrop={e=>receiveImage(e.dataTransfer,e)} value={text} onChange={e=>write(e.target.value)}/></div>}
   {view!=='写作'&&<div className="paper preview"><h1>{title||'未命名文章'}</h1><small>{date.replaceAll('-','.')} · {category} · {minutes} 分钟</small><Cover id={cover}/><MarkdownView content={text}/>{code&&<pre>{code}</pre>}{tip&&<blockquote>★ {tip}</blockquote>}</div>}
  </div>
  {view!=='纯预览'&&<details><summary>附加内容 · 代码与文末提示（选填）</summary><label>附加代码块<textarea rows={4} value={code} onChange={e=>setCode(e.target.value)}/></label><label>文末提示<input value={tip} onChange={e=>setTip(e.target.value)}/></label></details>}
  <div className="flex justify-end"><button className="gold">{busy==='删除中…'||!busy?(post?'保存修改':'保存并发布'):busy} ↗</button></div>
 </form>
}
