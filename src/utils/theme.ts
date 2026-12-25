import type {ThemeMode,ThemePeriod} from '../types'
export const labels={auto:'自动',day:'晴空',sunset:'黄昏',night:'星夜'}
export function resolveThemePeriod(date:Date):ThemePeriod{
 const h=date.getHours()
 if(h<6||h>=20)return 'night'
 return h<17?'day':'sunset'
}
export function getEffectivePeriod(mode:ThemeMode,date=new Date()){return mode==='auto'?resolveThemePeriod(date):mode}
export function nextThemeMode(mode:ThemeMode):ThemeMode{return ({auto:'day',day:'sunset',sunset:'night',night:'auto'} as const)[mode]}
export function getGreeting(date:Date){return date.getHours()<12?'早上好':date.getHours()<18?'下午好':'晚上好'}

const dayMs=86400000
// 用本地日历日期计算日序，避免夏令时导致天数偏差。
function calendarDay(date:Date){
 return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/dayMs
}
export function getYearProgress(date:Date){
 const year=date.getFullYear()
 const start=new Date(year,0,1),end=new Date(year+1,0,1)
 const totalDays=calendarDay(end)-calendarDay(start)
 const dayOfYear=calendarDay(date)-calendarDay(start)+1
 const percent=Math.floor(1000*(date.getTime()-start.getTime())/(end.getTime()-start.getTime()))/10
 return {percent,dayOfYear,totalDays,daysLeft:totalDays-dayOfYear}
}
export function getCountdownDays(targetDate:string,today=new Date()):number|null{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(targetDate)||targetDate.startsWith('0000'))return null
 const target=new Date(targetDate+'T00:00:00Z')
 if(!Number.isFinite(target.getTime())||target.toISOString().slice(0,10)!==targetDate)return null
 return target.getTime()/dayMs-calendarDay(today)
}
