import {it,expect} from 'vitest'
import {resolveThemePeriod,nextThemeMode,getEffectivePeriod} from '../theme'
import {filterPosts,slicePipeCategories,getCategories} from '../../data/posts'
it.each([[5,'night'],[6,'day'],[16,'day'],[17,'sunset'],[19,'sunset'],[20,'night']] as const)('hour %i',(h,p)=>expect(resolveThemePeriod(new Date(2026,0,1,h))).toBe(p))
it('cycle',()=>{expect((['auto','day','sunset','night'] as const).map(nextThemeMode)).toEqual(['day','sunset','night','auto']);expect(getEffectivePeriod('day',new Date(2026,0,1,23))).toBe('day')})
const fixtures=['技术','设计','随笔','技术'].map((category,i)=>({category,id:String(i),title:i===3?'星空':'标题',summary:'摘要',body:['正文'],minutes:1,cover:'desk' as const,date:'2026.01.01',code:'',tip:''}))
it('空站点',()=>{
 expect(posts).toEqual([])
 expect(defaultSettings).toMatchObject({projects:[],skills:[],aboutBody:''})
 expect(validateSettingsInput({...defaultSettings,aboutBody:''})).toBe(true)
})
it('filter',()=>{expect(filterPosts('星空','技术',fixtures)).toHaveLength(1);expect(filterPosts('星空','设计',fixtures)).toHaveLength(0);expect(filterPosts('','全部',fixtures)).toHaveLength(4)})

