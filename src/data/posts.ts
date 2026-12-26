import type {BlogPost} from '../types'
export const posts:BlogPost[]=[]
export function sortPostsByDate<T extends Pick<BlogPost,'date'>>(list:T[]):T[]{
 const key=(date:string)=>date.replaceAll('-','.')
 return [...list].sort((a,b)=>{
  const ka=key(a.date),kb=key(b.date)
  return kb>ka?1:kb<ka?-1:0
 })
}
export function distributeMasonry<T extends Pick<BlogPost,'title'|'summary'>>(items:T[],cols:number):T[][]{
 if(cols<=1)return [items]
 const columns=Array.from({length:cols},():T[]=>[]),heights=columns.map(()=>0)
 for(const item of items){
  const index=heights.indexOf(Math.min(...heights))
  columns[index].push(item)
  // 按标题和摘要估算行高，避免渲染后移动卡片。
  heights[index]+=180+Math.ceil(item.title.length/14)*26+Math.ceil(item.summary.length/20)*22
 }
 return columns
}
export function filterPosts(q:string,category:string,list=posts){return list.filter(p=>(category==='全部'||category===p.category)&&[p.title,p.summary,p.category,...p.body].join(' ').toLowerCase().includes(q.trim().toLowerCase()))}

export function getCategories(list = posts): string[] {
  return ['全部', ...new Set(list.map(post => post.category))]
}

export function slicePipeCategories(categories: string[]) {
  const hasMore = categories.length > 8
  return { pipes: hasMore ? categories.slice(0, 7) : categories, hasMore }
}
export function buildActivityGrid(list:Pick<BlogPost,'date'>[],today=new Date(),days=84){
  const totals=new Map<string,number>()
  for(const post of list){
    const key=post.date.replaceAll('-','.')
    totals.set(key,(totals.get(key)||0)+1)
  }
  // 本地日历按天递增，不用固定毫秒间隔跨过夏令时。
  return Array.from({length:days},(_,i)=>{
    const day=new Date(today.getFullYear(),today.getMonth(),today.getDate()-days+1+i)
    const date=[day.getFullYear(),day.getMonth()+1,day.getDate()].map(n=>String(n).padStart(2,'0')).join('.')
    const count=totals.get(date)||0
    return {date,count,level:Math.min(4,count) as 0|1|2|3|4}
  })
}
