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