it('分类去重并保留文章顺序',()=>expect(getCategories(fixtures)).toEqual(['全部','技术','设计','随笔']))
it.each([4,8,9])('分类入口数 %i',n=>{
  const categories=Array.from({length:n},(_,i)=>String(i))
  const expected=n===9?categories.slice(0,7):categories
  expect(slicePipeCategories(categories)).toEqual({pipes:expected,hasMore:n===9})
})
import {posts} from '../../data/posts'
import {validatePostInput,validateShortcutInput} from '../../../functions/api/_shared'
it('云端空表不回退到示例文章',()=>expect(filterPosts('','全部',[])).toEqual([]))
it('云端文章按分类搜索',()=>expect(filterPosts('星空','技术',[fixtures[3]])).toEqual([fixtures[3]]))
it('文章校验',()=>{
 expect(validatePostInput(fixtures[0])).toBe(true)
 expect(validatePostInput({...fixtures[0],body:[]})).toBe(false)
 expect(validatePostInput({...fixtures[0],category:'全部'})).toBe(false)
})
it('限制快捷入口协议',()=>{
 expect(validateShortcutInput({name:'站点',url:'https://example.com'})).toBe(true)
 expect(validateShortcutInput({name:'站点',url:'javascript:void(0)'})).toBe(false)
})
import {defaultSettings,mergeSettings} from '../../data/defaults'
import {validateSettingsInput} from '../../../functions/api/_shared'
it('补齐部分配置并裁剪属性',()=>{
 const s=mergeSettings({hp:101,xp:-2,navLabels:{home:'出发'}})
 expect([s.hp,s.xp,s.navLabels.home,s.navLabels.blog]).toEqual([100,0,'出发','文章'])
 expect(mergeSettings(null)).toEqual(defaultSettings)
})
it('配置校验与友链链接安全',()=>{
 expect(validateSettingsInput(defaultSettings)).toBe(true)
 expect(validateSettingsInput({...defaultSettings,pageTitle:' '})).toBe(false)
 expect(validateSettingsInput({...defaultSettings,projects:[{title:'test',cover:'desk',summary:'',url:'javascript:alert(1)'}]})).toBe(false)
})
import {estimateMinutes,extractSummary,safeHttpUrl,MarkdownView} from '../../components/MarkdownView'
import {renderToStaticMarkup} from 'react-dom/server'
import {createElement} from 'react'
it('估算中英文阅读时间',()=>{
 expect(estimateMinutes('')).toBe(1)
 expect(estimateMinutes('文'.repeat(300)+' hello')).toBe(2)
})
it('摘要移除格式',()=>expect(extractSummary('## 标题\n**正文** [链接](https://example.com)')).toBe('标题 正文 链接'))
it('拒绝脚本 URL 和 HTML 注入',()=>{
 expect(safeHttpUrl('javascript:alert(1)')).toBe(false)
 const html=renderToStaticMarkup(createElement(MarkdownView,{content:'[危险](javascript:alert) ![图片](data:text/html,bad) <script>\n## 标题\n1. **正文**'}))
 expect(html).not.toMatch(/href=|src=|<script>/)
 expect(html).toContain('<h2>标题</h2>')
 expect(html).toContain('<ol><li><strong>正文</strong></li></ol>')
})
import {publicationSummary} from '../../components/PostEditor'
it('优先手写摘要，否则提取正文或回退到标题',()=>{
 expect(publicationSummary(' 手写 ','正文','标题')).toBe('手写')
 expect(publicationSummary(' ','**内容**'.repeat(60),'标题')).toBe('内容'.repeat(45))
 expect(publicationSummary('','```\ncode\n```','标题')).toBe('标题')
})
import {buildActivityGrid} from '../../data/posts'
it('最近84天按发文日期聚合，颜色最多四级',()=>{
 const today=new Date(2026,0,1)
 const grid=buildActivityGrid([{date:'2025.10.09'},{date:'2025-10-10'},...Array.from({length:5},()=>({date:'2026.01.01'}))],today)
 expect(grid).toHaveLength(84)
 expect(grid[0]).toEqual({date:'2025.10.10',count:1,level:1})
 expect(grid[83]).toEqual({date:'2026.01.01',count:5,level:4})
 expect(grid.reduce((n,c)=>n+c.count,0)).toBe(6)
})
import {shouldRewriteHtml} from '../../../functions/_middleware'
it.each(['/', '/admin'])('仅改写 HTML 页面 %s',path=>expect(shouldRewriteHtml(path,'text/html; charset=utf-8')).toBe(true))
it.each(['/api/bootstrap','/assets/app.js','/favicon.svg'])('跳过接口及资源 %s',path=>expect(shouldRewriteHtml(path,'text/html')).toBe(false))
it('跳过非 HTML 响应',()=>expect(shouldRewriteHtml('/','application/json')).toBe(false))
import {getYearProgress,getCountdownDays} from '../theme'
it('元旦及闰年年度进度',()=>{
 expect(getYearProgress(new Date(2026,0,1))).toEqual({percent:0,dayOfYear:1,totalDays:365,daysLeft:364})
 expect(getYearProgress(new Date(2024,11,31))).toMatchObject({dayOfYear:366,totalDays:366,daysLeft:0})
 expect(getYearProgress(new Date(2026,6,2,12)).percent).toBe(50)
})
it('倒计时按日历日计算',()=>{
 const today=new Date(2024,1,29,23)
 expect(['2024-03-01','2024-02-29','2024-02-28','2026-02-29',''].map(d=>getCountdownDays(d,today))).toEqual([1,0,-1,null,null])
})
it('倒计时配置校验及旧数据兼容',()=>{
 expect(validateSettingsInput({...defaultSettings,countdownDate:'2024-02-29'})).toBe(true)
 expect(validateSettingsInput({...defaultSettings,countdownDate:'2026-02-29'})).toBe(false)
 expect(mergeSettings({playerTitle:'旧标题'}).countdownDate).toBe('')
})
import {COVER_IDS,COVER_LABELS} from '../../types'
import {Cover,Icon,SHORTCUT_ICONS,shortcutIcon} from '../../components/PixelArt'
it.each(COVER_IDS)('文章和友链支持封面 %s',cover=>{
 expect(validatePostInput({...fixtures[0],cover})).toBe(true)
 expect(validateSettingsInput({...defaultSettings,projects:[{title:COVER_LABELS[cover],summary:'',url:'',cover}]})).toBe(true)
 expect(renderToStaticMarkup(createElement(Cover,{id:cover}))).toContain('<path')
})
it('代码块提供复制按钮并转义 HTML',()=>{
 const html=renderToStaticMarkup(createElement(MarkdownView,{content:'```html\n<script>alert(1)</script>\n```'}))
 expect(html).toContain('复制</button>')
 expect(html).toContain('&lt;script&gt;')
 expect(html).not.toContain('<script>')
})
import {mergeBootstrap,applyCoins,applyPostLikes} from '../api'
it('后台旧快照不会覆盖点赞和金币，仍接收新文章和配置',()=>{
 const initial={posts:[{...fixtures[0],likes:0}],coins:0,shortcuts:[]}
 const updated=applyCoins(applyPostLikes(initial,fixtures[0].id,1),1)
 const fresh=mergeBootstrap(updated,{...initial,posts:[fixtures[1],...initial.posts],settings:{brandName:'新站名'}})
 expect(fresh.posts.map(p=>p.likes)).toEqual([0,1])
 expect(fresh.coins).toBe(1)
 expect(fresh.settings?.brandName).toBe('新站名')
 expect(initial.posts[0].likes).toBe(0)
 expect(applyPostLikes(updated,fixtures[0].id,0).posts[0].likes).toBe(1)
 expect(applyCoins(updated,0).coins).toBe(1)
})

import {moveItem} from '../api'
import {validateReorderIds} from '../../../functions/api/_shared'
it('入口前后移动不修改原数组，无效位置保持原顺序',()=>{
 const ids=[1,2,3]
 expect(moveItem(ids,2,0)).toEqual([3,1,2])
 expect(moveItem(ids,0,2)).toEqual([2,3,1])
 expect(ids).toEqual([1,2,3])
 for(const index of [-1,0,1.5,3])expect(moveItem(ids,0,index)).toBe(ids)
})
it('排序仅接受不重复的正整数 ID',()=>{
 expect(validateReorderIds([3,2,1])).toBe(true)
 for(const ids of [null,[],[1,1],[0],[-1],[1.5],['1'],Array.from({length:201},(_,i)=>i+1)])expect(validateReorderIds(ids)).toBe(false)
})

