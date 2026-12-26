import {useEffect,useRef,useState} from 'react'

export function formatLocalDate(d:Date):string{
 return [d.getFullYear(),d.getMonth()+1,d.getDate()].map((n,i)=>String(n).padStart(i?2:4,'0')).join('-')
}
export function buildCalendarMonth(year:number,month:number){
 const day=new Date(0)
 day.setHours(12,0,0,0);day.setFullYear(year,month-1,1)
 const offset=(day.getDay()+6)%7
 return Array.from({length:42},(_,i)=>{
  day.setFullYear(year,month-1,i+1-offset)
  return {date:formatLocalDate(day),day:day.getDate(),outside:day.getMonth()!==month-1}
 })
}
type Props={value:string,onChange:(next:string)=>void,clearable?:boolean,placeholder?:string,displayDot?:boolean,disabled?:boolean}
export function PixelDatePicker({value,onChange,clearable,placeholder='选择日期',displayDot,disabled}:Props){
 const root=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null)
 const [cursor,setCursor]=useState<number>()
 const today=formatLocalDate(new Date())
 function close(){setCursor(undefined);trigger.current?.focus({preventScroll:true})}
 function select(date:string){if(date!==value)onChange(date);close()}
 function toggle(){
  if(cursor!==undefined)return close()
  const [year,month]=(value||today).split('-').map(Number)
  setCursor(year*12+month-1)
 }
 const open=cursor!==undefined&&!disabled
 useEffect(()=>{
  if(!open)return
  function outside(e:PointerEvent){if(e.target instanceof Node&&!root.current?.contains(e.target))setCursor(undefined)}
  function escape(e:KeyboardEvent){if(e.key==='Escape')close()}
  document.addEventListener('pointerdown',outside)
  document.addEventListener('keydown',escape)
  return ()=>{
   document.removeEventListener('pointerdown',outside)
   document.removeEventListener('keydown',escape)
  }
 },[open])
 function calendar(index:number){
  const year=Math.floor(index/12),month=index%12+1
  function nav(delta:number,label:string,icon:string){
   const next=index+delta
   return <button type="button" aria-label={label} disabled={next<12||next>=120000} onClick={()=>setCursor(next)}>{icon}</button>
  }
  return <div className="pixel-date-pop" role="dialog" aria-label="选择日期">
   <div className="pixel-date-head">{nav(-12,'上一年','«')}{nav(-1,'上一月','‹')}<strong aria-live="polite">{year}年 {month}月</strong>{nav(1,'下一月','›')}{nav(12,'下一年','»')}</div>
   <div className="pixel-date-week">{Array.from('一二三四五六日',d=><span key={d}>{d}</span>)}</div>
   <div className="pixel-date-grid">{buildCalendarMonth(year,month).map(cell=><button key={cell.date} type="button" aria-label={cell.date} aria-pressed={cell.date===value}
    disabled={cell.date.startsWith('0000')||cell.date.length!==10} className={(cell.outside?'is-out ':'')+(cell.date===today?'is-today':'')} onClick={()=>select(cell.date)}>{cell.day}</button>)}</div>
   <div className="pixel-date-foot">{clearable&&<button type="button" onClick={()=>select('')}>清除</button>}<button type="button" onClick={()=>select(today)}>今天</button></div>
  </div>
 }
 return <div className="pixel-date" ref={root} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setCursor(undefined)}}>
  <button ref={trigger} type="button" className="pixel-date-trigger" disabled={disabled} aria-haspopup="dialog" aria-expanded={open} onClick={toggle}>
   {value?(displayDot?value.replaceAll('-','.'):value):placeholder}
   <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true"><path fillRule="evenodd" d="M1 3h3V1h2v2h4V1h2v2h3v12H1zM3 7v6h10V7zM5 9h2v2H5zm4 0h2v2H9z"/></svg>
  </button>
  {open&&calendar(cursor)}
 </div>
}
