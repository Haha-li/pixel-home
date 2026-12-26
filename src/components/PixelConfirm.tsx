import {useLayoutEffect,useRef,useState} from 'react'
import {Icon} from './PixelArt'

export type ConfirmOptions={title?:string,message:string,confirmText?:string,cancelText?:string,danger?:boolean}
type Prompt=ConfirmOptions & {answer:(ok:boolean)=>void}
type Host=(prompt?:Prompt)=>void
// 浏览器主线程独占；新请求取消旧请求，过期按钮不能回答新弹窗。
let host:Host|undefined,pending:Prompt|undefined
export function connectConfirm(render:Host){
 pending?.answer(false)
 host=render
 return ()=>{
  if(host!==render)return
  host=undefined
  pending?.answer(false)
 }
}
export function askConfirm(input:string|ConfirmOptions):Promise<boolean>{
 if(!host)return Promise.resolve(false)
 pending?.answer(false)
 const options=typeof input==='string'?{message:input}:input
 return new Promise(resolve=>{
  function answer(ok:boolean){
   if(pending?.answer!==answer)return
   pending=undefined;host?.();resolve(ok)
  }
  pending={title:'确认操作',confirmText:'确认',cancelText:'取消',...options,answer}
  host?.(pending)
 })
}
export function ConfirmHost(){
 const [prompt,show]=useState<Prompt>()
 const dialog=useRef<HTMLDialogElement>(null),cancel=useRef<HTMLButtonElement>(null)
 useLayoutEffect(()=>connectConfirm(show),[])
 useLayoutEffect(()=>{
  const el=dialog.current
  if(!el||!prompt)return
  el.showModal();cancel.current?.focus({preventScroll:true})
  return ()=>el.close()
 },[prompt])
 if(!prompt)return null
 const {title,message,confirmText,cancelText,danger,answer}=prompt
 return <dialog className="pixel-confirm" ref={dialog} aria-labelledby="confirm-title" aria-describedby="confirm-message"
  onCancel={e=>{e.preventDefault();answer(false)}} onPointerDown={e=>{if(e.target===dialog.current)answer(false)}}>
  <div className={'pixel-confirm-box'+(danger?' is-danger':'')}>
   <div className="pixel-confirm-head"><h2 id="confirm-title">{title}</h2><Icon name="qblock" size={24}/></div>
   <p id="confirm-message" className="pixel-confirm-body">{message}</p>
   <div className="pixel-confirm-actions">
    <button ref={cancel} type="button" onClick={()=>answer(false)}>{cancelText}</button>
    <button type="button" className={danger?'danger':'gold'} onClick={()=>answer(true)}>{confirmText}</button>
   </div>
  </div>
 </dialog>
}