it('八款快捷入口图标按位置循环且能渲染',()=>{
 expect(new Set(SHORTCUT_ICONS).size).toBe(8)
 SHORTCUT_ICONS.forEach((name,i)=>{
  expect(shortcutIcon(i)).toBe(name)
  expect(shortcutIcon(i+8)).toBe(name)
  expect(renderToStaticMarkup(createElement(Icon,{name}))).toContain('<path')
 })
})
import {heroCursorUri} from '../bumpFx'
it('光标为两种不同姿势的内联像素 SVG',()=>{
 const poses=[heroCursorUri(false),heroCursorUri(true)]
 expect(poses[0]).not.toBe(poses[1])
 for(const uri of poses){
  expect(uri.startsWith('data:image/svg+xml,')).toBe(true)
  expect(decodeURIComponent(uri.split(',')[1])).toMatch(/^<svg .*width="32" height="32"[\s\S]*<\/svg>$/)
 }
})
import {isNavTrigger} from '../bumpFx'
it.each([['.post',true],['.links a',true],['.readerbar button',true],['.block-box',false],['.hero-idle',false]] as const)('顶击导航分类 %s',(selector,expected)=>{
 expect(isNavTrigger({matches:css=>css.split(', ').includes(selector)})).toBe(expected)
})
import {mapWeatherCode} from '../../../functions/api/weather'
it.each([[0,'clear'],[3,'cloudy'],[61,'rain'],[73,'snow'],[95,'storm']] as const)('天气码 %i 对应 %s',(code,kind)=>expect(mapWeatherCode(code)).toBe(kind))

