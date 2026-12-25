import {it,expect} from 'vitest'
import {resolveThemePeriod,nextThemeMode,getEffectivePeriod} from '../theme'
import {filterPosts,slicePipeCategories,getCategories} from '../../data/posts'
it.each([[5,'night'],[6,'day'],[16,'day'],[17,'sunset'],[19,'sunset'],[20,'night']] as const)('hour %i',(h,p)=>expect(resolveThemePeriod(new Date(2026,0,1,h))).toBe(p))
it('cycle',()=>{expect((['auto','day','sunset','night'] as const).map(nextThemeMode)).toEqual(['day','sunset','night','auto']);expect(getEffectivePeriod('day',new Date(2026,0,1,23))).toBe('day')})
it('filter',()=>{expect(filterPosts('星空','技术')).toHaveLength(1);expect(filterPosts('星空','设计')).toHaveLength(0);expect(filterPosts('','全部')).toHaveLength(4)})

it('分类去重并保留文章顺序',()=>expect(getCategories()).toEqual(['全部','技术','设计','随笔']))
it.each([4,8,9])('分类入口数 %i',n=>{
  const categories=Array.from({length:n},(_,i)=>String(i))
  const expected=n===9?categories.slice(0,7):categories
  expect(slicePipeCategories(categories)).toEqual({pipes:expected,hasMore:n===9})
})
import {posts} from '../../data/posts'
import {validatePostInput,validateShortcutInput} from '../../../functions/api/_shared'
it('云端空表不回退到示例文章',()=>expect(filterPosts('','全部',[])).toEqual([]))
it('云端文章按分类搜索',()=>expect(filterPosts('星空','技术',[posts[3]])).toEqual([posts[3]]))
it('文章校验',()=>{
 expect(validatePostInput(posts[0])).toBe(true)
 expect(validatePostInput({...posts[0],body:[]})).toBe(false)
 expect(validatePostInput({...posts[0],category:'全部'})).toBe(false)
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
it('配置校验与项目链接安全',()=>{
 expect(validateSettingsInput(defaultSettings)).toBe(true)
 expect(validateSettingsInput({...defaultSettings,pageTitle:' '})).toBe(false)
 expect(validateSettingsInput({...defaultSettings,projects:[{...defaultSettings.projects[0],url:'javascript:alert(1)'}]})).toBe(false)
})
