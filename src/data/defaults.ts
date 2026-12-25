import {COVER_IDS} from '../types'
import {getCountdownDays} from '../utils/theme'
import {isHttpUrl} from '../utils/storage'
﻿import type {SiteSettings,ProjectItem,ShortcutItem} from '../types'
export const sites:ShortcutItem[]=[]
export const defaultSettings:SiteSettings={
 pageTitle:'WORLD 1-1 · 像素主页与博客',brandName:'WORLD 1-1',navLabels:{home:'首页',blog:'文章',projects:'友链',about:'关于'},
 playerTag:'PLAYER 01',heroTitle:'像素漫游日记',nightSubtitle:'欢迎回到像素世界',statsTitle:'PLAYER STATS · 角色档案',
 hp:100,xp:0,skills:[],pipesTitle:'WARP PIPES · 分类传送',timeWidgetTitle:'TIME QUEST · 时间进度',countdownLabel:'',countdownDate:'',
 aboutTitle:'你好，我是玩家一号。',aboutBody:'',
 projects:[]
}
export const textLimits={pageTitle:120,brandName:30,playerTag:36,heroTitle:48,nightSubtitle:100,statsTitle:60,pipesTitle:60,timeWidgetTitle:40,countdownLabel:40,countdownDate:10,aboutTitle:100,aboutBody:8000}
function validText(s:unknown,max:number){return typeof s==='string'&&!!s.trim()&&s.length<=max}
function validSetting(k:keyof typeof textLimits,value:unknown){
 if(k==='countdownDate')return typeof value==='string'&&(value===''||getCountdownDays(value)!==null)
 if(k==='countdownLabel')return typeof value==='string'&&value.length<=textLimits.countdownLabel
 if(k==='aboutBody')return typeof value==='string'&&value.length<=textLimits.aboutBody
 return validText(value,textLimits[k])
}
function validProject(p:ProjectItem){
 if(!p||!validText(p.title,100)||typeof p.summary!=='string'||p.summary.length>600)return false
 if(!COVER_IDS.includes(p.cover)||typeof p.url!=='string')return false
 return p.url===''||(p.url.length<=2048&&isHttpUrl(p.url))
}
function validSkills(v:unknown){return Array.isArray(v)&&v.length<=32&&v.every(s=>validText(s,40))}
function validProjects(v:unknown){return Array.isArray(v)&&v.length<=100&&v.every(validProject)}
const keys=Object.keys(textLimits) as (keyof typeof textLimits)[]
const menus=Object.keys(defaultSettings.navLabels) as (keyof SiteSettings['navLabels'])[]
export function validateSettingsInput(raw:unknown):raw is SiteSettings{
 if(!raw||typeof raw!=='object')return false
 const s=raw as SiteSettings
 if(!keys.every(k=>validSetting(k,s[k])))return false
 if(!menus.every(k=>validText(s.navLabels?.[k],16)))return false
 if(![s.hp,s.xp].every(n=>Number.isInteger(n)&&n>=0&&n<=100))return false
 return validSkills(s.skills)&&validProjects(s.projects)
}
export function mergeSettings(raw:unknown):SiteSettings{
 const s=raw as SiteSettings
 const result={...defaultSettings,navLabels:{...defaultSettings.navLabels}}
 if(!s||typeof s!=='object')return result
 for(const k of keys)if(validSetting(k,s[k]))result[k]=s[k]
 for(const k of menus)if(validText(s.navLabels?.[k],16))result.navLabels[k]=s.navLabels[k]
 for(const k of ['hp','xp'] as const)if(Number.isFinite(s[k]))result[k]=Math.max(0,Math.min(100,Math.round(s[k])))
 if(validSkills(s.skills))result.skills=s.skills
 if(validProjects(s.projects))result.projects=s.projects
 return result
}
