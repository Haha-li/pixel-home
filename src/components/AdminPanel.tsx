import {useEffect,useState} from 'react'
import {defaultSettings,textLimits,validateSettingsInput} from '../data/defaults'
import type {CoverId,SiteSettings} from '../types'
import * as api from '../utils/api'

import {Cover,Icon} from './PixelArt'
import {PostEditor} from './PostEditor'
type Notice={text:string,kind:'ok'|'err'|'info'}
export type Feedback={busy:string,notify:(text:string,kind?:Notice['kind'])=>void}
export function AdminPanel({data,refresh,settings,saveLocalSettings,backHome}:{backHome:()=>void,settings:SiteSettings,saveLocalSettings:(s:SiteSettings)=>void,data:api.Bootstrap|null,refresh:()=>Promise<void>}){
 const [token,setToken]=useState(''),[busy,setBusy]=useState(''),[message,report]=useState<Notice>()
 function notify(text:string,kind:Notice['kind']='info'){report({text,kind})}
 useEffect(()=>{
  if(!message||message.kind==='err')return
  const timer=setTimeout(()=>report(undefined),3500)
  return ()=>clearTimeout(timer)
 },[message])
 const [section,tab]=useState('settings')
 async function run(task:()=>Promise<void>,label='验证中…'){
  setBusy(label);report(undefined)
  try{await task();return true}catch(error){notify(String(error),'err');return false}finally{setBusy('')}
 }
 function login(value:string){return run(async()=>{
  await api.verifyAdminToken(value)
  sessionStorage.setItem('pixel-admin',value);setToken(value);notify('登录成功','ok')
 },'登录中…')}
 useEffect(()=>{if(data)void run(async()=>{
  const saved=sessionStorage.getItem('pixel-admin')
  if(saved){await api.verifyAdminToken(saved);setToken(saved)}
 })},[])
 function save(task:()=>Promise<unknown>,form?:HTMLFormElement,label='保存'){return run(async()=>{
  await task();form?.reset()
  try{await refresh()}catch(error){throw Error('已写入，请刷新页面核对：'+String(error))}
  notify(label+'成功','ok')
 },label+'中…')}
 function remove(task:()=>Promise<unknown>){if(confirm('确认永久删除这条记录？'))void save(task,undefined,'删除')}

 const [visible,setVisible]=useState(false)
 const toast=(busy||message)&&<div role={message?.kind==='err'?'alert':'status'} className={'admin-toast '+(message?.kind||'info')}>
  {busy||message?.text}{!busy&&<button aria-label="关闭提示" onClick={()=>report(undefined)}>×</button>}
 </div>
 if(data&&!token)return <main className="admin admin-login pixel-card">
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
 <div className="admin-header"><h1><Icon name="hero"/>控制台</h1><button aria-pressed={section==='settings'} onClick={()=>tab('settings')}>站点设置</button>
 {data&&<><button aria-pressed={section==='posts'} onClick={()=>tab('posts')}>文章管理</button><button aria-pressed={section==='links'} onClick={()=>tab('links')}>快捷入口</button><button onClick={()=>{notify('已退出登录');setVisible(false);setToken('');sessionStorage.removeItem('pixel-admin')}}>退出登录</button></>}</div>
 {!data&&<p className="mb-4 text-sm text-stone-600">离线预览 · 当前修改仅保存在本机浏览器</p>}
  {section==='settings'||!data?<SettingsForm busy={busy} notify={notify} settings={settings} submit={value=>{
  if(data)return save(()=>api.updateSettings(token,value))
  saveLocalSettings(value);notify('本地设置已应用','ok')
 }}/>:section==='links'?<><form className="flex gap-3 flex-wrap mb-4" onSubmit={e=>{
 e.preventDefault();const form=e.currentTarget,fields=new FormData(form)
 void save(()=>api.addShortcut(token,{name:String(fields.get('name')),url:String(fields.get('url'))}),form,'添加')
 }}><input required name="name" placeholder="名称" maxLength={16}/><input required type="url" name="url" placeholder="https://…"/><button>{busy==='添加中…'?busy:'新增入口'}</button></form>
 {data.shortcuts.map(s=><div key={s.id} className="flex justify-between gap-3 py-2"><span className="break-all">{s.name} · {s.url}</span><button onClick={()=>remove(()=>api.deleteShortcut(token,s.id))}>删除</button></div>)}</>:<PostEditor busy={busy} notify={notify} posts={data.posts} remove={id=>remove(()=>api.deletePost(token,id))}
  publish={(draft,id)=>save(()=>id?api.updatePost(token,id,draft):api.createPost(token,draft),undefined,id?'保存':'发布')}/>} 
 </fieldset></main>
}

