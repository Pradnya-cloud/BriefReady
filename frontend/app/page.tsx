'use client'
import { useState } from 'react'
import { CheckCircle, HelpCircle, XCircle } from 'lucide-react'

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
  return (
    <main className="max-w-content mx-auto px-4 py-8">
      <header className="sticky top-0 z-10 bg-bg/80 backdrop-blur border-b border-border mb-6">
        <div className="flex items-center justify-between py-3">
          <div className="flex items-center gap-2">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2F3E9E" strokeWidth="2"><path d="M4 4h16v16H4z"/><path d="M8 12l3 3 5-6"/></svg>
            <span className="font-heading text-xl font-semibold">BriefReady</span>
          </div>
          <span className="hidden md:block text-sm text-muted">Vague request in. Verified brief out.</span>
        </div>
      </header>

      {!res && (
        <section>
          <h1 className="font-heading text-4xl mb-2">Turn a vague request into a verified brief</h1>
          <p className="text-muted mb-6">Paste one client request. We extract, verify evidence, and flag what's missing.</p>
          <div className="bg-surface border border-border rounded-card shadow-soft p-6">
            <textarea className="w-full border border-border rounded-input p-3 focus:ring-2 focus:ring-primary" rows={8} value={text} onChange={e=>setText(e.target.value)} maxLength={8000} placeholder="Paste client request..." />
            <div className={`text-sm mt-1 ${text.length>7200?'text-unclear-fg':'text-muted'}`}>{text.length}/8000</div>
            <div className="text-xs text-muted mt-2 flex gap-2 items-center"><span>⚠ Do not paste passwords or confidential data.</span><span>AI provider may process text when LLM mode is on.</span><span>AI suggestions need human review.</span></div>
            <div className="flex gap-2 mt-4 flex-col sm:flex-row">
              <button onClick={analyze} disabled={loading||!text} className="flex-1 bg-primary text-white rounded-input px-4 py-2 hover:bg-primary-hover disabled:opacity-50 transition-colors duration-200">
                {loading?'Analyzing…':'Analyze'}
              </button>
              <button onClick={()=>setText('Build a modern website quickly with a payment system and admin dashboard.')} className="px-4 py-2 border border-border rounded-input hover:bg-subtle">Example</button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
            {['Paste','Verify evidence','Send questions'].map((s,i)=>(
              <div key={s} className="bg-surface border border-border rounded-card p-4 text-center">
                <div className="text-primary font-bold">{i+1}</div>
                <div className="text-sm">{s}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {res && (
        <section>
          <div className="sticky top-14 z-10 bg-surface border border-border rounded-card shadow-soft p-3 mb-4 flex flex-wrap items-center gap-3">
            <div className="text-sm">{res.verification}</div>
            <div className="h-2 flex-1 min-w-[100px] bg-subtle rounded-full overflow-hidden"><div className="h-full bg-primary" style={{width: res.risk.percent+'%'}}/></div>
            <span className={`px-2 py-1 rounded-pill text-xs status-${res.risk.band.toLowerCase()}`}>{res.risk.percent}% {res.risk.band}</span>
            {counts && <div className="flex gap-2 text-xs">
              <span className="status-confirmed px-2 py-1 rounded-pill">{counts.c} Confirmed</span>
              <span className="status-unclear px-2 py-1 rounded-pill">{counts.u} Unclear</span>
              <span className="status-missing px-2 py-1 rounded-pill">{counts.m} Missing</span>
            </div>}
            <button onClick={()=>setRes(null)} className="ml-auto px-3 py-1 border border-border rounded-input text-sm">New request</button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <aside className="lg:col-span-5 bg-surface border border-border rounded-card p-5 shadow-soft lg:sticky lg:top-28 self-start max-h-[80vh] overflow-auto">
              <h2 className="font-heading text-lg mb-3">Original request</h2>
              <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{text}</p>
              {res.vague_words?.length>0 && <div className="text-xs text-muted mt-3">Vague: {res.vague_words.join(', ')}</div>}
            </aside>
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-surface border border-border rounded-card p-5 shadow-soft">
                <h2 className="font-heading text-lg mb-3">Analysis</h2>
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-muted"><th>Status</th><th>Point</th><th>Client's words</th></tr></thead>
                  <tbody>
                    {res.items.map((it:any,i:number)=>{
                      const Icon=iconFor(it.status)
                      return (
                        <tr key={i} className="border-t border-border">
                          <td className="py-2"><span className={`inline-flex items-center gap-1 px-2 py-1 rounded-pill text-xs status-${it.status.toLowerCase()}`}><Icon size={14}/>{it.status}</span></td>
                          <td className="py-2 font-medium">{it.point}</td>
                          <td className="py-2 font-mono text-xs">{it.quote||'—'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {res.contradictions?.length>0 && (
                <div className="bg-surface border border-border rounded-card p-5 shadow-soft">
                  <h2 className="font-heading text-lg mb-3">Contradictions</h2>
                  {res.contradictions.map((c:any,i:number)=>(
                    <div key={i} className="border border-border rounded-input p-3 mb-2">
                      <div className="text-sm">{c.reason}</div>
                      <div className="font-mono text-xs mt-1">"{c.quote_a}" conflicts with "{c.quote_b}"</div>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-surface border border-border rounded-card p-5 shadow-soft">
                <h2 className="font-heading text-lg mb-3">Scope Risk</h2>
                <div className="text-3xl font-heading mb-2">{res.risk.percent}% <span className="text-base text-muted">{res.risk.band}</span></div>
                <pre className="text-xs bg-subtle p-2 rounded">{res.risk.formula}</pre>
                <table className="w-full text-sm mt-3">
                  <thead><tr className="text-left text-muted"><th>Item</th><th>Weight</th><th>Status</th><th>Score</th></tr></thead>
                  <tbody>
                    {res.risk.table.map((r:any,i:number)=>(
                      <tr key={i} className="border-t border-border"><td>{r.item}</td><td className="text-right">{r.weight}</td><td>{r.status}</td><td className="text-right">{r.score}</td></tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-3 text-sm font-medium">Is it safe to start work yet?</div>
              </div>

              <div className="bg-surface border border-border rounded-card p-5 shadow-soft">
                <h2 className="font-heading text-lg mb-3">Questions</h2>
                <ol className="list-decimal ml-5 space-y-2 text-sm">
                  {res.questions.map((q:string,i:number)=>(<li key={i}>{q}</li>))}
                </ol>
              </div>

              <div className="bg-surface border border-border rounded-card p-5 shadow-soft print-area">
                <h2 className="font-heading text-lg mb-3">Brief & Checklist</h2>
                <ul className="space-y-1 text-sm">
                  {res.items.filter((i:any)=>i.status==='Confirmed').map((i:any,idx:number)=>(<li key={idx}><input type="checkbox" className="mr-2"/>{i.point}: Confirmed</li>))}
                  {res.items.filter((i:any)=>i.status!=='Confirmed').map((i:any,idx:number)=>(<li key={'m'+idx}><input type="checkbox" className="mr-2"/>{i.point}: To be confirmed</li>))}
                </ul>
                <p className="text-xs text-muted mt-3">Verify the brief with your client before work begins.</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {err && <div className="text-missing-fg mt-4">{err}</div>}

      <footer className="mt-12 text-center text-xs text-muted">
        VisionStack: turning ideas into intelligent solutions.<br/>
        Pradnya Jain (Team Leader), Disha Solanki, Tanushree Vanmali, KBT College of Engineering.
      </footer>
    </main>
  )
}
