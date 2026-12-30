import type {WeatherInfo} from './types'
﻿import {useState,useEffect,useRef,useMemo} from 'react'
import {createRoot} from 'react-dom/client'
import './index.css'
import {PixelTooltip} from './components/PixelTooltip'
import {askConfirm,ConfirmHost,notifyToast,ToastHost} from './components/PixelConfirm'
import {INTRO_KEY,IntroSplash,shouldPlayIntro} from './components/IntroSplash'
import {PixelGame} from './components/PixelGame'
import {TopHud} from './components/TopHud'
import {HeroStage,Search} from './components/HeroStage'
import {SidebarWidgets} from './components/SidebarWidgets'
import {PostGrid} from './components/PostGrid'
import {GroundFooter} from './components/GroundFooter'
import {ProjectsAndAbout} from './components/ProjectsAndAbout'
import {initBumpFx} from './utils/bumpFx'
import {FloatingBricks,Icon,Landscape} from './components/PixelArt'
import {ArticleReader} from './components/ArticleReader'
import {filterPosts,posts,getCategories,sortPostsByDate} from './data/posts'
import {labels,getEffectivePeriod} from './utils/theme'
import {useStore,useUnsavedGuard,validLink} from './utils/storage'
import {playCoin,playPipe,playPowerUp} from './utils/sound'
import type {PageView,ThemeMode,BlogPost} from './types'
import {AdminPanel} from './components/AdminPanel'
import {fetchWeather,mergeBootstrap,applyPostLikes,applyCoins,fetchBootstrap,incrementCoins,likePost,type Bootstrap} from './utils/api'
import {parseRoute,buildRoutePath} from './utils/route'
const initial=parseRoute(location.pathname,location.hash)
const adminRoute=initial.page==='admin'
import {defaultSettings,mergeSettings} from './data/defaults'
function validCount(n:number){return Number.isSafeInteger(n)&&n>=0}
const cacheKey='world:bootstrap'
function readBootstrapCache():Bootstrap|undefined{
 // 管理端必须基于最新数据编辑，避免旧表单覆盖云端配置。
 if(adminRoute)return undefined
 try{
  const raw=localStorage.getItem(cacheKey)
  if(!raw)return undefined
  const data:Bootstrap=JSON.parse(raw)
  if(!Array.isArray(data.posts)||!data.posts.every(validCachedPost))throw Error('文章缓存无效')
  if(!Array.isArray(data.shortcuts)||!data.shortcuts.every(validLink)||!validCount(data.coins))throw Error('站点缓存无效')
  return data
 }catch(error){console.warn('首屏缓存不可用',error);return undefined}
}
function validCachedPost(p:BlogPost){
 if(!p||!Array.isArray(p.body)||!p.body.every(s=>typeof s==='string'))return false
 return [p.id,p.date,p.title,p.category,p.summary,p.cover,p.code,p.tip].every(s=>typeof s==='string')&&Number.isInteger(p.minutes)
}
function writeBootstrapCache(data:Bootstrap){
 try{localStorage.setItem(cacheKey,JSON.stringify(data))}
 catch(error){console.warn('无法缓存首屏数据',error)}
}
function App(){
 const [showIntro,setShowIntro]=useState(()=>{
  try{return shouldPlayIntro(initial.page,sessionStorage.getItem(INTRO_KEY)==='1',matchMedia('(prefers-reduced-motion: reduce)').matches)}
  catch(error){console.warn('无法读取开场状态',error);return false}
 })
 const adminDirty=useRef(false)
 useUnsavedGuard(adminDirty)
 useEffect(initBumpFx,[])
 const [page,setPage]=useState<PageView>(initial.page),[previous,remember]=useState<PageView>('blog')
 const [postId,select]=useState(initial.postId)
 const [weather,setWeather]=useState<WeatherInfo|null>(null)
 useEffect(()=>{
  if(page==='admin')return
  let active=true
  const update=async()=>{const info=await fetchWeather();if(active)setWeather(info)}
  void update()
  const timer=setInterval(update,1800000)
  return ()=>{active=false;clearInterval(timer)}
 },[page==='admin'])
 const [now,tick]=useState(new Date()),[mode,change]=useStore<ThemeMode>('themeMode','auto',v=>Object.prototype.hasOwnProperty.call(labels,v))

 const [query,filter]=useState(''),[category,setCategory]=useState('全部')
 const [bestScore,saveBest]=useStore('runnerBest',0 as number,validCount)
 const [localCoins,save]=useStore('coins',0 as number,validCount),[localLikes,vote]=useStore<Record<string,number>>('likes',{},v=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.values(v).every(validCount))
 useEffect(()=>{const sync=()=>tick(new Date());const id=setInterval(sync,1000);document.addEventListener('visibilitychange',sync);return ()=>{clearInterval(id);document.removeEventListener('visibilitychange',sync)}},[])
 const [cloud,setCloud]=useState<Bootstrap|null|undefined>(readBootstrapCache),[error,fail]=useState('')
 // 未确认的点击只用于显示，避免断网或刷新后将失败的增量永久写进缓存。
 const [pending,setPending]=useState<Record<string,{target:number,requests:number}>>({})
 useEffect(()=>{if(cloud)writeBootstrapCache(cloud)},[cloud])
 async function refresh(preserveCounts=false){
  const data=await fetchBootstrap()
  if(cloud&&!data)throw Error('云端连接中断')
  setCloud(old=>preserveCounts&&data?mergeBootstrap(old,data):data)
  setCategory(current=>data&&getCategories(data.posts).includes(current)?current:'全部')
 }
 function load(){fail('');void refresh(true).catch(e=>fail(String(e)))}
 useEffect(load,[])
 const [localSettings,saveLocalSettings]=useStore('settings',defaultSettings,v=>!!v&&typeof v==='object')
 const settings=mergeSettings(cloud?cloud.settings:localSettings)

 const source=cloud?cloud.posts:posts
 const list=useMemo(()=>sortPostsByDate(source),[source])
 const post=list.find(p=>p.id===postId)||null
 const title=post?`${post.title} · ${settings.brandName}`:settings.pageTitle
 useEffect(()=>{if(cloud!==undefined)document.title=title},[cloud,title])
 useEffect(()=>{
  function pop(){
   const route=parseRoute(location.pathname,location.hash)
   void go(route.page,route.postId,false)
  }
  window.addEventListener('popstate',pop)
  return ()=>window.removeEventListener('popstate',pop)
 },[page])
 const period=getEffectivePeriod(mode,now)
 const playingIntro=showIntro&&page==='home'&&cloud!==undefined&&!error
 useEffect(()=>{
  if(page!=='home'){setShowIntro(false);return}
  if(!playingIntro)return
  try{sessionStorage.setItem(INTRO_KEY,'1')}
  catch(error){console.warn('无法记录开场状态',error)}
 },[playingIntro,page])
 if(cloud===undefined||error)return <main className={'world loading-screen '+period}>
  <Landscape weather={weather?.kind}/>
  <div className="pixel-card" role={error?'alert':'status'}>
   {error?<><p>加载失败：{error}</p><button className="switch" onClick={load}>重试</button></>:<>
    <div className="loading-party"><Icon name="hero" size={48}/><Icon name="coin" size={24}/></div>
    <strong>LOADING...</strong>
    <div className="stat-bar" aria-hidden="true"><div className="stat-fill year"/></div><small>正在进入像素世界…</small>
   </>}
  </div>
  <div className="ground-bar" aria-hidden="true"/>
 </main>
 const categories=getCategories(list)
 const coins=cloud?Math.max(cloud.coins,pending.coins?.target||0):localCoins
 const likes=cloud?Object.fromEntries(list.map(p=>[p.id,Math.max(p.likes||0,pending['post:'+p.id]?.target||0)])):localLikes
 // 各文章和金币独立结算。响应可能乱序，最后一次结算后只显示已确认值。
 async function increment(key:string,{current,delta}:{current:number,delta:number},request:()=>Promise<(data:Bootstrap)=>Bootstrap>){
  setPending(old=>({...old,[key]:{
   target:Math.max(old[key]?.target||0,current)+delta,requests:(old[key]?.requests||0)+1
  }}))
  let failed=false
  try{
   const apply=await request()
   setCloud(old=>old&&apply(old))
  }catch(error){failed=true;notifyToast('计数更新失败：'+String(error),'err')}
  finally{
   setPending(old=>{
    const {[key]:entry,...rest}=old
    if(entry.requests===1)return rest
    return {...rest,[key]:{requests:entry.requests-1,target:entry.target-(failed?delta:0)}}
   })
  }
 }
 function hit(){playCoin();addCoins(1)}
 function addCoins(delta:number){
  if(!cloud)return save(coins+delta)
  void increment('coins',{current:coins,delta},async()=>{
   const result=await incrementCoins(delta)
   return data=>applyCoins(data,result.coins)
  })
 }
 function like(){
  if(!post)return
  const id=post.id
  playPowerUp()
  if(!cloud)return vote({...likes,[id]:count+1})
  void increment('post:'+id,{current:count,delta:1},async()=>{
   const result=await likePost(id)
   return data=>applyPostLikes(data,id,result.likes)
  })
 }
 const day=period==='day',items=filterPosts(query,category,list),count=post?(likes[post.id]||0):0
 async function go(v:PageView,nextPostId?:string,push=true){
  if(page==='admin'&&v!=='admin'){
   if(adminDirty.current&&!await askConfirm({title:'未保存的修改',message:'当前有尚未保存的修改，确认放弃并离开？',cancelText:'继续编辑',confirmText:'放弃并离开',danger:true})){
    if(!push)history.pushState(null,'','/admin')
    return
   }
   adminDirty.current=false
  }
  const path=buildRoutePath(v,nextPostId)
  if(push&&path!==location.pathname+location.hash)history.pushState(null,'',path)
  select(nextPostId);setPage(v);window.scrollTo(0,0)
 }
 const index=post?list.findIndex(p=>p.id===post.id):-1
 function open(p:BlogPost){if(page!=='post')remember(page);void go('post',p.id)}
 const visibleItems=page==='home'?items.slice(0,6):items
 const grid=<PostGrid items={visibleItems} moreCount={items.length>visibleItems.length?items.length:0} onViewAll={()=>go('blog')} filtered={!!query.trim()||category!=='全部'} likes={likes} open={open}/>
 function choose(v:string){setCategory(v);playPipe()}
 const categoryButtons=categories.map(c=><button key={c} aria-pressed={category===c} onClick={()=>choose(c)}>{c}</button>)
 const sidebar=<SidebarWidgets posts={list} settings={settings} categories={categories} openAll={()=>go('blog')} now={now} category={category} choose={choose}/>
 return <div className={'world '+period}>
 {playingIntro&&<IntroSplash brandName={settings.brandName} period={period} onDone={()=>setShowIntro(false)}/>}
 <ConfirmHost/>
 <ToastHost/>
 <PixelTooltip/>
 <FloatingBricks full={page!=='home'}/>
 <TopHud settings={settings} page={page} go={go} period={period} mode={mode} change={change} coins={coins}/>
 <div key={page==='post'?'post-'+post?.id:page} className="page-enter">
 {page==='home'&&<HeroStage weather={weather} matchCount={items.length} settings={settings} date={now} day={day} filter={filter} query={query} coins={coins} links={cloud?.shortcuts} hit={hit}/>}
 {page==='home'&&<div className="wrap cat-pills mobile-cats flex gap-2 overflow-x-auto pb-1">{categoryButtons}</div>}
 {page==='blog'&&<div className="wrap py-8"><Search matchCount={items.length} query={query} filter={filter}/>
    <div className="cat-pills flex flex-wrap justify-center gap-2 mt-4">
      {categoryButtons}
    </div></div>}
 {(page==='home'||page==='blog')&&<main className={'wrap board'+(page==='blog'?' blog-view':'')}>{grid}{sidebar}</main>}
 {page==='post'&&!post&&<main className="wrap pixel-card p-6 my-8"><p>未找到这篇文章，可能已被删除。</p><button className="switch mt-4" onClick={()=>go('blog')}>← 返回文章列表</button></main>}
 {page==='post'&&post&&<ArticleReader key={post.id} prev={list[index-1]} next={index>=0?list[index+1]:undefined} onOpen={open} post={post} count={count} like={like} back={()=>go(previous)}/>}
 {(page==='about'||page==='projects')&&<ProjectsAndAbout posts={list} settings={settings} about={page==='about'}/>}
 {page==='admin'&&<AdminPanel dirtyRef={adminDirty} backHome={()=>go('home')} settings={settings} saveLocalSettings={saveLocalSettings} data={cloud?{...cloud,posts:list}:null} refresh={refresh}/>}
 </div>
 {page!=='admin'&&<PixelGame period={period} best={bestScore} onBest={saveBest} onEarnCoins={addCoins}/>}
 <GroundFooter showTop={page!=='admin'} brandName={settings.brandName}/></div>
}
createRoot(document.getElementById('root')!).render(<App/>)


