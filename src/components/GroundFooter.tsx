import {Icon} from './PixelArt'
import {playJump} from '../utils/sound'
export function GroundFooter({brandName}:{brandName:string}){
 return <footer>
  <div className="wrap flex items-end gap-5">
   <span className="footer-pipe">
    <i className="piranha" aria-hidden="true"><Icon name="piranha" size={38}/></i>
    <Icon name="pipe" size={54}/>
   </span>
   <button className="hero-idle" aria-label="探险家跳跃" onClick={e=>{playJump();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)e.currentTarget.animate([{translate:'0 0'},{translate:'0 -44px'},{translate:'0 0'}],440)}}><Icon name="hero" size={42}/></button><div className="grow"/><span className="lamp-glow"><Icon name="lamp" size={58}/></span><b className="text-5xl flag-wave">⚑</b></div>
  <div className="ground-bar">
   <span>© {new Date().getFullYear()} {brandName} · <a href="/admin">管理</a></span>
  </div>
 </footer>
}

