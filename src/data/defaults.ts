export const sites=[['GitHub','github.com'],['B站','www.bilibili.com'],['AI','chatgpt.com'],['笔记','www.notion.so'],['邮箱','mail.google.com'],['文档','docs.google.com']].map(([name,host])=>({name,url:'https://'+host}))
export const projects=['像素天气站','迷你调色板','星空计时器']
export const skills=['React','TypeScript','Pixel Art']
export const activity=Array.from({length:84},(_,i)=>(i*i+7*i+Math.floor(i/9))%5)
import type {SiteSettings,ProjectItem} from '../types'
export const defaultSettings:SiteSettings={
 pageTitle:'WORLD 1-1 · 像素主页与博客',brandName:'WORLD 1-1',navLabels:{home:'首页',blog:'文章',projects:'项目',about:'关于'},
 playerTag:'PLAYER 01',heroTitle:'像素漫游日记',nightSubtitle:'欢迎回到像素世界',statsTitle:'PLAYER STATS · 角色档案',
 hp:92,xp:66,skills,pipesTitle:'WARP PIPES · 分类传送',playerTitle:'8-BIT PLAYER',trackName:'云端漫步',
 aboutTitle:'你好，我是玩家一号。',aboutBody:'这里收集前端实验、像素画和日常随笔。',
 projects:projects.map((title,i)=>({title,summary:'概念项目',cover:(['starry','sakura','desk'] as const)[i],url:''}))
}
export const textLimits={pageTitle:120,brandName:30,playerTag:36,heroTitle:48,nightSubtitle:100,statsTitle:60,pipesTitle:60,playerTitle:40,trackName:60,aboutTitle:100,aboutBody:8000}
function validText(s:unknown,max:number){return typeof s==='string'&&!!s.trim()&&s.length<=max}
function validProject(p:ProjectItem){
 if(!p||!validText(p.title,100)||typeof p.summary!=='string'||p.summary.length>600)return false
 if(!['cave','desk','sakura','starry'].includes(p.cover)||typeof p.url!=='string')return false
 return p.url===''||(p.url.length<=2048&&/^https?:\/\//i.test(p.url)&&URL.canParse(p.url))
}
function validSkills(v:unknown){return Array.isArray(v)&&v.length<=32&&v.every(s=>validText(s,40))}
function validProjects(v:unknown){return Array.isArray(v)&&v.length<=100&&v.every(validProject)}
const keys=Object.keys(textLimits) as (keyof typeof textLimits)[]
const menus=Object.keys(defaultSettings.navLabels) as (keyof SiteSettings['navLabels'])[]
export function validateSettingsInput(raw:unknown):raw is SiteSettings{
 if(!raw||typeof raw!=='object')return false
 const s=raw as SiteSettings
 if(!keys.every(k=>validText(s[k],textLimits[k])))return false
 if(!menus.every(k=>validText(s.navLabels?.[k],16)))return false
 if(![s.hp,s.xp].every(n=>Number.isInteger(n)&&n>=0&&n<=100))return false
 return validSkills(s.skills)&&validProjects(s.projects)
}
export function mergeSettings(raw:unknown):SiteSettings{
 const s=raw as SiteSettings
 const result={...defaultSettings,navLabels:{...defaultSettings.navLabels}}
 if(!s||typeof s!=='object')return result
 for(const k of keys)if(validText(s[k],textLimits[k]))result[k]=s[k]
 for(const k of menus)if(validText(s.navLabels?.[k],16))result.navLabels[k]=s.navLabels[k]
 for(const k of ['hp','xp'] as const)if(Number.isFinite(s[k]))result[k]=Math.max(0,Math.min(100,Math.round(s[k])))
 if(validSkills(s.skills))result.skills=s.skills
 if(validProjects(s.projects))result.projects=s.projects
 return result
}
