import type {BlogPost} from '../types'
const icons={
 coin:<><path fill="#ec8728" d="M4 1h8v2h2v10h-2v2H4v-2H2V3h2z"/><path fill="#ffda38" d="M5 2h6v2h1v8h-2v2H5v-2H4V4h1z"/><path fill="#fff9a4" d="M6 4h2v7H6z"/></>,
 star:<path fill="#ffd63e" stroke="#9d502d" d="M8 0l2 5 6 1-4 4 1 5-5-3-5 3 1-5-4-4 6-1z"/>,
 cap:<><path fill="#ffe1aa" d="M6 8h4v7H6z"/><path fill="#f34c45" d="M1 11V7h2V4h3V2h5v2h2v3h2v4z"/><path fill="#fff5cc" d="M5 5h3v2H5zm5 3h2v2h-2z"/></>,
 pipe:<><path fill="#164039" d="M0 1h16v6h-1v9H1V7H0z"/><path fill="#27b957" d="M1 2h14v4H1zm1 5h12v9H2z"/><path fill="#b6f861" d="M2 2h3v4H2zm1 5h3v9H3z"/><path fill="#08734b" d="M12 2h2v4h-2zm-1 5h2v9h-2z"/></>,
 hero:<><path fill="#272338" d="M4 0h8v2h2v9h-2v5H9v-3H7v3H3v-5H1V5h2V2h1z"/><path fill="#fc924c" d="M4 2h8v2h2v2H2V4h2z"/><path fill="#ffd69a" d="M5 6h8v4H5z"/><path d="M7 6h1v2H7zm4 0h1v2h-1z"/><path fill="#33cfc4" d="M3 10h9v2H3z"/><path fill="#ffe674" d="M7 2h3v2H7z"/></>,
 tape:<><path fill="#322c45" d="M0 2h16v12H0z"/><path fill="#ed8055" d="M1 3h14v8H1z"/><path fill="#fff1bb" d="M2 4h12v2H2zm1 4h10v2H3z"/><path d="M4 8h2v2H4zm6 0h2v2h-2z"/></>,
 lamp:<><path fill="#33253e" d="M7 1h2v2h3v7H9v6H7v-6H4V3h3z"/><path fill="#ffe28b" d="M5 4h6v5H5z"/></>}
export function Icon({name,size=32}:{name:keyof typeof icons,size?:number}){return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges">{icons[name]}</svg>}
const dots=Array.from({length:95},(_,i)=>i)
export function Landscape(){return <svg className="land" viewBox="0 0 480 126" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true">
<g className="stars" fill="#fffac8">{dots.map(i=><rect key={i} x={i*137%480} y={i*i*13%83} width={i%3?1:2} height="1"/>)}</g>
<circle cx="395" cy="38" r="18" fill="#fff3af"/><circle className="moon" cx="402" cy="32" r="16" fill="#242857"/>
{[0,1,2,3,4].map(i=><g key={i} className="cloud" style={{animationDelay:`-${i*4}s`}}><path transform={`translate(${i*111-22} ${10+i*23%45})`} fill="var(--cloud)" d="M0 17h8v-5h11V5h8V1h15v5h7v6h12v4h9v5H0zM-9 24h41v2H-9z"/></g>)}
{[0,1,2].map(j=><path key={j} fill={`var(--hill${j})`} d={'M0 126'+dots.map(i=>`H${i*5}V${72+16*j+Math.round(12*Math.sin(i*.23+j)+6*Math.cos(i*.44+j))}`).join('')+'H480V126Z'}/>)}
<g transform="translate(402 54)">{[0,12,24].map((x,i)=><g key={x} transform={`translate(${x} ${i===1?-11:0})`}><path fill="#554164" d="M0 9h12v38H0z"/><path fill="#d88979" d="M1 10h7v36H1z"/><path fill="#a33e51" d="M-2 10V7h3V4h3V1h4v3h3v3h3v3z"/><path fill="#ffe487" d="M4 14h3v6H4zm0 10h3v6H4z"/></g>)}</g>
{dots.map(i=><path key={i} fill={i%2?'var(--hill2)':'var(--hill1)'} transform={`translate(${i*6} ${97+i*13%23})`} d="M0 30V8h3V4h2V0h3v5h3v4h3v21z"/>)}</svg>}
export function Cover({id}:{id:BlogPost['cover']}){return <svg className="cover" viewBox="0 0 160 60" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true">
<rect width="160" height="60" fill={{cave:'#22204e',sakura:'#ffced0',starry:'#252957',desk:'#674365'}[id]}/>
{dots.map(i=><rect key={i} x={i*47%160} y={i*i*7%60} width="1" height="1" fill="#ffefb8"/>)}
{id==='cave'&&<>{dots.slice(0,32).map(i=><g key={i} transform={`translate(${i*5} 0)`}><path fill="#110f34" d={`M0 0h6v${5+i*17%19}H0z`}/><path fill={['#42eadc','#7150ee','#37a6fc'][i%3]} d={`M0 60v-${8+i*13%26}l4 -6 4 6V60z`}/><path stroke="#b5fff7" d={`M1 57v-${6+i*13%26}`}/></g>)}<path fill="#163157" d="M0 55h160v5H0z"/></>}
{id==='sakura'&&<><path fill="#fff9b8" d="M76 28h9l34 32H40z"/>{dots.slice(0,44).map(i=><g key={i} transform={`translate(${i%2?160-i*1.63:i*1.63} ${i*7%20})`}><rect width="3" height={42-i*.6} fill="#743d60"/><path fill={['#ff9cae','#ed668f','#faacc7'][i%3]} d="M-13 0h23v5h5v9H7v4h-18v-4h-6V6h4z"/></g>)}</>}
{id==='starry'&&<><circle cx="115" cy="16" r="9" fill="#fff3c1"/>{[0,32,68,104].map((x,i)=><g key={x} transform={`translate(${x-15} ${i%2?2:12})`}><path fill="#57549a" d="M0 60L40 10l46 50z"/><path fill="#c5e6ff" d="M24 30l16-20 19 21-15-7-3 6-7-6z"/><path fill="#34345e" d="M40 10l46 50H62z"/></g>)}</>}
{id==='desk'&&<><path fill="#d18062" d="M0 45h160v15H0zM5 9h41v3H5z"/><path fill="#ffc384" d="M13 0h5v9h-5zm8 3h6v6h-6zm87 32h11v10h-11zM51 5h50v35H51zM71 40h10v5H71zM52 49h50v4H52z"/><path fill="#19394c" d="M55 8h42v27H55z"/><path stroke="#51e1c8" d="M60 14h18m-14 4h26m-26 4h16m-20 4h11"/><path fill="#71ac89" d="M130 39V24h5v7h4V18h6v21z"/><path fill="#fa9b77" d="M129 37h18v9h-18z"/></>}
</svg>}