import {detectImageMime,MAX_IMAGE_BYTES,onRequestPost as upload} from '../../../functions/api/images'
import {onRequestGet as readImage} from '../../../functions/api/images/[id]'
import type {PagesContext} from '../../../functions/api/_shared'
import {isSafeImageUrl} from '../../components/MarkdownView'
import {prepareImageForUpload} from '../image'
const png=new Uint8Array([137,80,78,71,13,10,26,10])
it('站内图片检查文件头',()=>{
 expect(detectImageMime(png)).toBe('image/png')
 expect(detectImageMime(new Uint8Array([255,216,255]))).toBe('image/jpeg')
 expect(detectImageMime(new TextEncoder().encode('GIF89a'))).toBe('image/gif')
 expect(detectImageMime(new TextEncoder().encode('RIFF1234WEBP'))).toBe('image/webp')
 for(const s of ['text','<html>','RIFF1234abcd'])expect(detectImageMime(new TextEncoder().encode(s))).toBeNull()
})
it('站内图片保留小图并拒绝超限动图',async()=>{
 const file=new Blob([png],{type:'image/png'})
 expect(await prepareImageForUpload(file)).toBe(file)
 await expect(prepareImageForUpload(new Blob([new Uint8Array(MAX_IMAGE_BYTES+1)],{type:'image/gif'}))).rejects.toThrow('750KB')
})
it('站内图片仅允许图片语法和安全路径',()=>{
 const render=(content:string)=>renderToStaticMarkup(createElement(MarkdownView,{content}))
 expect(isSafeImageUrl('/api/images/abc12345')).toBe(true)
 expect(render('![截图](/api/images/abc12345)')).toContain('src="/api/images/abc12345"')
 expect(render('![x](/api/images/../secret) [链接](/api/images/abc12345) ![x](data:image/png;base64,xxx)')).not.toMatch(/href=|src=/)
})
function imageDb():PagesContext['env']['DB']{
 const rows=new Map<string,{mime:string,data:number[]}>()
 return {batch:async()=>[],prepare(sql){
  let args:unknown[]=[]
  return {bind(...values){args=values;return this},all:async()=>({results:[]}),
   async first<T>(){return (rows.get(String(args[0])) as T|undefined)||null},
   async run(){
    if(sql.startsWith('INSERT'))rows.set(String(args[0]),{mime:String(args[1]),data:Array.from(args[2] as Uint8Array)})
    return {meta:{changes:1}}
   }}
 }}
}
it('站内图片鉴权、大小、格式、上传和公开读取',async()=>{
 const env={DB:imageDb(),ADMIN_TOKEN:'test'}
 const post=(body:BodyInit,type='image/png',token='test')=>upload({env,params:{id:''},request:new Request('https://example.org/api/images',{method:'POST',body,headers:{'Content-Type':type,Authorization:'Bearer '+token}})})
 const get=(id:string)=>readImage({env,params:{id},request:new Request('https://example.org/api/images/'+id)})
 await withCrypto(async()=>{
  expect((await post(png,'image/png','')).status).toBe(401)

  expect((await post(new Uint8Array(MAX_IMAGE_BYTES+1))).status).toBe(413)
  expect((await post(png,'image/jpeg')).status).toBe(400)
  expect((await post('<html>')).status).toBe(400)
  expect((await post('')).status).toBe(400)
  const result=await post(png)
  expect(result.status).toBe(201)
  const {id,url}=await result.json()
  expect(url).toBe('/api/images/'+id)
  const image=await get(id)
  expect(image.status).toBe(200)
  expect(image.headers.get('cache-control')).toContain('immutable')
  expect(image.headers.get('content-type')).toBe('image/png')
  expect(image.headers.get('x-content-type-options')).toBe('nosniff')
  expect(new Uint8Array(await image.arrayBuffer())).toEqual(png)
  expect((await get('missing1')).status).toBe(404)
  expect((await get('../')).status).toBe(400)
 })
})
// 仅在串行接口测试内补齐 Workers 的摘要比较方法。
async function withCrypto(test:()=>Promise<void>){
 const subtle=crypto.subtle
 if('timingSafeEqual' in subtle)return test()
 const compare=(a:ArrayBuffer,b:ArrayBuffer)=>new Uint8Array(a).every((v,i)=>v===new Uint8Array(b)[i])
 Object.defineProperty(subtle,'timingSafeEqual',{configurable:true,value:compare})
 try{await test()}finally{Reflect.deleteProperty(subtle,'timingSafeEqual')}
}
import {cleanupUnusedImages} from '../../../functions/api/_shared'
import {onRequestDelete as cleanImages} from '../../../functions/api/images'
async function testDatabase(){
 const sqlite='node:sqlite',fs='node:fs'
 const {DatabaseSync}=await import(sqlite),{readFileSync}=await import(fs)
 const db=new DatabaseSync(':memory:')
 const DB:PagesContext['env']['DB']={batch:async()=>[],prepare(sql){
  const stmt=db.prepare(sql)
  let args:unknown[]=[]
  return {bind(...values){args=values;return this},all:async()=>({results:stmt.all(...args)}),
   first:async()=>stmt.get(...args),run:async()=>({meta:stmt.run(...args)})}
 }}
 db.exec(readFileSync('migrations/0001_init.sql','utf8'))
 return {DB,db,readFileSync}
}
import {normalizePostDate,listPosts} from '../../../functions/api/_shared'
import {sortPostsByDate} from '../../data/posts'
import {onRequestPost as createArticle} from '../../../functions/api/posts'
import {onRequestPut as editArticle} from '../../../functions/api/posts/[id]'
it.each(['2026-03-01','2026.03.01','2026-02-29','','乱码'])('发布日期校验 %s',date=>{
 const valid=['2026-03-01','2026.03.01'].includes(date)
 expect(normalizePostDate(date)).toBe(valid?'2026.03.01':null)
 expect(validatePostInput({...fixtures[0],date})).toBe(valid)
})
it('发布日期排序稳定且不改动缓存',()=>{
 const list=['2024.01.01','2026.03.01','2026-03-01'].map((date,id)=>({date,id}))
 expect(sortPostsByDate(list).map(p=>p.id)).toEqual([1,2,0]);expect(list[0].id).toBe(0)
})
it('发布日期写入、修改、兼容旧请求和同日排序',async()=>{
 const {DB,db}=await testDatabase()
 const context=(id:string,date?:string)=>({env:{DB,ADMIN_TOKEN:'test'},params:{id},request:new Request('https://example.org/api/posts',{method:id?'PUT':'POST',headers:{Authorization:'Bearer test'},body:JSON.stringify({...fixtures[0],date})})})
 try{
  await withCrypto(async()=>{
   const result=await createArticle(context('','2026-03-01'))
   expect(result.status).toBe(201)
   const {id}=await result.json()
   expect((await listPosts(DB))[0].date).toBe('2026.03.01')
   expect((await editArticle(context(id,'2025.03.01'))).status).toBe(200)
   expect((await editArticle(context(id))).status).toBe(200)
   expect((await listPosts(DB))[0].date).toBe('2025.03.01')
   db.exec(`INSERT INTO posts(id,title,category,date,summary,body,created_at) VALUES
    ('a','a','c','2026.01.01','s','[]',2),('b','b','c','2026-01-01','s','[]',2),('c','c','c','2026.01.01','s','[]',1)`)
   expect((await listPosts(DB)).map(p=>p.id)).toEqual(['b','a','c',id])
  })
 }finally{db.close()}
})
it('清理未用图片保护已保存引用、近期上传和未授权访问',async()=>{
 const {DB,db,readFileSync}=await testDatabase()
 const clean=(token:string)=>cleanImages({env:{DB,ADMIN_TOKEN:'test'},params:{id:''},request:new Request('https://example.org/api/images',{method:'DELETE',headers:{Authorization:'Bearer '+token}})})
 try{
  expect(await cleanupUnusedImages(DB)).toEqual({deleted:0,remaining:0,bytes:0})
  db.exec(readFileSync('migrations/0003_images.sql','utf8'))
  db.exec(`INSERT INTO images(id,mime,data,created_at) VALUES
   ('cover001','image/png',zeroblob(1),0),('body0001','image/png',zeroblob(2),0),
   ('friend01','image/png',zeroblob(4),0),('unused01','image/png',zeroblob(8),0),('recent01','image/png',zeroblob(16),unixepoch());
   INSERT INTO posts(id,title,category,date,summary,cover,body) VALUES('p','t','c','d','s','/api/images/cover001','["![x](/api/images/body0001)"]');
   INSERT INTO site_meta VALUES('settings','{"projects":[{"cover":"/api/images/friend01"}]}');`)
  expect(await cleanupUnusedImages(DB,86400)).toEqual({deleted:1,remaining:4,bytes:23})
  await withCrypto(async()=>{
   expect((await clean('wrong')).status).toBe(401)
   const result=await clean('test')
   expect(result.status).toBe(200)
   expect(await result.json()).toEqual({deleted:1,remaining:3,bytes:7})
  })
  expect(await cleanupUnusedImages(DB)).toEqual({deleted:0,remaining:3,bytes:7})
 }finally{db.close()}
})

