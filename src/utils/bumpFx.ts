export function heroCursorUri(jumping:boolean):string{
 const arms=jumping?'M0 2h3v8H0zm13 0h3v8h-3z':'M0 10h3v3H0zm13 0h3v3h-3z'
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 16 16" shape-rendering="crispEdges">
 <path fill="#272338" d="M4 0h8v2h2v9h-2v5H9v-3H7v3H3v-5H1V5h2V2h1z"/>
 <path fill="#fc924c" d="M4 2h8v2h2v2H2V4h2z"/><path fill="#ffd69a" d="M5 6h8v4H5z"/>
 <path d="M7 6h1v2H7zm4 0h1v2h-1z"/><path fill="#33cfc4" d="M3 10h9v2H3z"/>
 <path fill="#ffe674" d="M7 2h3v2H7z"/><path fill="#ffd69a" stroke="#272338" d="${arms}"/></svg>`
 return 'data:image/svg+xml,'+encodeURIComponent(svg)
}

function burst(fx:HTMLElement){
 for(const [x,y] of [[-30,-18],[30,-18],[-25,15],[25,15]]){
  const spark=document.createElement('i')
  fx.append(spark)
  spark.animate([{opacity:1,transform:'translate(0,0)'},{opacity:0,transform:`translate(${x}px,${y}px)`}],{delay:140,duration:280})
 }
}

// 每次点击独立创建和回收精灵；捕获阶段先取坐标，避免切页卸载目标。
export function initBumpFx(){
 const style=document.documentElement.style
 const jump=heroCursorUri(true)
 style.setProperty('--cursor-hero',`url("${heroCursorUri(false)}") 16 1`)
 style.setProperty('--cursor-jump',`url("${jump}") 16 1`)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function click(event:MouseEvent){
  if(reduced.matches||!(event.target instanceof Element))return
  const button=event.target.closest<HTMLElement>('.world button:enabled,.world .links a')
  if(!button?.animate||button.closest('.world')?.querySelector('.admin'))return
  const rect=button.getBoundingClientRect()
  const fx=document.createElement('span')
  fx.className='bump-fx'
  fx.setAttribute('aria-hidden','true')
  fx.style.left=`${rect.left+rect.width/2}px`
  fx.style.top=`${rect.bottom}px`
  const hero=new Image(32,32)
  hero.src=jump
  fx.append(hero)
  document.body.append(fx)
  const motion=hero.animate([
   {transform:'translateY(42px)',opacity:0},
   {transform:'translateY(20px)',opacity:1,offset:.13},
   {transform:'translateY(0)',opacity:1,offset:.3},
   {transform:'translateY(-7px)',opacity:1,offset:.43},
   {transform:'translateY(10px)',opacity:1,offset:.73},
   {transform:'translateY(44px)',opacity:0}
  ],460)
  motion.onfinish=motion.oncancel=()=>fx.remove()
  button.animate([{transform:'translateY(0)'},{transform:'translateY(-7px)',offset:.32},{transform:'translateY(0)'}],{duration:190,delay:138})
  burst(fx)
 }
 document.addEventListener('click',click,true)
 return ()=>{
  document.removeEventListener('click',click,true)
  style.removeProperty('--cursor-hero')
  style.removeProperty('--cursor-jump')
  document.querySelectorAll('.bump-fx').forEach(el=>el.remove())
 }
}
