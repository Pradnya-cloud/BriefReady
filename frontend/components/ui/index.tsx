import { useState } from 'react'
export function Button({children,variant='primary',className='',...p}:{children:any,variant?:string,className?:string,[k:string]:any}){
  const base='inline-flex items-center justify-center min-h-[44px] px-4 rounded-full font-medium transition-colors duration-200'
  const v=variant==='primary'?'bg-[#0F766E] text-white hover:bg-[#0B5B54]':variant==='secondary'?'border border-[#0F766E] text-[#0F766E] hover:bg-[#CCEFEA]':'text-[#0F766E] hover:bg-[#CCEFEA]'
  return <button className={`${base} ${v} ${className}`} {...p}>{children}</button>
}
export function Card({children,className=''}:{children:any,className?:string}){return <div className={`bg-white rounded-2xl border border-[#D5E3E3] shadow-sm p-5 ${className}`}>{children}</div>}
export function Pill({children,className=''}:{children:any,className?:string}){return <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs ${className}`}>{children}</span>}
export function StatusPill({status}:{status:string}){
  const map:any={Confirmed:'text-[#14633A] bg-[#D9F5E4]',Unclear:'text-[#7A5200] bg-[#FDF0CC]',Missing:'text-[#9B2335] bg-[#FDE2E4]'}
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-sm ${map[status]||''}`} title={status}>{status}</span>
}
export function CopyButton({text}:{text:string}){
  const [copied,setCopied]=useState(false)
  return <button onClick={()=>{navigator.clipboard.writeText(text);setCopied(true);setTimeout(()=>setCopied(false),1500)}} className="text-sm text-[#0F766E]" aria-live="polite">{copied?'Copied': 'Copy'}</button>
}
