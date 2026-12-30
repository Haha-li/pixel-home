import {COVER_IDS,COVER_LABELS,isCustomCover} from '../types'
import {isMailtoUrl,isShortcutUrl} from '../utils/storage'
import {generatePixelCover} from '../utils/image'
﻿import {useEffect,useRef,useState} from 'react'
import {defaultSettings,textLimits,validateSettingsInput} from '../data/defaults'
import type {CoverId,SiteSettings,ShortcutItem} from '../types'
import * as api from '../utils/api'

import {Cover,Icon,shortcutIcon} from './PixelArt'
import {PixelDatePicker} from './PixelDatePicker'
import {askConfirm} from './PixelConfirm'
import {PostEditor} from './PostEditor'
type Notice={text:string,kind:'ok'|'err'|'info'}
export type Feedback={busy:string,notify:(text:string,kind?:Notice['kind'])=>void}
export type DirtyProps={dirtyRef:{current:boolean}}
export function AdminPanel({dirtyRef,data,refresh,settings,saveLocalSettings,backHome}:DirtyProps & {backHome:()=>void,settings:SiteSettings,saveLocalSettings:(s:SiteSettings)=>void,data:api.Bootstrap|null,refresh:()=>Promise<void>}){
 const [authed,setAuthed]=useState(false),[busy,setBusy]=useState(''),[message,report]=useState<Notice>()
 function notify(text:string,kind:Notice['kind']='info'){report({text,kind})}
 useEffect(()=>{
  if(!message||message.kind==='err')return
  const timer=setTimeout(()=>report(undefined),3500)
  return ()=>clearTimeout(timer)
 },[message])
 const [section,tab]=useState('settings')
 async function confirmLeave(){
  if(!dirtyRef.current)return true
  if(!await askConfirm({title:'未保存的修改',message:'当前有尚未保存的修改，确认放弃？',cancelText:'继续编辑',confirmText:'放弃修改',danger:true}))return false
  dirtyRef.current=false
  return true
 }
 async function switchSection(next:string){
  if(next===section||!await confirmLeave())return
  tab(next)
 }
 async function run(task:()=>Promise<void>,label='验证中…'){
  setBusy(label);report(undefined)
  try{await task();return true}catch(error){notify(String(error),'err');return false}finally{setBusy('')}
 }
 function login(value:string){return run(async()=>{
  await api.loginAdmin(value)
  setAuthed(true);notify('登录成功','ok')
 },'登录中…')}
 useEffect(()=>{
  try{sessionStorage.removeItem('pixel-admin')}
  catch(error){console.warn('无法清理旧登录信息',error)}
  if(data)void run(async()=>{
   const session=await api.checkAdminSession()
   setAuthed(session.authenticated)
  })
 },[])
 async function logout(){
  const dirty=dirtyRef.current
  if(!await confirmLeave())return
  const ok=await run(async()=>{
   await api.logoutAdmin()
   setVisible(false);setAuthed(false);notify('已退出登录','ok')
  },'退出中…')
  if(!ok)dirtyRef.current=dirty
 }
 function save(task:()=>Promise<unknown>,form?:HTMLFormElement,label='保存'){return run(async()=>{
  await task();form?.reset()
  try{await refresh()}catch(error){throw Error('已写入，请刷新页面核对：'+String(error))}
  notify(label+'成功','ok')
 },label+'中…')}
 async function cleanupImages(){
  if(!await askConfirm({title:'清理未用图片',message:'将永久删除所有未被已保存文章和友链使用的图片，包括未保存草稿中的图片。请先保存所有草稿，确认继续？',confirmText:'确认清理',danger:true}))return
  void run(async()=>{
   const r=await api.cleanupImages()
   notify(`已清理 ${r.deleted} 张未用图片，当前剩余 ${r.remaining} 张（约 ${Math.ceil(r.bytes/1024)} KB）`,'ok')
  },'清理中…')
 }
 async function remove(task:()=>Promise<unknown>){
  if(await askConfirm({title:'确认删除',message:'删除后无法恢复，确认永久删除这条记录？',confirmText:'永久删除',danger:true}))void save(task,undefined,'删除')
 }

 const [visible,setVisible]=useState(false)
 const toast=(busy||message)&&<div role={message?.kind==='err'?'alert':'status'} className={'admin-toast '+(message?.kind||'info')}>
  {busy||message?.text}{!busy&&<button aria-label="关闭提示" onClick={()=>report(undefined)}>×</button>}
 </div>
 if(data&&!authed)return <main className="admin admin-login pixel-card">
  {toast}
  <div className="admin-login-banner"><Cover id="starry"/><span><Icon name="hero" size={56}/></span></div>
  <div className="admin-login-body">
   <h1>控制台登录</h1><p>输入管理员密钥以管理站点与文章</p>
   <form onSubmit={e=>{e.preventDefault();void login(String(new FormData(e.currentTarget).get('token')))}}>
    <label htmlFor="admin-key">管理员密钥</label>
    <div className="token-box">
     <input id="admin-key" type={visible?'text':'password'} name="token" autoComplete="current-password" required placeholder="请输入密钥" disabled={!!busy}/>
     <button type="button" disabled={!!busy} onClick={()=>setVisible(v=>!v)}>{visible?'隐藏':'显示'}</button>
    </div>
    <button className="gold" disabled={!!busy}>{busy||'进入控制台 ↗'}</button>
   </form>
   <button className="back-home" onClick={backHome}>← 返回首页</button>
  </div>
 </main>
 return <main className="admin wrap pixel-card p-6 my-8 [&_input]:border [&_textarea]:border [&_select]:border [&_button]:border-2 [&_button]:px-3 [&_button]:py-1 [&_input]:p-2 [&_textarea]:p-2 [&_input]:bg-white [&_textarea]:bg-white">
 {toast}
 <fieldset disabled={!!busy} onInvalid={e=>notify((e.target as HTMLInputElement).validationMessage,'err')} className="min-w-0">
 <div className="admin-header"><h1><Icon name="hero"/>控制台</h1><button aria-pressed={section==='settings'} onClick={()=>switchSection('settings')}>站点设置</button>
 {data&&<><button aria-pressed={section==='posts'} onClick={()=>switchSection('posts')}>文章管理</button><button aria-pressed={section==='links'} onClick={()=>switchSection('links')}>快捷入口</button><button type="button" onClick={cleanupImages}>清理未用图片</button><button onClick={logout}>退出登录</button></>}</div>
 {!data&&<p className="mb-4 text-sm text-stone-600">离线预览 · 当前修改仅保存在本机浏览器</p>}
  {section==='settings'||!data?<SettingsForm dirtyRef={dirtyRef} uploadImage={data?api.uploadImage:undefined} busy={busy} notify={notify} settings={settings} submit={value=>{
  if(data)return save(()=>api.updateSettings(value))
  saveLocalSettings(value);notify('本地设置已应用','ok');return true
 }}/>:section==='links'?<LinksManager dirtyRef={dirtyRef} notify={notify} links={data.shortcuts} busy={busy}
   reorder={ids=>save(()=>api.reorderShortcuts(ids),undefined,'排序')}
   add={(item,form)=>save(()=>api.addShortcut(item),form,'添加')}
   update={(id,item)=>save(()=>api.updateShortcut(id,item),undefined,'保存')}
   remove={id=>remove(()=>api.deleteShortcut(id))}/>:<PostEditor dirtyRef={dirtyRef} uploadImage={api.uploadImage} busy={busy} notify={notify} posts={data.posts} remove={id=>remove(()=>api.deletePost(id))}
  publish={(draft,id)=>save(()=>id?api.updatePost(id,draft):api.createPost(draft),undefined,id?'保存':'发布')}/>}
 </fieldset></main>
}

