import {useState} from 'react'
import {isCustomCover,type WeatherKind} from '../types'
﻿import type {BlogPost} from '../types'
export const SHORTCUT_ICONS=['qblock','cap','star','fire','coin','brick','pipe','shell'] as const
export function shortcutIcon(index:number){return SHORTCUT_ICONS[index%SHORTCUT_ICONS.length]}
const icons={
 qblock:<>
  <path fill="#482736" d="M1 0h14v1h1v14h-1v1H1v-1H0V1h1z"/>
  <path fill="#eb7927" d="M1 1h14v14H1z"/><path fill="#ffda52" d="M1 1h13v12H1z"/>
  <path fill="#fff4ac" d="M1 1h13v1H2v10H1z"/>
  <path fill="#482736" d="M5 3h6v1h1v4h-2v1H9v1H7V8h1V7h2V5H6v2H4V4h1zm2 8h2v2H7z"/>
 </>,
 brick:<>
  <path fill="#492538" d="M0 1h16v14H0z"/><path fill="#cc5237" d="M1 2h6v3H1zm7 0h7v3H8zM1 6h3v4H1zm4 0h6v4H5zm7 0h3v4h-3zM1 11h6v3H1zm7 0h7v3H8z"/>
  <path fill="#ffa16b" d="M1 2h6v1H1zm7 0h7v1H8zM1 6h3v1H1zm4 0h6v1H5zm7 0h3v1h-3zM1 11h6v1H1zm7 0h7v1H8z"/>
 </>,
 fire:<>
  <path fill="#175846" d="M7 8h2v5h1v-2h2V9h4v4h-2v2H9v1H6v-1H2v-2H0V9h4v2h2v2h1z"/>
  <path fill="#8cdb4c" d="M1 10h2v2h2v2H3v-1H1zm12 0h2v3h-2v1h-2v-2h2z"/>
  <path fill="#a22c43" d="M5 0h2v3h2V1h3v2h2v5h-2v2H4V8H2V3h2v2h1z"/>
  <path fill="#ff6234" d="M6 2h1v3h3V3h2v4h-1v2H5V7H4V6h2z"/><path fill="#fff6da" d="M7 5h2v2h1v2H6V7h1z"/>
 </>,
 shell:<>
  <path fill="#193442" d="M5 2h6v1h2v2h1v4h2v5H0V9h2V5h1V3h2z"/>
  <path fill="#31b86b" d="M5 3h6v2H9v2H6V5H5zM3 6h2v2h2v2H3zm8-1h1v1h1v4H9V8h2z"/>
  <path fill="#adf569" d="M5 3h4v1H5zM3 6h2v2H3z"/><path fill="#fff2d5" d="M1 10h2v1h10v-1h2v3h-3v-1H4v1H1z"/>
 </>,
 piranha:<>
  <path fill="#164835" d="M7 8h2v8H7zM1 10h4v1h2v4H4v-1H2v-2H1zm14 1h-4v1H9v4h3v-1h2v-2h1z"/>
  <path fill="#85d64b" d="M2 11h3v1h1v2H5v-1H3v-1H2zm11 1h-2v1h-1v2h1v-1h2z"/>
  <path fill="#522339" d="M1 3h2V1h3v2h1v2h2V3h1V1h3v2h2v5h-2v2h-3v1H6v-1H3V8H1z"/>
  <path fill="#ed4841" d="M2 4h2V2h1v3h1v2h4V5h1V2h1v2h2v3h-2v2H4V7H2z"/>
  <path fill="#fff4cf" d="M5 2h1v2h1v1H5zm5 0h1v3H9V4h1zM6 6h1v1H6zm3 0h1v1H9zM3 5h1v1H3zm9 1h1v1h-1zM6 8h2v1H6z"/>
 </>,
 coin:<><path fill="#ec8728" d="M4 1h8v2h2v10h-2v2H4v-2H2V3h2z"/><path fill="#ffda38" d="M5 2h6v2h1v8h-2v2H5v-2H4V4h1z"/><path fill="#fff9a4" d="M6 4h2v7H6z"/></>,
 star:<path fill="#ffd63e" stroke="#9d502d" d="M8 0l2 5 6 1-4 4 1 5-5-3-5 3 1-5-4-4 6-1z"/>,
 cap:<><path fill="#ffe1aa" d="M6 8h4v7H6z"/><path fill="#f34c45" d="M1 11V7h2V4h3V2h5v2h2v3h2v4z"/><path fill="#fff5cc" d="M5 5h3v2H5zm5 3h2v2h-2z"/></>,
 pipe:<><path fill="#164039" d="M0 1h16v6h-1v9H1V7H0z"/><path fill="#27b957" d="M1 2h14v4H1zm1 5h12v9H2z"/><path fill="#b6f861" d="M2 2h3v4H2zm1 5h3v9H3z"/><path fill="#08734b" d="M12 2h2v4h-2zm-1 5h2v9h-2z"/></>,
 hero:<><path fill="#272338" d="M4 0h8v2h2v9h-2v5H9v-3H7v3H3v-5H1V5h2V2h1z"/><path fill="#fc924c" d="M4 2h8v2h2v2H2V4h2z"/><path fill="#ffd69a" d="M5 6h8v4H5z"/><path d="M7 6h1v2H7zm4 0h1v2h-1z"/><path fill="#33cfc4" d="M3 10h9v2H3z"/><path fill="#ffe674" d="M7 2h3v2H7z"/></>,
 tape:<><path fill="#322c45" d="M0 2h16v12H0z"/><path fill="#ed8055" d="M1 3h14v8H1z"/><path fill="#fff1bb" d="M2 4h12v2H2zm1 4h10v2H3z"/><path d="M4 8h2v2H4zm6 0h2v2h-2z"/></>,
 lamp:<><path fill="#33253e" d="M7 1h2v2h3v7H9v6H7v-6H4V3h3z"/><path fill="#ffe28b" d="M5 4h6v5H5z"/></>}
