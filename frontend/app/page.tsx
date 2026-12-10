'use client'
import { useState } from 'react'
import { CheckCircle, HelpCircle, XCircle, ShieldCheck } from 'lucide-react'

const iconFor = (s:string) => s==='Confirmed'?CheckCircle:s==='Unclear'?HelpCircle:XCircle

export default function Page(){
  const [text,setText]=useState('')
  const [res,setRes]=useState<any>(null)
  const [err,setErr]=useState('')
  const [loading,setLoading]=useState(false)
  async function analyze(){
    setErr(''); setLoading(true)
    try {
      const r = await fetch('https://briefready-api.embarko.app/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text})})
      if(!r.ok) throw new Error(await r.text())
      setRes(await r.json())
    } catch(e:any){ setErr(e.message) }
    finally { setLoading(false) }
  }
  const counts = res ? {c:res.items.filter((i:any)=>i.status==='Confirmed').length,u:res.items.filter((i:any)=>i.status==='Unclear').length,m:res.items.filter((i:any)=>i.status==='Missing').length} : null
  const bandHeadline = res ? (res.risk.band==='Low'?'Safe to start, with a few small questions.':res.risk.band==='Medium'?'Not yet safe to start. Ask the questions first.':'Do not start yet. Key decisions are missing.') : ''
  return (
    <main className="min-h-screen bg-[#F4F8F8] text-[#0B2B2A]">
      <header className="sticky top-0 z-20 bg-white border-b border-[#D5E3E3]">
        <div className="max-w-[1200px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#0F766E] flex items-center justify-center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M5 12l4 4 10-10"/></svg></div>
            <span className="font-bold text-lg">BriefReady</span>
          </div>
          <span className="hidden md:block text-sm text-[#4B6564]">Vague request in. Verified brief out.</span>
        </div>
      </header>

      {!res && (
        <section className="max-w-[1200px] mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#CCEFEA] text-[#0B5B54] text-sm mb-4"><ShieldCheck size={16}/>Verified by code</span>
            <h1 className="text-4xl md:text-5xl font-bold mb-3" style={{lineHeight:1.15}}>Turn a vague request into a verified brief</h1>
            <p className="text-[#4B6564] mb-6">Paste one client request. We extract, verify evidence, and flag what's missing.</p>
            <svg aria-hidden="true" width="120" height="80" viewBox="0 0 120 80" className="mx-auto mb-6"><rect x="10" y="10" width="100" height="60" rx="8" fill="#fff" stroke="#D5E3E3"/><path d="M30 30h60M30 45h40" stroke="#D5E3E3" strokeWidth="2"/><circle cx="95" cy="55" r="12" fill="#0F766E"/><path d="M89 55l4 4 8-8" stroke="white" strokeWidth="2" fill="none"/></svg>
          </div>
          <div className="bg-white rounded-2xl border border-[#D5E3E3] shadow-sm p-6 max-w-2xl mx-auto">
            <textarea className="w-full border border-[#D5E3E3] rounded-xl p-3 min-h-[240px] focus:ring-2 focus:ring-[#0F766E]" value={text} onChange={e=>setText(e.target.value)} maxLength={8000} placeholder="Paste client request..." />
            <div className="text-right text-sm mt-1" style={{color:text.length>7200?'#7A5200':'#4B6564'}}>{text.length}/8000</div>
            <div className="text-xs text-[#4B6564] mt-2 space-y-1">
              <div>⚠ Do not paste passwords or confidential data.</div>
              <div>AI suggestions need human review.</div>
            </div>
            <div className="flex gap-2 mt-4 flex-col sm:flex-row">
              <button onClick={analyze} disabled={loading||!text} className="flex-1 bg-[#0F766E] text-white rounded-full px-4 py-3 hover:bg-[#0B5B54] disabled:opacity-50 transition-all duration-200 min-h-[44px]">
                {loading?'Analyzing…':'Analyze request'}
              </button>
              <button onClick={()=>setText('Build a modern website quickly with a payment system and admin dashboard.')} className="px-4 py-3 border border-[#0F766E] text-[#0F766E] rounded-full hover:bg-[#CCEFEA] min-h-[44px]">See an example</button>
            </div>
          </div>
          <div className="max-w-3xl mx-auto mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            {['Paste','Verify evidence','Send questions'].map((s,i)=>(
              <div key={s} className="bg-white border border-[#D5E3E3] rounded-2xl p-4 text-center">
                <div className="w-8 h-8 mx-auto mb-2 rounded-full bg-[#CCEFEA] text-[#0F766E] flex items-center justify-center font-bold">{i+1}</div>
                <div className="text-sm">{s}</div>
              </div>
            ))}
          </div>
          <div className="max-w-3xl mx-auto mt-6 text-sm text-[#4B6564]">
            <p className="mb-2">What you'll get:</p>
            <ul className="list-disc ml-5 space-y-1">
              <li>verified quotes</li><li>ordered questions</li><li>scope-safe brief</li><li>risk score</li>
            </ul>
          </div>
          <div className="max-w-3xl mx-auto mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {['Every Confirmed point has a verified quote','Questions ordered by what they unblock','Brief built only from confirmed facts'].map(t=>(
              <div key={t} className="bg-white border border-[#D5E3E3] rounded-2xl p-4 text-sm">{t}</div>
            ))}
          </div>
        </section>
      )}

      {loading && (
        <div className="max-w-[1200px] mx-auto px-4 py-8 text-center text-[#4B6564]">Analyzing your request…</div>
      )}

      {res && (
        <section className="max-w-[1200px] mx-auto px-4 py-6">
          <div className="bg-white border border-[#D5E3E3] rounded-2xl p-4 mb-4">
            <div className="font-semibold mb-1">{bandHeadline}</div>
            <div className="text-sm text-[#4B6564]">{counts?.c} things confirmed, {counts?.u} vague, {counts?.m} missing</div>
            <button onClick={()=>document.getElementById("questions")?.scrollIntoView({behavior:"smooth"})} className="mt-2 px-4 py-2 bg-[#0F766E] text-white rounded-full min-h-[44px]">Go to questions</button>
          </div>
          <div className="sticky top-14 z-10 bg-white border border-[#D5E3E3] rounded-2xl p-3 mb-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-sm"><ShieldCheck size={16} className="text-[#0F766E]"/>{res.verification}</div>
            <div className="h-2 flex-1 min-w-[100px] bg-[#E9F1F1] rounded-full overflow-hidden"><div className="h-full bg-[#0F766E] transition-all duration-300" style={{width: res.risk.percent+'%'}}/></div>
            <span className={`px-2 py-1 rounded-full text-xs ${res.risk.band==='Low'?'text-[#14633A] bg-[#D9F5E4]':res.risk.band==='Medium'?'text-[#7A5200] bg-[#FDF0CC]':'text-[#9B2335] bg-[#FDE2E4]'}`}>{res.risk.percent}% {res.risk.band}</span>
            {counts && <div className="flex gap-2 text-xs">
              <span className="text-[#14633A] bg-[#D9F5E4] px-2 py-1 rounded-full">{counts.c} Confirmed</span>
              <span className="text-[#7A5200] bg-[#FDF0CC] px-2 py-1 rounded-full">{counts.u} Unclear</span>
              <span className="text-[#9B2335] bg-[#FDE2E4] px-2 py-1 rounded-full">{counts.m} Missing</span>
            </div>}
            <button onClick={()=>setRes(null)} className="ml-auto px-3 py-1 border border-[#D5E3E3] rounded-full text-sm min-h-[44px]">New request</button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <aside className="lg:col-span-5 bg-white border border-[#D5E3E3] rounded-2xl p-5 shadow-sm lg:sticky lg:top-28 self-start max-h-[80vh] overflow-auto">
              <h2 className="font-bold text-lg mb-3">Original request</h2>
              <p className="whitespace-pre-wrap text-base leading-relaxed">
                {text.split(/(\s+)/).map((w,i)=> {
                  const low=w.toLowerCase().replace(/[^a-z]/g,'')
                  const vague=['modern','simple','user-friendly','quickly','asap','soon','clean','nice','fast','professional','easy','intuitive','beautiful','flexible','robust','scalable','minimal','seamless']
                  if(vague.includes(low)) return <span key={i} className="bg-[#FDF0CC] underline decoration-dotted">{w}</span>
                  return <span key={i}>{w}</span>
                })}
              </p>
            </aside>
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white border border-[#D5E3E3] rounded-2xl p-5 shadow-sm">
                <h2 className="font-bold text-lg mb-3">Analysis</h2>
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-[#4B6564]"><th>Status</th><th>Point</th><th>Client's words</th><th>Weight</th></tr></thead>
                  <tbody>
                    {res.items.map((it:any,i:number)=>{
                      const Icon=iconFor(it.status)
                      return (
                        <tr key={i} className="border-t border-[#D5E3E3]">
                          <td className="py-2"><span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${it.status==='Confirmed'?'text-[#14633A] bg-[#D9F5E4]':it.status==='Unclear'?'text-[#7A5200] bg-[#FDF0CC]':'text-[#9B2335] bg-[#FDE2E4]'}`}><Icon size={14}/>{it.status}</span></td>
                          <td className="py-2 font-medium">{it.point}</td>
                          <td className="py-2 font-mono text-xs">{it.quote||'—'}</td>
                          <td className="py-2 text-right">{/*weight*/}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <div id="questions" className="bg-white border border-[#D5E3E3] rounded-2xl p-5 shadow-sm">
                <h2 className="font-bold text-lg mb-3">Questions</h2>
                <ol className="list-decimal ml-5 space-y-2 text-sm">
                  {res.questions.map((q:string,i:number)=>(<li key={i}>{q}</li>))}
                </ol>
                <div className="mt-3 text-xs text-[#4B6564]">Copy these questions, send them to your client, then update the labels you now know.</div>
              </div>

              <div className="bg-white border border-[#D5E3E3] rounded-2xl p-5 shadow-sm">
                <h2 className="font-bold text-lg mb-3">Brief & Checklist</h2>
                <ul className="space-y-1 text-sm">
                  {res.items.filter((i:any)=>i.status==='Confirmed').map((i:any,idx:number)=>(<li key={idx}><input type="checkbox" className="mr-2"/> {i.point}: Confirmed</li>))}
                  {res.items.filter((i:any)=>i.status!=='Confirmed').map((i:any,idx:number)=>(<li key={'m'+idx}><input type="checkbox" className="mr-2"/> {i.point}: To be confirmed</li>))}
                </ul>
                <p className="text-xs text-[#4B6564] mt-3">Verify the brief with your client before work begins.</p>
              </div>

              <div className="bg-white border border-[#D5E3E3] rounded-2xl p-5 shadow-sm">
                <h2 className="font-bold text-lg mb-3">Scope Risk</h2>
                <div className="text-3xl font-bold mb-2">{res.risk.percent}% <span className="text-base text-[#4B6564]">{res.risk.band}</span></div>
                <pre className="text-xs bg-[#E9F1F1] p-2 rounded overflow-x-auto">{res.risk.formula}</pre>
                <div className="mt-3 text-sm font-medium">Is it safe to start work yet?</div>
              </div>

              {res.contradictions?.length>0 && (
                <div className="bg-white border border-[#D5E3E3] rounded-2xl p-5 shadow-sm">
                  <h2 className="font-bold text-lg mb-3">Contradictions</h2>
                  {res.contradictions.map((c:any,i:number)=>(
                    <div key={i} className="border border-[#D5E3E3] rounded-xl p-3 mb-2">
                      <div className="text-sm">{c.reason}</div>
                      <div className="font-mono text-xs mt-1">"{c.quote_a}" conflicts with "{c.quote_b}"</div>
                    </div>
                  ))}
                </div>
              )}
              {res.contradictions?.length===0 && (
                <div className="bg-white border border-[#D5E3E3] rounded-2xl p-5 shadow-sm text-sm text-[#4B6564]">No conflicts found by our rules.</div>
              )}
            </div>
          </div>
        </section>
      )}

      {err && <div className="text-[#9B2335] mt-4 max-w-[1200px] mx-auto px-4">{err}</div>}

      <footer className="mt-12 bg-[#0B2B2A] text-white text-center text-sm py-6 px-4">
        VisionStack: turning ideas into intelligent solutions.<br/>
        Pradnya Jain, Disha Solanki, Tanushree Vanmali.
      </footer>
    </main>
  )
}