type LinksProps=DirtyProps & Pick<Feedback,'busy'|'notify'> & {
 links:api.Bootstrap['shortcuts']
 reorder:(ids:number[])=>Promise<boolean>
 add:(item:ShortcutItem,form:HTMLFormElement)=>Promise<boolean>
 update:(id:number,item:ShortcutItem)=>Promise<boolean>;remove:(id:number)=>void
}
function LinksManager({dirtyRef,notify,links,busy,add,update,remove,reorder}:LinksProps){
 const [order,setOrder]=useState(links)
 const [drag,setDrag]=useState(-1),[target,setTarget]=useState(-1)
 const [name,setName]=useState(''),[url,setUrl]=useState('')
 const [editingId,setEditingId]=useState<number|null>(null)
 const nameInput=useRef<HTMLInputElement>(null)
 function resetForm(){setEditingId(null);setName('');setUrl('');dirtyRef.current=false}
 useEffect(()=>{
  setOrder(links)
  if(editingId!==null&&!links.some(link=>link.id===editingId))resetForm()
 },[links])
 const preview=api.moveItem(order,drag,target)
 function endDrag(){setDrag(-1);setTarget(-1)}
 async function move(from:number,to:number){
  endDrag()
  const next=api.moveItem(order,from,to)
  if(busy||next===order)return
  setOrder(next)
  if(!await reorder(next.map(link=>link.id)))setOrder(links)
 }
 function startEdit(link:api.Bootstrap['shortcuts'][number]){
  setEditingId(link.id);setName(link.name);setUrl(link.url);dirtyRef.current=false
  requestAnimationFrame(()=>nameInput.current?.focus())
 }
 return <div className="links-manager">
  <section className="links-preview">
   <Cover id="starry"/>
   <h2>首页预览 · {links.length} 个入口</h2>
   <div className="links">
    {preview.map((link,i)=><a key={link.id} href={link.url} {...(isMailtoUrl(link.url)?{}:{target:'_blank',rel:'noreferrer'})}><b><Icon name={shortcutIcon(i)} size={26}/></b>{editingId===link.id&&name.trim()?name.trim():link.name}</a>)}
    {editingId===null&&name.trim()&&<span className="pending-link"><b><Icon name={shortcutIcon(links.length)} size={26}/></b>{name.trim()}</span>}
   </div>
   {!links.length&&!name.trim()&&<p>在下方输入名称，预览你的第一块快捷砖。</p>}
  </section>
  <form className="admin-box add-link" onChange={()=>{dirtyRef.current=true}} onSubmit={async e=>{
   e.preventDefault()
   const cleanName=name.trim(),cleanUrl=url.trim()
   if(!cleanName||!isShortcutUrl(cleanUrl))return notify('请输入有效名称与 https:// 或 mailto: 地址','err')
   const ok=editingId!==null?await update(editingId,{name:cleanName,url:cleanUrl}):await add({name:cleanName,url:cleanUrl},e.currentTarget)
   if(ok)resetForm()
  }}>
   <label>入口名称<input ref={nameInput} required maxLength={16} value={name} onChange={e=>setName(e.target.value)} placeholder="例如：我的笔记"/></label>
   <label>网站或邮箱地址<input required type="text" name="url" maxLength={2048} value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://example.com 或 mailto:name@example.com"/></label>
   <div className="flex gap-2">
    <button className="gold">{editingId!==null?(busy==='保存中…'?busy:'保存修改'):(busy==='添加中…'?busy:'＋ 新增入口')}</button>
    {editingId!==null&&<button type="button" onClick={resetForm}>取消</button>}
   </div>
  </form>
  {order.length>1&&<p>拖动卡片或使用 ↑ ↓ 调整顺序，松手后自动保存。</p>}
  <div className="link-cards">{order.map((link,i)=><div key={link.id}
   className={'admin-box link-card'+(drag===i?' dragging':target===i?' drag-over':'')}
   draggable={!busy&&order.length>1}
   onDragStart={e=>{e.dataTransfer.setData('text/plain',String(link.id));e.dataTransfer.effectAllowed='move';setDrag(i)}}
   onDragOver={e=>{if(drag<0)return;e.preventDefault();e.dataTransfer.dropEffect='move';setTarget(i)}}
   onDrop={e=>{e.preventDefault();void move(drag,i)}} onDragEnd={endDrag}>
   <span className="drag-handle" aria-hidden="true">⋮⋮</span>
   <span className="link-badge"><Icon name={shortcutIcon(i)} size={26}/></span>
   <div><strong>{link.name}</strong><a draggable={false} href={link.url} {...(isMailtoUrl(link.url)?{}:{target:'_blank',rel:'noreferrer'})}>{link.url} ↗</a></div>
   <span className="link-ops">
    <button type="button" aria-pressed={editingId===link.id} aria-label={'编辑 '+link.name} onClick={()=>startEdit(link)}>编辑</button>
    <button type="button" disabled={i===0} aria-label={'前移 '+link.name} onClick={()=>move(i,i-1)}>↑</button>
    <button type="button" disabled={i===order.length-1} aria-label={'后移 '+link.name} onClick={()=>move(i,i+1)}>↓</button>
    <button type="button" className="danger" aria-label={'删除 '+link.name} onClick={()=>remove(link.id)}>删除</button>
   </span>
  </div>)}</div>
 </div>
}