import {isValidCover,type CoverId} from '../../types'
import {fillEdges,pixelateRgba,generatePixelCover} from '../image'
it.each(['/api/images/abc12345','/api/images/../x','javascript:alert(1)','https://example.com/a.png','/api/images/x'])('像素封面校验 %s',value=>{
 const valid=value==='/api/images/abc12345',cover=value as CoverId
 expect(isValidCover(value)).toBe(valid)
 expect(validatePostInput({...fixtures[0],cover})).toBe(valid)
 const settings={...defaultSettings,projects:[{title:'友链',summary:'',url:'',cover}]}
 expect(validateSettingsInput(settings)).toBe(valid)
 expect(mergeSettings(settings).projects.length).toBe(valid?1:0)
})
it('像素封面渲染站内图片',()=>{
 const html=renderToStaticMarkup(createElement(Cover,{id:'/api/images/abc12345'}))
 expect(html).toContain('<img class="cover pixel-cover"')
 expect(html).toContain('src="/api/images/abc12345"')
})
it('像素封面有序抖动、八级色阶与不透明背景',()=>{
 const data=new Uint8ClampedArray(64).fill(127)
 pixelateRgba(data,4,4)
 expect(new Set(data)).toEqual(new Set([109,146,255]))
 data.forEach((v,i)=>expect(i%4===3?[255]:[0,36,73,109,146,182,219,255]).toContain(v))
})
it('像素封面左右延展红色边缘且不改变主体',()=>{
 const data=new Uint8ClampedArray(5*3*4),red=[255,0,0,255]
 for(const i of [1,2,3,6,8,11,12,13])data.set(red,i*4)
 data.set([0,255,0,255],28)
 fillEdges(data,{width:5,height:3},{x:1,y:0,w:3,h:3})
 for(let i=0;i<15;i++)expect([...data.slice(i*4,i*4+4)]).toEqual(i===7?[0,255,0,255]:red)
})
it('像素封面上下融合各自边缘均色',()=>{
 const data=new Uint8ClampedArray(32)
 data.set([0,0,0,255,200,0,0,255,0,100,0,255,0,0,0,255],8)
 fillEdges(data,{width:2,height:4},{x:0,y:1,w:2,h:2})
 expect([...data.slice(0,8)]).toEqual([50,0,0,255,150,0,0,255])
 expect([...data.slice(-8)]).toEqual([0,75,0,255,0,25,0,255])
})
it('像素封面拒绝空文件',async()=>{await expect(generatePixelCover(new Blob())).rejects.toThrow('图片内容为空')})

import {vi} from 'vitest'
it.each([[800,600,[32,0,64,48]],[600,900,[48,0,32,48]],[1600,400,[0,8,128,32]],[800,300,[0,0,128,48]]] as const)('像素封面完整缩放 %i×%i',async(w,h,box)=>{
 const image={width:w,height:h,close:vi.fn()},drawImage=vi.fn()
 vi.stubGlobal('createImageBitmap',async()=>image)
 vi.stubGlobal('document',{createElement:()=>({
  getContext(){return {canvas:this,drawImage,fillRect:vi.fn(),putImageData:vi.fn(),getImageData:()=>({data:new Uint8ClampedArray(128*48*4)})}},
  toBlob(done:(blob:Blob)=>void){done(new Blob([png],{type:'image/png'}))}
 })})
 try{
  await generatePixelCover(new Blob([png]))
  expect(drawImage.mock.calls.map(call=>call.slice(1))).toEqual([box,[0,0,512,192]])
  expect(image.close).toHaveBeenCalledOnce()
 }finally{vi.unstubAllGlobals()}
})

import {onRequestPost as earn} from '../../../functions/api/coins'
it('跑酷金币兼容单枚、批量和非法输入',async()=>{
 const name='node:sqlite',{DatabaseSync}=await import(name),db=new DatabaseSync(':memory:')
 db.exec("CREATE TABLE site_meta(key TEXT,value INTEGER); INSERT INTO site_meta VALUES('coins',0)")
 const DB:PagesContext['env']['DB']={...imageDb(),prepare(sql){
  let args:unknown[]=[]
  return {...imageDb().prepare(sql),bind(...values){args=values;return this},first:async()=>db.prepare(sql).get(...args)}
 }}
 const post=(body?:string)=>earn({env:{DB},params:{id:''},request:new Request('https://example.org/api/coins',{method:'POST',body})})
 try{
  expect(await (await post()).json()).toEqual({coins:1})
  for(const raw of ['{','null','{}','{"delta":0}','{"delta":101}','{"delta":1.5}'])expect((await post(raw)).status).toBe(400)
  expect(await (await post('{"delta":5}')).json()).toEqual({coins:6})
 }finally{db.close()}
})

