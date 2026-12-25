import {Icon} from './PixelArt'
import type {SiteSettings,PageView,ThemeMode,ThemePeriod} from '../types'
import {labels,nextThemeMode} from '../utils/theme'

export function TopHud(p:{settings:SiteSettings,go:(v:PageView)=>void,page:PageView,coins:number,mode:ThemeMode,period:ThemePeriod,change:(v:ThemeMode)=>void,sound:boolean,mute:()=>void}){const pages=p.settings.navLabels;return <header><div className="wrap flex items-center justify-between gap-3 flex-wrap"><button className="brand" onClick={()=>p.go('home')}><Icon name="hero"/>{p.settings.brandName}</button><nav>{(Object.keys(pages) as (keyof typeof pages)[]).map(v=><button key={v} aria-pressed={v===p.page} onClick={()=>p.go(v)}>{pages[v]}</button>)}</nav><div className="flex items-center gap-3"><b className="flex items-center"><Icon name="coin" size={22}/><span className="coin-pop" key={p.coins}>×{p.coins}</span></b><button onClick={p.mute}>音效{p.sound?'开':'关'}</button><button className="switch" title="自动 → 晴空 → 黄昏 → 星夜 → 自动" onClick={()=>p.change(nextThemeMode(p.mode))}>{p.mode==='auto'?'自动·':''}{labels[p.period]} ↻</button></div></div></header>}

