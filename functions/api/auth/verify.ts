import {admin,json,type PagesContext} from '../_shared'
export function onRequestPost(c:PagesContext){return admin(c,async()=>json({ok:true}))}
