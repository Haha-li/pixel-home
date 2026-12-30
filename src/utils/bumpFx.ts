export function heroCursorUri(jumping:boolean):string{
 const arms=jumping?'M0 2h3v8H0zm13 0h3v8h-3z':'M0 10h3v3H0zm13 0h3v3h-3z'
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 16 16" shape-rendering="crispEdges">
 <path fill="#272338" d="M4 0h8v2h2v9h-2v5H9v-3H7v3H3v-5H1V5h2V2h1z"/>
 <path fill="#fc924c" d="M4 2h8v2h2v2H2V4h2z"/><path fill="#ffd69a" d="M5 6h8v4H5z"/>
 <path d="M7 6h1v2H7zm4 0h1v2h-1z"/><path fill="#33cfc4" d="M3 10h9v2H3z"/>
 <path fill="#ffe674" d="M7 2h3v2H7z"/><path fill="#ffd69a" stroke="#272338" d="${arms}"/></svg>`
 return 'data:image/svg+xml,'+encodeURIComponent(svg)
}

const impact=102
const navSelectors='header nav button, header .brand, .post, .more-posts, .post-pager button, .readerbar button, .links a, a[href="/admin"]'
export function isNavTrigger(el:Pick<Element,'matches'>){return el.matches(navSelectors)}
function plainClick(e:MouseEvent){return e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey}
function burst(fx:HTMLElement){
 for(const [x,y] of [[-30,-18],[30,-18],[-25,15],[25,15]]){
  const spark=document.createElement('i')
  fx.append(spark)
  spark.animate([{opacity:1,transform:'translate(0,0)'},{opacity:0,transform:`translate(${x}px,${y}px)`}],{delay:impact,duration:200})
 }
}

// 每次点击独立创建和回收精灵；捕获阶段先取坐标，避免切页卸载目标。
export function initBumpFx(){
 const style=document.documentElement.style
 const jump=heroCursorUri(true)
 style.setProperty('--cursor-hero',`url("${heroCursorUri(false)}") 16 1`)
 style.setProperty('--cursor-jump',`url("${jump}") 16 1`)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const pending=new WeakSet<HTMLElement>(),replaying=new WeakSet<HTMLElement>()
 let disposed=false
 function click(event:MouseEvent){
  if(reduced.matches||!(event.target instanceof Element))return
  const button=event.target.closest<HTMLElement>('.world button:enabled,.world .links a,.world a[href="/admin"]')
  if(!button?.animate||replaying.delete(button))return
  if(button.matches('.hero-idle')||button.closest('.game-backdrop,.pixel-confirm,.pixel-lightbox,.zoom-image,.intro-splash')||button.matches('.readerbar button[aria-live]')||button.closest('.world')?.querySelector('.admin'))return
  if(!plainClick(event))return
  const navigate=isNavTrigger(button)&&!/^mailto:/i.test(button.getAttribute('href')||'')
  if(navigate){
   event.preventDefault()
   event.stopImmediatePropagation()
   if(pending.has(button))return
   pending.add(button)
  }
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
   {transform:'translateY(0)',opacity:1,offset:.32},
   {transform:'translateY(-7px)',opacity:1,offset:.48},
   {transform:'translateY(10px)',opacity:1,offset:.73},
   {transform:'translateY(44px)',opacity:0}
  ],320)
  const cleanup=()=>{fx.remove();pending.delete(button)}
  motion.oncancel=cleanup
  motion.onfinish=()=>{
   cleanup()
   if(!navigate||disposed||!button.isConnected)return
   replaying.add(button)
   try{button.click()}finally{replaying.delete(button)}
  }
  button.animate([{transform:'translateY(0)'},{transform:'translateY(-7px)',offset:.32},{transform:'translateY(0)'}],{duration:160,delay:impact})
  burst(fx)
 }
 document.addEventListener('click',click,true)
 return ()=>{
  disposed=true
  document.removeEventListener('click',click,true)
  style.removeProperty('--cursor-hero')
  style.removeProperty('--cursor-jump')
  document.querySelectorAll('.bump-fx').forEach(el=>el.remove())
 }
}
