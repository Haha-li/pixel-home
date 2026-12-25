import {useEffect,useState} from 'react'
import {defaultSettings,textLimits,validateSettingsInput} from '../data/defaults'
import type {BlogPost,CoverId,SiteSettings} from '../types'
import * as api from '../utils/api'

function draft(form:HTMLFormElement):api.Draft{
 const data=new FormData(form)
 const field=(key:string)=>String(data.get(key))
 return {title:field('title'),category:field('category'),cover:field('cover') as CoverId,minutes:Number(field('minutes')),summary:field('summary'),body:field('body').trim().split(/\n\s*\n/),code:field('code'),tip:field('tip')}
}
export function AdminPanel({data,refresh,settings,saveLocalSettings}:{settings:SiteSettings,saveLocalSettings:(s:SiteSettings)=>void,data:api.Bootstrap|null,refresh:()=>Promise<void>}){
 const [token,setToken]=useState(''),[busy,setBusy]=useState(false),[message,report]=useState('')
 const [section,tab]=useState('settings'),[edit,select]=useState<BlogPost>()
 async function run(task:()=>Promise<void>){
  setBusy(true);report('')
  try{await task()}catch(error){report(String(error))}finally{setBusy(false)}
 }
 function login(value:string){return run(async()=>{
  await api.verifyAdminToken(value)
  sessionStorage.setItem('pixel-admin',value);setToken(value)
 })}
 useEffect(()=>{if(data)void run(async()=>{
  const saved=sessionStorage.getItem('pixel-admin')
  if(saved){await api.verifyAdminToken(saved);setToken(saved)}
 })},[])
 function save(task:()=>Promise<unknown>,form?:HTMLFormElement){return run(async()=>{
  await task();form?.reset();select(undefined)
  try{await refresh()}catch(error){throw Error('已写入，请刷新页面核对：'+String(error))}
  report('保存成功')
 })}
 function remove(task:()=>Promise<unknown>){if(confirm('确认永久删除这条记录？'))void save(task)}

 return <main className="wrap pixel-card p-6 my-8 [&_input]:border [&_textarea]:border [&_select]:border [&_button]:border-2 [&_button]:px-3 [&_button]:py-1 [&_input]:p-2 [&_textarea]:p-2 [&_input]:bg-white [&_textarea]:bg-white">
 <h1>管理端</h1><p>{data?'已连接 Cloudflare D1':'离线预览 · 仅保存到当前浏览器，不会自动上传。'}</p><p role="status">{busy?'处理中…':message}</p>
 <fieldset disabled={busy} className="min-w-0 mt-5">
 {data&&!token?<form className="flex flex-wrap gap-3" onSubmit={e=>{e.preventDefault();void login(String(new FormData(e.currentTarget).get('token')))}}>
 <input type="password" name="token" required placeholder="管理员令牌" aria-label="管理员令牌"/><button>登录</button></form>:<>
 <div className="flex gap-3 flex-wrap mb-5"><button aria-pressed={section==='settings'} onClick={()=>tab('settings')}>站点设置</button>
 {data&&<><button aria-pressed={section==='posts'} onClick={()=>tab('posts')}>文章管理</button><button aria-pressed={section==='links'} onClick={()=>tab('links')}>快捷入口</button><button onClick={()=>{setToken('');sessionStorage.removeItem('pixel-admin')}}>退出登录</button></>}</div>
  {section==='settings'||!data?<SettingsForm settings={settings} submit={value=>{
  if(data)return save(()=>api.updateSettings(token,value))
  saveLocalSettings(value);report('本地设置已应用')
 }}/>:section==='links'?<><form className="flex gap-3 flex-wrap mb-4" onSubmit={e=>{
 e.preventDefault();const form=e.currentTarget,fields=new FormData(form)
 void save(()=>api.addShortcut(token,{name:String(fields.get('name')),url:String(fields.get('url'))}),form)
 }}><input required name="name" placeholder="名称" maxLength={16}/><input required type="url" name="url" placeholder="https://…"/><button>新增入口</button></form>
 {data.shortcuts.map(s=><div key={s.id} className="flex justify-between gap-3 py-2"><span className="break-all">{s.name} · {s.url}</span><button onClick={()=>remove(()=>api.deleteShortcut(token,s.id))}>删除</button></div>)}</>:<div className="grid md:grid-cols-2 gap-6">
 <div><button onClick={()=>select(undefined)}>＋ 新文章</button>{data.posts.map(p=><div key={p.id} className="flex flex-wrap items-center gap-2 py-3 border-b"><span className="grow break-all">{p.title}</span><button onClick={()=>select(p)}>编辑</button><button onClick={()=>remove(()=>api.deletePost(token,p.id))}>删除</button></div>)}</div>
 <form key={edit?.id||'new'} className="grid gap-3 min-w-0" onSubmit={e=>{
 e.preventDefault();const form=e.currentTarget,p=draft(form)
 void save(()=>edit?api.updatePost(token,edit.id,p):api.createPost(token,p),form)
 }}><h2>{edit?'编辑文章':'新建文章'}</h2>
 <input name="title" required maxLength={160} placeholder="标题" defaultValue={edit?.title}/><input name="category" required maxLength={32} placeholder="分类" defaultValue={edit?.category}/>
 <label>封面　<select name="cover" defaultValue={edit?.cover}><option value="cave">水晶洞</option><option value="sakura">樱花林</option><option value="desk">书桌</option><option value="starry">星空</option></select></label>
 <label>阅读分钟　<input name="minutes" type="number" min="1" max="999" required defaultValue={edit?.minutes||2}/></label>
 <textarea name="summary" required maxLength={600} placeholder="摘要" defaultValue={edit?.summary}/><textarea name="body" required rows={9} placeholder="正文，空行分段" defaultValue={edit?.body.join('\n\n')}/><textarea name="code" placeholder="代码（选填）" defaultValue={edit?.code}/><input name="tip" placeholder="提示（选填）" defaultValue={edit?.tip}/><button>保存并发布</button></form></div>}
 </>}
 </fieldset></main>
}