export function Icon({name,size=32}:{name:keyof typeof icons,size?:number}){return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges">{icons[name]}</svg>}
const dots=Array.from({length:95},(_,i)=>i)
export function Landscape({weather='clear'}:{weather?:WeatherKind}){
 const snowy=weather==='snow'
 const wet=weather==='rain'||weather==='storm'
 return <div className={'weather-layer '+weather} aria-hidden="true">
 {weather==='clear'&&<svg className="celestial" viewBox="0 0 32 32">
  <circle className="sun" cx="16" cy="16" r="15" fill="#fff3af"/>
  <path className="moon" fill="#fff5cd" d="M22 2.25A15 15 0 1 0 30 21A13 13 0 0 1 22 2.25Z"/>
 </svg>}
 <svg className="land" viewBox="0 0 480 126" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true">
<g className="stars" fill="#fffac8">{dots.map(i=><rect key={i} style={{animationDelay:`-${i%17*.23}s`}} x={i*137%480} y={i*i*13%83} width={i%3?1:2} height="1"/>)}</g>
<path className="meteor" stroke="#fff4c4" d="M160 0l-16 8h3"/><path className="meteor second" stroke="#fff" d="M435 8l-12 6h2"/>
{dots.slice(0,weather==='clear'?4:11).map(i=><g key={i} className="cloud" style={{animationDelay:`-${i*4}s`,animationDuration:`${19+i*3}s`}}><path transform={`translate(${(i*119)%510-22} ${10+i*23%45})`} fill="var(--cloud)" d="M0 17h8v-5h11V5h8V1h15v5h7v6h12v4h9v5H0zM-9 24h41v2H-9z"/></g>)}
{[0,1,2].map(j=><path key={j} fill={`var(--hill${j})`} d={'M0 126'+dots.map(i=>`H${i*5}V${72+16*j+Math.round(12*Math.sin(i*.23+j)+6*Math.cos(i*.44+j))}`).join('')+'H480V126Z'}/>)}
{dots.map(i=><path key={i} fill={i%2?'var(--hill2)':'var(--hill1)'} transform={`translate(${i*6} ${97+i*13%23})`} d="M0 30V8h3V4h2V0h3v5h3v4h3v21z"/>)}</svg>
 <svg className="castle-layer" viewBox="-2 -12 40 59" shapeRendering="crispEdges">{[0,12,24].map((x,i)=><g key={x} transform={`translate(${x} ${i===1?-11:0})`}><path fill="#554164" d="M0 9h12v38H0z"/><path fill="#d88979" d="M1 10h7v36H1z"/><path fill="#a33e51" d="M-2 10V7h3V4h3V1h4v3h3v3h3v3z"/><path fill="#ffe487" d="M4 14h3v6H4zm0 10h3v6H4z"/></g>)}</svg>
 {weather==='storm'&&<svg className="bolt" viewBox="0 0 24 48"><path fill="#fff9c8" d="M14 0h9L11 19h10L0 48l9-23H1z"/></svg>}
 {(wet||snowy)&&dots.slice(0,snowy?44:75).map(i=><i key={i} className={snowy?'snow-flake':'rain-drop'} style={{
  left:(i*37%101)+'%',top:(i*53%101)+'%',animationDelay:-(i*0.37)+'s',animationDuration:(snowy?5+i%5:.7+i%5*.1)+'s'
 }}/>)}</div>
}
export function Cover({id}:{id:BlogPost['cover']}){
 if(isCustomCover(id))return <img className="cover pixel-cover" src={id} alt="" loading="lazy" decoding="async"/>
 return <svg className="cover" viewBox="0 0 160 60" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true">
<rect width="160" height="60" fill={{cave:'#22204e',sakura:'#ffced0',starry:'#252957',desk:'#674365',sunset:'#f18883',forest:'#629e94',city:'#271f54',castle:'#75bffd'}[id]}/>
{dots.map(i=><rect key={i} x={i*47%160} y={i*i*7%60} width="1" height="1" fill="#ffefb8"/>)}
{id==='sunset'&&<>
 <path fill="#ffb374" d="M0 22h160v38H0z"/><circle cx="69" cy="31" r="16" fill="#fff3a2"/>
 <path fill="#81558b" d="M0 35h160v25H0z"/>
 {dots.slice(0,38).map(i=><rect key={i} x={i*43%160} y={36+i*7%24} width={6+i%11} height="1" fill="#de88a0"/>)}
 {dots.slice(0,7).map(i=><rect key={i} x={52+i*2} y={36+i*3} width={34-i*4} height="2" fill="#ffd384"/>)}
 <path fill="#372d55" d="M97 60v-6h8v-5h9v-4h46v15zM114 22h14v3h-14zM115 17l6-6 6 6z"/>
 <path fill="#fff0cc" d="M117 25h8l3 21h-14zM117 18h8v4h-8z"/><path fill="#dc5051" d="M116 30h10v5h-10z"/>
 <path stroke="#452c55" fill="none" d="M21 16l4 2 4-2m5-5 3 2 3-2"/></>}
{id==='forest'&&<>
 {[0,1].map(layer=><g key={layer} fill={layer?'#174944':'#337062'}>{dots.slice(0,19).map(i=><path key={i} transform={'translate('+i*9+' '+(3+layer*12+i*7%11)+')'} d="M0 0l-7 15h4l-8 13h6l-9 14h28L5 28h6L3 15h4z"/>)}</g>)}
 <path fill="#163737" d="M0 48h160v12H0z"/><path fill="#b76945" d="M64 33h32v19H64z"/><path fill="#482e39" d="M58 35l21-18 23 18zM76 39h8v13h-8z"/>
 <path fill="#ffdb70" d="M67 39h6v7h-6zm20 0h6v7h-6zM76 52h8l9 8H66z"/>
 {dots.slice(0,19).map(i=><rect key={i} x={i*29%160} y={29+i*11%30} width="2" height="1" fill="#eeff85"/>)}</>}
{id==='city'&&<>
 {dots.slice(0,15).map(i=><g key={i} transform={'translate('+i*11+' '+(6+i*17%25)+')'}><rect width="10" height="54" fill={i%2?'#443481':'#151b44'}/><path stroke={i%2?'#ffbe65':'#64e6ed'} strokeDasharray="2 3" d="M3 3v30M7 6v24"/></g>)}
 <path fill="#111632" d="M0 39h160v21H0z"/>
 {[5,39,73,107,141].map(x=><g key={x} transform={'translate('+x+' 35)'}><path fill="#fa5088" d="M0 0h27l4 7H-4z"/><path fill="#ffb966" d="M2 9h23v7H2z"/><path stroke="#572554" d="M8 9v7m10-7v7"/><path stroke="#be387c" d="M3 20h21M9 23h9"/></g>)}</>}
{id==='castle'&&<>
 <path fill="#fffcdf" d="M0 22h9v-5h9v-6h13v6h8v5h10v5H0zM108 36h12v-7h11v-5h14v7h15v9h-52z"/>
 <path fill="#715175" d="M43 42h75v6h-12v5H90v5H69v-5H54v-5H43z"/><path fill="#8ed657" d="M40 39h80v5H40z"/>
 <path fill="#fff1c5" d="M57 25h46v14H57zM73 16h14v16H73z"/>
 {[58,74,90].map((x,i)=><g key={x} transform={'translate('+x+' '+(i===1?8:17)+')'}><path fill="#d94c64" d="M-2 9l8-9 8 9zM6 0v-7l8 3-8 2z"/><path fill="#685680" d="M4 11h4v6H4z"/></g>)}<path fill="#704363" d="M76 39v-7h8v7z"/></>}
{id==='cave'&&<>{dots.slice(0,32).map(i=><g key={i} transform={`translate(${i*5} 0)`}><path fill="#110f34" d={`M0 0h6v${5+i*17%19}H0z`}/><path fill={['#42eadc','#7150ee','#37a6fc'][i%3]} d={`M0 60v-${8+i*13%26}l4 -6 4 6V60z`}/><path stroke="#b5fff7" d={`M1 57v-${6+i*13%26}`}/></g>)}<path fill="#163157" d="M0 55h160v5H0z"/></>}
{id==='sakura'&&<><path fill="#fff9b8" d="M76 28h9l34 32H40z"/>{dots.slice(0,44).map(i=><g key={i} transform={`translate(${i%2?160-i*1.63:i*1.63} ${i*7%20})`}><rect width="3" height={42-i*.6} fill="#743d60"/><path fill={['#ff9cae','#ed668f','#faacc7'][i%3]} d="M-13 0h23v5h5v9H7v4h-18v-4h-6V6h4z"/></g>)}</>}
{id==='starry'&&<><circle cx="115" cy="16" r="9" fill="#fff3c1"/>{[0,32,68,104].map((x,i)=><g key={x} transform={`translate(${x-15} ${i%2?2:12})`}><path fill="#57549a" d="M0 60L40 10l46 50z"/><path fill="#c5e6ff" d="M24 30l16-20 19 21-15-7-3 6-7-6z"/><path fill="#34345e" d="M40 10l46 50H62z"/></g>)}</>}
{id==='desk'&&<><path fill="#d18062" d="M0 45h160v15H0zM5 9h41v3H5z"/><path fill="#ffc384" d="M13 0h5v9h-5zm8 3h6v6h-6zm87 32h11v10h-11zM51 5h50v35H51zM71 40h10v5H71zM52 49h50v4H52z"/><path fill="#19394c" d="M55 8h42v27H55z"/><path stroke="#51e1c8" d="M60 14h18m-14 4h26m-26 4h16m-20 4h11"/><path fill="#71ac89" d="M130 39V24h5v7h4V18h6v21z"/><path fill="#fa9b77" d="M129 37h18v9h-18z"/></>}
</svg>}

const platforms=[['brick'],['qblock'],['brick','qblock'],['brick','qblock','brick'],['qblock','brick'],['brick','brick','qblock']] as const
const bonuses=['coin','cap',null] as const
export function FloatingBricks({full=false}:{full?:boolean}){

 function buildClusters(full:boolean){
  return Array.from({length:full?14:6},(_,i)=>{
   const row=platforms[Math.floor(Math.random()*platforms.length)]
   const bonus=bonuses[Math.floor(Math.random()*bonuses.length)]
   const offset=1+Math.random()*5.5
   const style={
    top:(full?6+Math.floor(i/4)*27:12+Math.floor(i/2)*28)+Math.random()*(full?15:16)+'%',
    animationDelay:-Math.random()*4+'s',
    ...(full?{left:(4+(i%4)*26+Math.random()*10)+'%'}:{[i%2?'right':'left']:'min('+offset+'%,calc(50% - 582px - '+row.length+' * var(--brick-size)))'})
   }
   return {row,bonus,style}
  })
 }
 // 首页和内页各缓存一套，切换标签时不重新随机。
 const [all]=useState(()=>({side:buildClusters(false),full:buildClusters(true)}))
 const clusters=full?all.full:all.side
 return <div className={"bg-bricks"+(full?" full":"")} aria-hidden="true">
  {clusters.map(({row,bonus,style},i)=><div className="brick-cluster" key={i} style={style}>
   {row.map((name,j)=><Icon key={j} name={name}/>)}
   {bonus&&<span><Icon name={bonus} size={22}/></span>}
  </div>)}
 </div>
}
