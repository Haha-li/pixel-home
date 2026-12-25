import type {BlogPost} from '../types'
export const posts:BlogPost[]=[]
export function filterPosts(q:string,category:string,list=posts){return list.filter(p=>(category==='全部'||category===p.category)&&[p.title,p.summary,p.category,...p.body].join(' ').toLowerCase().includes(q.trim().toLowerCase()))}

export function getCategories(list = posts): string[] {
  return ['全部', ...new Set(list.map(post => post.category))]
}

export function slicePipeCategories(categories: string[]) {
  const hasMore = categories.length > 8
  return { pipes: hasMore ? categories.slice(0, 7) : categories, hasMore }
}