import {createRunner,jumpRunner,stepRunner,GROUND_Y,PLAYER_H,PLAYER_X} from '../runner'
it('跑酷二段跳、落地和时间步长上限',()=>{
 const s=createRunner()
 expect(jumpRunner(s)).toBe(true)
 stepRunner(s,1)
 expect(s.distance).toBeLessThan(12)
 expect(jumpRunner(s)).toBe(true)
 expect(jumpRunner(s)).toBe(false)
 for(let i=0;i<50;i++)stepRunner(s,0.016)
 expect(s.player.jumps).toBe(0)
 expect(s.player.y).toBe(GROUND_Y-PLAYER_H)
})
it('跑酷顶砖只给一次金币，踩砖重置跳跃',()=>{
 const s=createRunner(),block={id:0,x:PLAYER_X,y:140,w:32,h:32,hit:false,bump:0}
 s.blocks=[block];jumpRunner(s)
 s.player.y=174
 expect(stepRunner(s,0.01).block).toBe(true)
 expect([s.coins,s.score,s.player.y]).toEqual([1,10,172])
 jumpRunner(s);stepRunner(s,0.01)
 expect(s.coins).toBe(1)
 s.player.y=109;s.player.vy=150
 stepRunner(s,0.01)
 expect([s.player.y,s.player.jumps]).toEqual([110,0])
})
it('跑酷拾取一次、撞管后停止结算',()=>{
 const s=createRunner();s.status='running'
 s.pickups=[{id:0,x:100,y:220,taken:false}]
 expect(stepRunner(s,0.01).coin).toBe(true)
 expect([s.coins,s.score]).toEqual([1,5])
 s.pipes=[{id:1,x:100,w:36,h:42}]
 expect(stepRunner(s,0.01).over).toBe(true)
 expect(s.status).toBe('over')
 expect(stepRunner(s,0.01)).toEqual({coin:false,block:false,stomp:false,over:false})
 expect(jumpRunner(s)).toBe(false)
})

import {togglePause} from '../runner'
it('暂停不推进跑酷物理或消耗跳跃',()=>{
 const s=createRunner();expect(togglePause(s)).toBe(false)
 jumpRunner(s);expect(togglePause(s)).toBe(true)
 const before=structuredClone(s)
 expect(jumpRunner(s)).toBe(false);stepRunner(s,0.05);expect(s).toEqual(before)
 expect(togglePause(s)).toBe(true);stepRunner(s,0.02);expect(s.distance).toBeGreaterThan(0)
})
it.each(['goomba','bird'] as const)('踩头弹起并回收 %s',kind=>{
 const s=createRunner(),y=kind==='bird'?145:212
 s.status='running';s.player={y:y-PLAYER_H-1,vy:250,jumps:2,step:0}
 s.enemies=[{id:1,x:96,y,w:26,h:24,vx:-55,kind,dead:0}]
 expect(stepRunner(s,0.01).stomp).toBe(true)
 expect([s.score,s.player.vy,s.player.jumps]).toEqual([20,-380,1])
 expect(s.particles.some(p=>p.text==='+20')).toBe(true)
 for(let i=0;i<20;i++)stepRunner(s,0.016)
 expect(s.enemies).toHaveLength(0)
})
it('跑酷侧撞小怪结束',()=>{
 const s=createRunner();s.status='running'
 s.enemies=[{id:1,x:98,y:212,w:26,h:24,vx:-55,kind:'goomba',dead:0}]
 expect(stepRunner(s,0.01).over).toBe(true);expect(togglePause(s)).toBe(false)
})
it('跑酷长局生成两种怪物和多层砖，数量有界',()=>{
 const s=createRunner(),kinds=new Set<string>(),levels=new Set<number>()
 let seed=17,peak=0
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<9000;i++){
  s.status='running';stepRunner(s,1/60,rand)
  s.enemies.forEach(e=>kinds.add(e.kind))
  const [a,b]=s.blocks
  if(b&&b.x-a.x<40)levels.add(a.y-b.y)
  peak=Math.max(peak,s.blocks.length+s.enemies.length+s.particles.length+s.pickups.length)
 }
 expect(kinds).toEqual(new Set(['goomba','bird']));expect(levels).toEqual(new Set([0,46]));expect(peak).toBeLessThan(60)
})
it('音效开关记忆并在重新加载后生效',async()=>{
 const values=new Map<string,string>()
 vi.stubGlobal('localStorage',{getItem:(k:string)=>values.get(k),setItem:(k:string,v:string)=>values.set(k,v)})
 vi.stubGlobal('AudioContext',class{
  createOscillator(){return {frequency:{},connect:()=>({connect:vi.fn()}),start:vi.fn(),stop:vi.fn()}}
  createGain(){return {gain:{exponentialRampToValueAtTime:vi.fn()}}}
 })
 try{
  vi.resetModules();const sound=await import('../sound');sound.toggleSound()
  expect(values.get('world:sound')).toBe('1')
  vi.resetModules();const restored=await import('../sound');expect(restored.enabled).toBe(true)
  restored.toggleSound();expect(values.get('world:sound')).toBe('0')
 }finally{vi.unstubAllGlobals();vi.resetModules()}
})