function SettingsForm({settings,submit}:{settings:SiteSettings,submit:(s:SiteSettings)=>void}){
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
  if(!validateSettingsInput(value))return alert('请核对必填项、技能标签（最多 32 个，每个 40 字）及项目网址（HTTP 或 HTTPS）。')
  submit(value)
 }}>
 <h2>基础与导航</h2>{field('pageTitle','浏览器标签页标题')}{field('brandName','左上角品牌名')}
 {(Object.keys(defaultSettings.navLabels) as (keyof SiteSettings['navLabels'])[]).map(k=><label key={k}>{defaultSettings.navLabels[k]}菜单名<input required maxLength={16} value={draft.navLabels[k]} onChange={e=>change({...draft,navLabels:{...draft.navLabels,[k]:e.target.value}})}/></label>)}
 <h2>首屏文案</h2>{field('playerTag','玩家徽标')}{field('heroTitle','日间大标题')}{field('nightSubtitle','黄昏 / 星夜副标题')}
 <h2>侧边栏</h2>{field('statsTitle','角色卡标题')}
 <label>技能标签（逗号分隔）<input value={skills} onChange={e=>setSkills(e.target.value)}/></label>
 {(['hp','xp'] as const).map(k=><label key={k}>{k.toUpperCase()}（0–100）<input type="number" required min={0} max={100} value={Number.isNaN(draft[k])?'':draft[k]} onChange={e=>change({...draft,[k]:e.target.valueAsNumber})}/></label>)}
 {field('pipesTitle','分类传送标题')}{field('playerTitle','播放器标题')}{field('trackName','曲目显示名称')}
 <h2>关于页</h2>{field('aboutTitle','关于页标题')}<label className="grid col-span-full">关于页正文<textarea rows={5} required maxLength={textLimits.aboutBody} value={draft.aboutBody} onChange={e=>change({...draft,aboutBody:e.target.value})}/></label>
 <h2>项目列表</h2>
 {draft.projects.map((p,i)=><fieldset key={i} className="grid gap-2 border-2 p-4 min-w-0"><legend>项目 {i+1}</legend>
 <label>名称<input required maxLength={100} value={p.title} onChange={e=>project(i,{title:e.target.value})}/></label>
 <label>简介<input maxLength={600} value={p.summary} onChange={e=>project(i,{summary:e.target.value})}/></label>
 <label>外链（选填）<input type="url" maxLength={2048} value={p.url} onChange={e=>project(i,{url:e.target.value})}/></label>
 <label>封面　<select value={p.cover} onChange={e=>project(i,{cover:e.target.value as CoverId})}><option value="cave">水晶洞</option><option value="sakura">樱花林</option><option value="desk">书桌</option><option value="starry">星空</option></select></label>
 <button type="button" onClick={()=>change({...draft,projects:draft.projects.filter((_,j)=>i!==j)})}>移除项目</button></fieldset>)}
 <div className="col-span-full flex gap-3 flex-wrap"><button type="button" disabled={draft.projects.length>=100} onClick={()=>change({...draft,projects:[...draft.projects,{title:'',summary:'',cover:'cave',url:''}]})}>＋ 添加项目</button>
 <button type="button" onClick={()=>{if(confirm('将表单恢复为默认值？保存后生效。')){change(defaultSettings);setSkills(defaultSettings.skills.join('，'))}}}>恢复默认</button>
 <button className="bg-amber-300">保存设置</button></div></form>
}
