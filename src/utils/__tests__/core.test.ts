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