import {askConfirm,connectConfirm} from '../../components/PixelConfirm'
it('像素确认框在未挂载、替换、取消和卸载时不执行危险操作',async()=>{
 expect(await askConfirm('未挂载')).toBe(false)
 const render=vi.fn(),disconnect=connectConfirm(render)
 try{
  const first=askConfirm('继续吗？')
  const previous=render.mock.calls[0][0]
  expect(previous).toMatchObject({message:'继续吗？',confirmText:'确认',cancelText:'取消'})
  const second=askConfirm({message:'删除？',danger:true,confirmText:'永久删除'})
  expect(await first).toBe(false)
  previous.answer(true)
  render.mock.calls.at(-1)![0].answer(false)
  expect(await second).toBe(false)
  const third=askConfirm('确认')
  render.mock.calls.at(-1)![0].answer(true)
  expect(await third).toBe(true)
  const last=askConfirm('离开');disconnect();expect(await last).toBe(false)
 }finally{disconnect()}
})

import {placeTooltip} from '../../components/PixelTooltip'
it.each([[140,100,90,62],[300,100,192,62],[0,100,8,62],[140,4,90,32]])('悬浮提示在 %i,%i 自动避开视口边缘',(left,top,x,y)=>{
 expect(placeTooltip({left,top,width:20,height:20},{width:120,height:30},{width:320,height:200})).toEqual({left:x,top:y})
})

import {buildCalendarMonth,formatLocalDate} from '../../components/PixelDatePicker'
it.each([[2024,2,29,'2024-01-29'],[2026,2,28,'2026-01-26'],[2026,1,31,'2025-12-29'],[2026,12,31,'2026-11-30']] as const)('像素日历 %i 年 %i 月周一对齐',(year,month,count,start)=>{
 const cells=buildCalendarMonth(year,month)
 expect(cells).toHaveLength(42)
 expect(cells[0]).toMatchObject({date:start,outside:true})
 expect(cells.filter(c=>!c.outside)).toHaveLength(count)
 expect(cells.some(c=>c.date===`${year}-02-29`)).toBe(year===2024)
 if(month===12){
  expect(cells).toContainEqual({day:26,date:'2026-12-26',outside:false})
  expect(cells).toContainEqual({day:1,date:'2027-01-01',outside:true})
 }
})
it('本地日期补齐月份和日期',()=>expect(formatLocalDate(new Date(2026,0,2))).toBe('2026-01-02'))

import {distributeMasonry} from '../../data/posts'
it('瀑布流单列保留发布日期顺序',()=>expect(distributeMasonry(fixtures,1)).toEqual([fixtures]))
it('瀑布流优先左列并向较短列补位',()=>{
 const long={...fixtures[0],summary:'文'.repeat(160)}
 expect(distributeMasonry([long,fixtures[1],fixtures[2]],2)).toEqual([[long],[fixtures[1],fixtures[2]]])
})
it('瀑布流兼容空列表',()=>expect(distributeMasonry([],2)).toEqual([[],[]]))

import {isMailtoUrl,isShortcutUrl,validLink} from '../storage'
import {onRequestPut as editShortcut} from '../../../functions/api/shortcuts/[id]'
it.each([
 ['mailto:hutilii0627@gmail.com',true,true],['mailto:user@example.com?subject=Hi',true,true],
 ['https://example.com',false,true],['mailto:',false,false],['mailto:bad',false,false],
 ['mailto:a@b.c\nBcc:x',false,false],['javascript:void(0)',false,false]
] as const)('快捷入口地址校验 %s',(url,mail,ok)=>{
 expect(isMailtoUrl(url)).toBe(mail);expect(isShortcutUrl(url)).toBe(ok)
 expect(validLink({name:'联系',url})).toBe(ok);expect(validateShortcutInput({name:'联系',url})).toBe(ok)
})
it('快捷入口修改鉴权、校验并保存 mailto 地址',async()=>{
 const {DB,db}=await testDatabase()
 db.exec("INSERT INTO shortcuts(id,name,url) VALUES(1,'旧','https://example.com')")
 const put=(id:string,body:unknown,token='test')=>editShortcut({env:{DB,ADMIN_TOKEN:'test'},params:{id},request:new Request('https://example.org/api/shortcuts/'+id,{method:'PUT',headers:{Authorization:'Bearer '+token},body:JSON.stringify(body)})})
 try{
  await withCrypto(async()=>{
   expect((await put('1',{name:'邮箱',url:'mailto:hutilii0627@gmail.com'},'')).status).toBe(401)
   expect((await put('1',{name:'邮箱',url:'mailto:bad'})).status).toBe(400)
   expect((await put('9',{name:'邮箱',url:'mailto:hutilii0627@gmail.com'})).status).toBe(404)
   expect((await put('1',{name:'邮箱',url:' mailto:hutilii0627@gmail.com '})).status).toBe(200)
   expect(db.prepare('SELECT name,url FROM shortcuts WHERE id=1').get()).toEqual({name:'邮箱',url:'mailto:hutilii0627@gmail.com'})
  })
 }finally{db.close()}
})

