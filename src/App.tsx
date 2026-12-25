import {useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import './index.css'
import {TopHud} from './components/TopHud'
import {HeroStage,Search} from './components/HeroStage'
import {SidebarWidgets} from './components/SidebarWidgets'
import {PostGrid} from './components/PostGrid'
import {GroundFooter} from './components/GroundFooter'
import {ProjectsAndAbout} from './components/ProjectsAndAbout'
import {Icon} from './components/PixelArt'
import {ArticleReader} from './components/ArticleReader'
import {filterPosts,posts,getCategories} from './data/posts'
import {labels,getEffectivePeriod} from './utils/theme'
import {useStore} from './utils/storage'
import {playCoin,playPipe,playPowerUp} from './utils/sound'
import type {PageView,ThemeMode,BlogPost} from './types'
import {AdminPanel} from './components/AdminPanel'
import {fetchBootstrap,incrementCoins,likePost,type Bootstrap} from './utils/api'
const adminRoute=location.pathname==='/admin'||location.hash==='#/admin'
import {defaultSettings,mergeSettings} from './data/defaults'
function validCount(n:number){return Number.isSafeInteger(n)&&n>=0}
function App(){
 const [now,tick]=useState(new Date()),[mode,change]=useStore<ThemeMode>('themeMode','auto',v=>Object.prototype.hasOwnProperty.call(labels,v))
 const [page,setPage]=useState<PageView>(adminRoute?'admin':'home'),[previous,remember]=useState<PageView>('home'),[post,select]=useState<BlogPost|null>(null)
 const [query,filter]=useState(''),[category,setCategory]=useState('全部')
 const [localCoins,save]=useStore('coins',0 as number,validCount),[localLikes,vote]=useStore<Record<string,number>>('likes',{},v=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.values(v).every(validCount))
 useEffect(()=>{const sync=()=>tick(new Date());const id=setInterval(sync,1000);document.addEventListener('visibilitychange',sync);return ()=>{clearInterval(id);document.removeEventListener('visibilitychange',sync)}},[])
 const [cloud,setCloud]=useState<Bootstrap|null>(),[error,fail]=useState('')
 async function refresh(){
  const data=await fetchBootstrap()
  if(cloud&&!data)throw Error('云端连接中断')
  setCloud(data);setCategory('全部')
 }
 function load(){fail('');void refresh().catch(e=>fail(String(e)))}
 useEffect(load,[])
 const [localSettings,saveLocalSettings]=useStore('settings',defaultSettings,v=>!!v&&typeof v==='object')
 const settings=mergeSettings(cloud?cloud.settings:localSettings)
 useEffect(()=>{if(cloud!==undefined)document.title=settings.pageTitle},[cloud,settings.pageTitle])
 const period=getEffectivePeriod(mode,now)
 if(cloud===undefined)return <main className={'world loading-screen '+period}>
  <div className="pixel-card" role={error?'alert':'status'}>
   {error?<><p>加载失败：{error}</p><button className="switch" onClick={load}>重试</button></>:<>
    <Icon name="coin" size={44}/><strong>正在进入像素世界…</strong>
    <div className="stat-bar" aria-hidden="true"><div className="stat-fill year"/></div>
   </>}
  </div>
 </main>
 const list=cloud?cloud.posts:posts,categories=getCategories(list)
 const coins=cloud?cloud.coins:localCoins
 const likes=cloud?Object.fromEntries(list.map(p=>[p.id,p.likes||0])):localLikes
 // 并发点击的响应可能乱序，计数只取更高值。
 function hit(){
  playCoin()
  if(!cloud)return save(coins+1)
  void incrementCoins().then(r=>setCloud(old=>old&&{...old,coins:Math.max(old.coins,r.coins)})).catch(e=>alert(String(e)))
 }
 function like(){
  if(!post)return
  playPowerUp()
  if(!cloud)return vote({...likes,[post.id]:count+1})
  void likePost(post.id).then(r=>setCloud(old=>old&&{...old,posts:old.posts.map(p=>p.id===post.id?{...p,likes:Math.max(p.likes||0,r.likes)}:p)})).catch(e=>alert(String(e)))
 }
 const day=period==='day',items=filterPosts(query,category,list),count=post?(likes[post.id]||0):0
 function go(v:PageView){if(page==='admin')history.replaceState(null,'','/');setPage(v);window.scrollTo(0,0)}
 const index=post?list.findIndex(p=>p.id===post.id):-1
 function open(p:BlogPost){if(page!=='post')remember(page);select(p);go('post')}
 const grid=<PostGrid items={items} likes={likes} open={open}/>
 function choose(v:string){setCategory(v);playPipe()}
 const categoryButtons=categories.map(c=><button key={c} aria-pressed={category===c} onClick={()=>choose(c)}>{c}</button>)
 const sidebar=<SidebarWidgets posts={list} settings={settings} categories={categories} openAll={()=>go('blog')} now={now} category={category} choose={choose}/>
 return <div className={'world '+period}><TopHud settings={settings} page={page} go={go} period={period} mode={mode} change={change} coins={coins}/>
 {page==='home'&&<HeroStage settings={settings} date={now} day={day} filter={filter} query={query} coins={coins} links={cloud?.shortcuts} hit={hit}/>}
 {page==='home'&&<div className="wrap cat-pills mobile-cats flex gap-2 overflow-x-auto pb-1">{categoryButtons}</div>}
 {page==='blog'&&<div className="wrap py-8"><Search query={query} filter={filter}/>
    <div className="cat-pills flex flex-wrap justify-center gap-2 mt-4">
      {categoryButtons}
    </div></div>}
 {(page==='home'||page==='blog')&&<main className={'wrap board '+(page==='blog'?'blog-view':day?'':'bento')}>{grid}{sidebar}</main>}
 {page==='post'&&post&&<ArticleReader key={post.id} prev={list[index-1]} next={index>=0?list[index+1]:undefined} onOpen={open} post={post} count={count} like={like} back={()=>go(previous)}/>}
 {(page==='about'||page==='projects')&&<ProjectsAndAbout posts={list} settings={settings} about={page==='about'}/>}
 {page==='admin'&&<AdminPanel backHome={()=>go('home')} settings={settings} saveLocalSettings={saveLocalSettings} data={cloud} refresh={refresh}/>}
 <GroundFooter brandName={settings.brandName}/></div>
}
createRoot(document.getElementById('root')!).render(<App/>)


