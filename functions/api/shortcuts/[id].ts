import {admin,remove,type PagesContext} from '../_shared'
export function onRequestDelete(c:PagesContext){return admin(c,()=>remove(c,'shortcuts'))}