import {parseRoute,buildRoutePath} from '../route'
import {extractHeadings} from '../../components/MarkdownView'
import {buildRssXml} from '../../../functions/rss.xml'
import {connectToast,notifyToast} from '../../components/PixelConfirm'
it('路由直达、编码与非法路径',()=>{
 for(const page of ['home','blog','about','projects','admin'] as const)expect(parseRoute(buildRoutePath(page))).toEqual({page})
 for(const postId of ['google-photos-to-onedrive','中文 / #'])expect(parseRoute(buildRoutePath('post',postId))).toEqual({page:'post',postId})
 expect(parseRoute('/post/%zz')).toEqual({page:'home'})
 expect(parseRoute('/','#/admin')).toEqual({page:'admin'})
})
it('目录跳过代码块并与正文编号一致',()=>{
 const content='# 文章\n## **标题**\n```bash\n## 注释\n```\n### [链接](https://example.org) `a_b`\n![图](/api/images/abc12345)'
 expect(extractHeadings(content)).toEqual([{id:'h-0',level:2,text:'标题'},{id:'h-1',level:3,text:'链接 a_b'}])
 const html=renderToStaticMarkup(createElement(MarkdownView,{content,withIds:true,onImageClick:()=>{}}))
 expect(html).toContain('<h2 id="h-0"');expect(html).toContain('<h3 id="h-1"');expect(html).toContain('zoomable')
 expect(renderToStaticMarkup(createElement(MarkdownView,{content}))).not.toMatch(/id="h-|zoomable/)
})
it('RSS 转义、文章链接与发布日期',()=>{
 const xml=buildRssXml('https://example.org',{pageTitle:'A&B'},[{...fixtures[0],id:'中文',title:`<"'>`,date:'2026.12.30'}])
 expect(xml).toContain('A&amp;B');expect(xml).toContain('&lt;&quot;&apos;&gt;')
 expect(xml).toContain('https://example.org/post/%E4%B8%AD%E6%96%87')
 expect(xml).toContain('<pubDate>Wed, 30 Dec 2026 00:00:00 GMT</pubDate>')
})
it('轻提示仅发送给已挂载的宿主',()=>{
 notifyToast('未挂载');const show=vi.fn(),disconnect=connectToast(show)
 notifyToast('失败','err');disconnect();notifyToast('已卸载')
 expect(show).toHaveBeenCalledExactlyOnceWith({text:'失败',kind:'err'})
})

import {shouldPlayIntro,pickIntroVariant} from '../../components/IntroSplash'
it('开场动画仅在首次访问首页且允许动画时播放',()=>{
 expect(shouldPlayIntro('home',false,false)).toBe(true)
 expect(shouldPlayIntro('home',true,false)).toBe(false)
 expect(shouldPlayIntro('home',false,true)).toBe(false)
 for(const page of ['admin','post','blog','projects','about'] as const)expect(shouldPlayIntro(page,false,false)).toBe(false)
})
it('开场动画仅在水管和砖墙中随机选择',()=>{
 expect(pickIntroVariant(()=>0.2)).toBe('pipe')
 expect(pickIntroVariant(()=>0.8)).toBe('wall')
})

import {onRequestPost as loginSession,onRequestGet as sessionStatus,onRequestDelete as logoutSession} from '../../../functions/api/auth/verify'
it('管理员签名会话支持登录、受保护请求、退出和过期',async()=>{
 const {DB,db}=await testDatabase()
 const env={DB,ADMIN_TOKEN:'session-test-secret'}
 const context=(method:string,cookie='',token?:string)=>({env,params:{id:''},request:new Request('https://example.org/api/auth/verify',{method,headers:{Cookie:cookie,'Content-Type':'application/json'},body:token?JSON.stringify({token}):undefined})})
 try{
  await withCrypto(async()=>{
   expect((await loginSession(context('POST','','wrong'))).status).toBe(401)
   const res=await loginSession(context('POST','',env.ADMIN_TOKEN))
   expect(res.status).toBe(200)
   const header=res.headers.get('set-cookie')||''
   for(const attr of ['pixel_session=','Secure','HttpOnly','SameSite=Strict','Path=/api'])expect(header).toContain(attr)
   expect(header).not.toContain(env.ADMIN_TOKEN);expect(header).not.toContain('Max-Age')
   const cookie=header.split(';')[0],bad=cookie.slice(0,-1)+(cookie.endsWith('a')?'b':'a')
   const status=async(c:string)=>(await sessionStatus(context('GET',c))).json()
   expect(await status('')).toEqual({authenticated:false})
   expect(await status('other=1; '+cookie)).toEqual({authenticated:true})
   expect(await status(bad)).toEqual({authenticated:false})
   expect((await cleanImages(context('DELETE',cookie))).status).toBe(200)
   expect((await cleanImages(context('DELETE',bad))).status).toBe(401)
   const logout=await logoutSession(context('DELETE',cookie))
   expect(logout.headers.get('set-cookie')).toContain('Max-Age=0')
   vi.useFakeTimers({toFake:['Date']});vi.setSystemTime(Date.now()+86401000)
   expect(await status(cookie)).toEqual({authenticated:false})
  })
 }finally{vi.useRealTimers();db.close()}
})