function SettingsForm({dirtyRef:dirty,settings,submit,busy,notify,uploadImage}:Feedback & DirtyProps & {uploadImage?:(blob:Blob)=>Promise<{id:string,url:string}>,settings:SiteSettings,submit:(s:SiteSettings)=>Promise<boolean>|boolean}){
 const [customCovers,setCustomCovers]=useState<CoverId[][]>(()=>settings.projects.map(p=>isCustomCover(p.cover)?[p.cover]:[]))
 const [coverBusy,setCoverBusy]=useState(-1),coverTarget=useRef(-1),coverInput=useRef<HTMLInputElement>(null)
 async function uploadCover(file:File){
  if(!uploadImage||coverBusy>=0)return
  const idx=coverTarget.current
  setCoverBusy(idx);notify('正在生成像素封面…')
  try{
   const {url}=await uploadImage(await generatePixelCover(file))
   if(!coverInput.current)return
   if(!isCustomCover(url))throw Error('封面地址无效')
   setCustomCovers(list=>list.map((covers,i)=>i===idx&&!covers.includes(url)?[...covers,url]:covers))
   project(idx,{cover:url});notify('友链像素封面已生成，请点击保存设置','ok')
  }catch(error){if(coverInput.current)notify(String(error),'err')}
  finally{setCoverBusy(-1)}
 }
 const [draft,change]=useState(settings)
 const [skills,setSkills]=useState(settings.skills.join('，'))
 const tags=skills.split(/[,，]/).map(s=>s.trim()).filter(Boolean)
 function field(key:keyof typeof textLimits,label:string){
  return <label className="grid gap-1">{label}<input required maxLength={textLimits[key]} value={draft[key]} onChange={e=>change({...draft,[key]:e.target.value})}/></label>
 }
 function project(i:number,patch:Partial<SiteSettings['projects'][number]>){
  dirty.current=true
  // 上传期间允许编辑其他字段，完成时合并到最新草稿。
  change(current=>({...current,projects:current.projects.map((p,j)=>j===i?{...p,...patch}:p)}))
 }
 return <form className="settings-studio" onChange={()=>{dirty.current=true}} onSubmit={async e=>{
  e.preventDefault()
  if(coverBusy>=0)return notify('请等封面生成完成再保存','err')
  const value={...draft,skills:tags}
  if(!validateSettingsInput(value))return notify('请核对必填项、技能标签（最多 32 个，每个 40 字）及友链网址（HTTP 或 HTTPS）。','err')
  if(await submit(value))dirty.current=false
 }}>
 <section className="admin-box settings-card">
  <h2>基础与导航</h2>{field('pageTitle','浏览器标签页标题')}{field('brandName','左上角品牌名')}
 {(Object.keys(defaultSettings.navLabels) as (keyof SiteSettings['navLabels'])[]).map(k=><label key={k}>{defaultSettings.navLabels[k]}菜单名<input required maxLength={16} value={draft.navLabels[k]} onChange={e=>change({...draft,navLabels:{...draft.navLabels,[k]:e.target.value}})}/></label>)}
 </section>
 <section className="admin-box settings-card hero-settings">
  <h2>首屏文案</h2>
  <div className="hero-sample"><Icon name="hero" size={46}/><div><small>{draft.playerTag}</small><strong>{draft.heroTitle}</strong><p>{draft.nightSubtitle}</p></div></div>
  {field('playerTag','玩家徽标')}{field('heroTitle','日间大标题')}{field('nightSubtitle','黄昏 / 星夜副标题')}
 </section>
 <section className="admin-box settings-card wide-card">
  <h2>侧边栏组件</h2>{field('statsTitle','角色卡标题')}
  <label>技能标签（逗号分隔）<input value={skills} onChange={e=>setSkills(e.target.value)}/>
   {!!tags.length&&<span className="flex flex-wrap gap-1.5 mt-2">{tags.map((tag,i)=><span key={i} className="skill-tag">{tag}</span>)}</span>}
  </label>
  {(['hp','xp'] as const).map(k=><label key={k} className="range-row">
   <span>{k.toUpperCase()}<strong>{draft[k]}%</strong></span>
   <span className="stat-bar"><span className={'stat-fill '+k} style={{width:draft[k]+'%'}}/></span>
   <input type="range" min={0} max={100} value={draft[k]} onChange={e=>change({...draft,[k]:e.target.valueAsNumber})}/>
  </label>)}
 {field('pipesTitle','分类传送标题')}{field('timeWidgetTitle','时间进度标题')}
 <label>倒计时名称（选填）<input maxLength={textLimits.countdownLabel} value={draft.countdownLabel} onChange={e=>change({...draft,countdownLabel:e.target.value})}/></label>
 <div className="grid gap-1.5 content-start" role="group" aria-label="倒计时目标日"><strong>倒计时目标日（选填）</strong><PixelDatePicker clearable placeholder="未设置" value={draft.countdownDate} onChange={next=>{dirty.current=true;change({...draft,countdownDate:next})}}/></div>
 </section>
 <section className="admin-box settings-card wide-card">
  <h2>关于页</h2>{field('aboutTitle','关于页标题')}
  <label>关于页正文<textarea rows={4} maxLength={textLimits.aboutBody} value={draft.aboutBody} onChange={e=>change({...draft,aboutBody:e.target.value})}/></label>
 </section>
 <section className="admin-box settings-card wide-card">
  <h2>友链列表 · {draft.projects.length}</h2>
  {!draft.projects.length&&<p className="col-span-full">还没有友链。添加一个朋友的网站，为它挑一张像素封面吧。</p>}
  {uploadImage&&<input hidden ref={coverInput} type="file" accept="image/*" onChange={e=>{
    const file=e.target.files?.[0];e.target.value=''
    if(file)void uploadCover(file)
   }}/>}
  {draft.projects.map((p,i)=><fieldset key={i} className="friend-card"><legend>友链 {i+1}</legend>
   <Cover id={p.cover}/>
 <label>名称<input required maxLength={100} value={p.title} onChange={e=>project(i,{title:e.target.value})}/></label>
 <label>简介<input maxLength={600} value={p.summary} onChange={e=>project(i,{summary:e.target.value})}/></label>
 <label>外链（选填）<input type="url" maxLength={2048} value={p.url} onChange={e=>project(i,{url:e.target.value})}/></label>
   <div className="friend-covers" role="group" aria-label="选择友链封面">
    {COVER_IDS.map(id=><button type="button" key={id} disabled={coverBusy===i} data-tip={COVER_LABELS[id]} aria-label={COVER_LABELS[id]} aria-pressed={id===p.cover} onClick={()=>project(i,{cover:id})}><Cover id={id}/></button>)}
    {customCovers[i].map((id,k)=><button type="button" key={id} disabled={coverBusy===i} data-tip={`自定义像素封面 ${k+1}`} aria-label={`自定义像素封面 ${k+1}`} aria-pressed={id===p.cover} onClick={()=>project(i,{cover:id})}><Cover id={id}/></button>)}
   </div>
   {uploadImage&&<div className="flex flex-wrap items-center gap-3">
    <button type="button" disabled={coverBusy>=0} onClick={()=>{coverTarget.current=i;coverInput.current?.click()}}>{coverBusy===i?'生成中…':'上传生成像素封面'}</button>
    <small>建议 8:3 横图，其他比例会自动融合背景</small>
   </div>}
   <button className="danger" type="button" disabled={coverBusy>=0} onClick={()=>{dirty.current=true;setCustomCovers(list=>list.filter((_,j)=>i!==j));change({...draft,projects:draft.projects.filter((_,j)=>i!==j)})}}>移除友链</button>
  </fieldset>)}
  <div className="col-span-full"><button type="button" disabled={draft.projects.length>=100} onClick={()=>{dirty.current=true;setCustomCovers(list=>[...list,[]]);change({...draft,projects:[...draft.projects,{title:'',summary:'',cover:'cave',url:''}]})}}>＋ 添加友链</button></div>
 </section>
 <div className="settings-bar">
 <button type="button" disabled={coverBusy>=0} onClick={async()=>{if(await askConfirm({title:'恢复默认设置',message:'将当前表单恢复为默认值？需点击保存后才会生效。',confirmText:'恢复默认'})){dirty.current=true;setCustomCovers([]);change(defaultSettings);setSkills(defaultSettings.skills.join('，'));notify('已恢复默认值，保存后生效')}}}>恢复默认</button>
 <button className="gold">{busy||'保存设置 ↗'}</button></div></form>
}