function SettingsForm({settings,submit,busy,notify}:Feedback & {settings:SiteSettings,submit:(s:SiteSettings)=>void}){
 const [draft,change]=useState(settings)
 const [skills,setSkills]=useState(settings.skills.join('，'))
 function field(key:keyof typeof textLimits,label:string){
  return <label className="grid gap-1">{label}<input required maxLength={textLimits[key]} value={draft[key]} onChange={e=>change({...draft,[key]:e.target.value})}/></label>
 }
 function project(i:number,patch:Partial<SiteSettings['projects'][number]>){
  change({...draft,projects:draft.projects.map((p,j)=>j===i?{...p,...patch}:p)})
 }
 return <form className="grid gap-4 md:grid-cols-2 [&_h2]:col-span-full [&_h2]:border-b [&_input]:min-w-0 [&_input]:w-full" onSubmit={e=>{
  e.preventDefault()
  const value={...draft,skills:skills.split(/[,，]/).map(s=>s.trim()).filter(Boolean)}
  if(!validateSettingsInput(value))return notify('请核对必填项、技能标签（最多 32 个，每个 40 字）及友链网址（HTTP 或 HTTPS）。','err')
  submit(value)
 }}>
 <h2>基础与导航</h2>{field('pageTitle','浏览器标签页标题')}{field('brandName','左上角品牌名')}
 {(Object.keys(defaultSettings.navLabels) as (keyof SiteSettings['navLabels'])[]).map(k=><label key={k}>{defaultSettings.navLabels[k]}菜单名<input required maxLength={16} value={draft.navLabels[k]} onChange={e=>change({...draft,navLabels:{...draft.navLabels,[k]:e.target.value}})}/></label>)}
 <h2>首屏文案</h2>{field('playerTag','玩家徽标')}{field('heroTitle','日间大标题')}{field('nightSubtitle','黄昏 / 星夜副标题')}
 <h2>侧边栏</h2>{field('statsTitle','角色卡标题')}
 <label>技能标签（逗号分隔）<input value={skills} onChange={e=>setSkills(e.target.value)}/></label>
 {(['hp','xp'] as const).map(k=><label key={k}>{k.toUpperCase()}（0–100）<input type="number" required min={0} max={100} value={Number.isNaN(draft[k])?'':draft[k]} onChange={e=>change({...draft,[k]:e.target.valueAsNumber})}/></label>)}
 {field('pipesTitle','分类传送标题')}{field('timeWidgetTitle','时间进度标题')}
 <label>倒计时名称（选填）<input maxLength={textLimits.countdownLabel} value={draft.countdownLabel} onChange={e=>change({...draft,countdownLabel:e.target.value})}/></label>
 <label>倒计时目标日（选填）<input type="date" value={draft.countdownDate} onChange={e=>change({...draft,countdownDate:e.target.value})}/></label>
 <h2>关于页</h2>{field('aboutTitle','关于页标题')}<label className="grid col-span-full">关于页正文<textarea rows={5} maxLength={textLimits.aboutBody} value={draft.aboutBody} onChange={e=>change({...draft,aboutBody:e.target.value})}/></label>
 <h2>友链列表</h2>
 {draft.projects.map((p,i)=><fieldset key={i} className="grid gap-2 border-2 p-4 min-w-0"><legend>友链 {i+1}</legend>
 <label>名称<input required maxLength={100} value={p.title} onChange={e=>project(i,{title:e.target.value})}/></label>
 <label>简介<input maxLength={600} value={p.summary} onChange={e=>project(i,{summary:e.target.value})}/></label>
 <label>外链（选填）<input type="url" maxLength={2048} value={p.url} onChange={e=>project(i,{url:e.target.value})}/></label>
 <label>封面　<select value={p.cover} onChange={e=>project(i,{cover:e.target.value as CoverId})}><option value="cave">水晶洞</option><option value="sakura">樱花林</option><option value="desk">书桌</option><option value="starry">星空</option></select></label>
 <button type="button" onClick={()=>change({...draft,projects:draft.projects.filter((_,j)=>i!==j)})}>移除友链</button></fieldset>)}
 <div className="col-span-full flex gap-3 flex-wrap"><button type="button" disabled={draft.projects.length>=100} onClick={()=>change({...draft,projects:[...draft.projects,{title:'',summary:'',cover:'cave',url:''}]})}>＋ 添加友链</button>
 <button type="button" onClick={()=>{if(confirm('将表单恢复为默认值？保存后生效。')){change(defaultSettings);setSkills(defaultSettings.skills.join('，'));notify('已恢复默认值，保存后生效')}}}>恢复默认</button>
 <button className="bg-amber-300">{busy||'保存设置'}</button></div></form>
}
