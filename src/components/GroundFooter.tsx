import {Icon} from './PixelArt'
import {playJump} from '../utils/sound'
export function GroundFooter(){return <footer><div className="wrap flex items-end gap-5"><Icon name="pipe" size={54}/><button aria-label="探险家跳跃" onClick={e=>{playJump();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)e.currentTarget.animate([{translate:'0 0'},{translate:'0 -44px'},{translate:'0 0'}],440)}}><Icon name="hero" size={42}/></button><div className="grow"/><Icon name="lamp" size={58}/><b className="text-5xl">⚑</b><a className="text-sm underline" href="/admin">管理端</a></div></footer>}

