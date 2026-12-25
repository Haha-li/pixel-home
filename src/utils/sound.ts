// 浏览器主线程独占音频上下文；循环只在用户点击后启动。
let ctx:AudioContext|undefined, timer:number|undefined
export let enabled=false
function wake(){
 if(!ctx)ctx=new AudioContext()
 if(ctx.state==='suspended')void ctx.resume().catch(error=>{console.error(error);alert('无法启动音频')})
 return ctx
}
function tone(freq:number,length:number){
 const ac=wake(),osc=ac.createOscillator(),gain=ac.createGain()
 osc.type='triangle';osc.frequency.value=freq;gain.gain.value=.09
 gain.gain.exponentialRampToValueAtTime(.001,ac.currentTime+length)
 osc.connect(gain).connect(ac.destination);osc.start();osc.stop(ac.currentTime+length)
}
export function playCoin(){if(enabled)tone(1190,.18)}
export function playPowerUp(){if(enabled)tone(840,.28)}
export function playPipe(){if(enabled)tone(164,.22)}
export function playJump(){if(enabled)tone(467,.13)}
export function toggleSound(){enabled=!enabled;playCoin();return enabled}
export function toggleBgm(){
 if(timer!==undefined){clearInterval(timer);timer=undefined;return false}
 const notes=[294,440,554,330,494,370,0,247,330,554,659,494,370,440,277,0];let i=0
 function beat(){const f=notes[i++%notes.length];if(f)tone(f,.39)}
 beat();timer=window.setInterval(beat,285);return true
}
