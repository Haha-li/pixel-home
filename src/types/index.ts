export type ThemePeriod='day'|'sunset'|'night'
export type ThemeMode='auto'|ThemePeriod
export type PageView='home'|'blog'|'projects'|'about'|'post'|'admin'
export type SearchEngine='local'|'google'|'bing'|'github'
export type ShortcutItem={id?:number,name:string,url:string}
export const COVER_IDS=['cave','sakura','desk','starry','sunset','forest','city','castle'] as const
export type PresetCoverId=(typeof COVER_IDS)[number]
export type CoverId=PresetCoverId|`/api/images/${string}`
export const CUSTOM_COVER_RE=/^\/api\/images\/[a-zA-Z0-9_-]{8,64}$/
export function isCustomCover(value:unknown):value is `/api/images/${string}`{return typeof value==='string'&&CUSTOM_COVER_RE.test(value)}
export function isValidCover(value:unknown):value is CoverId{return isCustomCover(value)||(typeof value==='string'&&(COVER_IDS as readonly string[]).includes(value))}
export const COVER_LABELS:Record<PresetCoverId,string>={
 cave:'水晶洞',sakura:'樱花林',desk:'书桌',starry:'星空',
 sunset:'海边落日',forest:'像素森林',city:'霓虹夜市',castle:'云端城堡'
}
export type BlogPost={id:string,cover:CoverId,likes?:number,title:string,category:string,date:string,minutes:number,summary:string,body:string[],code:string,tip:string}
export type NavLabels={home:string;blog:string;projects:string;about:string}
export type ProjectItem={title:string;summary:string;cover:CoverId;url:string}
export type SiteSettings={
 pageTitle:string;brandName:string;navLabels:NavLabels;playerTag:string;heroTitle:string;nightSubtitle:string
 statsTitle:string;hp:number;xp:number;skills:string[];pipesTitle:string;timeWidgetTitle:string;countdownLabel:string;countdownDate:string
 aboutTitle:string;aboutBody:string;projects:ProjectItem[]
}
export const weatherLabels={clear:'晴',cloudy:'多云 / 阴',rain:'雨',snow:'雪',storm:'雷雨'} as const
export type WeatherKind=keyof typeof weatherLabels
export type WeatherMode='auto'|WeatherKind
export type WeatherInfo={kind:WeatherKind;temp:number;city:string;label:string}
