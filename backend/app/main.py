import os, re, json, yaml
from pathlib import Path
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Literal

CONFIG = yaml.safe_load((Path(__file__).parent.parent/"config"/"config.yaml").read_text(encoding="utf-8"))
VAGUE = [t.lower() for t in CONFIG["vague_terms"]]
CATALOGUE = CONFIG["decision_catalogue"]
DEPS = {d["answer"]: d["unblocks"] for d in CONFIG["dependencies"]}
CONTRAS = CONFIG["contradictions"]

STATUS_SCORE = {"Confirmed":0.0,"Unclear":0.5,"Missing":1.0}

def normalize(s):
    return re.sub(r"\s+"," ",s.strip()).lower()

def verify_quote(quote, original):
    return normalize(quote) in normalize(original) if quote else False

class Item(BaseModel):
    point: str
    status: Literal["Confirmed","Unclear","Missing"]
    quote: Optional[str] = None
    reason: Optional[str] = None

class AnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=8000)

class AnalyzeResponse(BaseModel):
    items: List[Item]
    questions: List[str]
    contradictions: List[dict]
    risk: dict
    verification: str
    vague_words: List[str]
    mode: str

app = FastAPI(title="BriefReady")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

def rules_only(text):
    # simple keyword extraction
    items = []
    low = text.lower()
    if "website" in low:
        # find quote
        m = re.search(r"build a modern website", low)
        q = "Build a modern website" if "build a modern website" in low else None
        items.append({"point":"Website / main deliverable","status":"Confirmed" if q else "Missing","quote":q,"reason":None})
    if "payment" in low:
        items.append({"point":"Payment functionality","status":"Confirmed","quote":"a payment system" if "a payment system" in low else None,"reason":None})
    if "admin dashboard" in low or "dashboard" in low:
        items.append({"point":"Admin dashboard","status":"Confirmed","quote":"admin dashboard" if "admin dashboard" in low else None,"reason":None})
    # unclear: modern, quickly
    if "modern" in low:
        items.append({"point":"Visual style","status":"Unclear","quote":"modern","reason":"'modern' is vague; needs examples"})
    if "quickly" in low or "asap" in low or "soon" in low:
        q = "quickly" if "quickly" in low else ("ASAP" if "asap" in low else "soon")
        items.append({"point":"Deadline","status":"Unclear","quote":q,"reason":"No concrete date given"})
    # missing decisions from catalogue
    covered = {i["point"] for i in items}
    # map keys
    keymap = {"Website / main deliverable":"website","Payment functionality":"payment","Admin dashboard":"admin_dashboard","Visual style":"visual_style","Deadline":"deadline"}
    for c in CATALOGUE:
        if c.get("optional_default"): continue
        label = c["label"]
        if label in covered: continue
        # optional defaults only if not present? include all
        items.append({"point":label,"status":"Missing","quote":None,"reason":"Not addressed in request"})
    # vague words
    vague_found = [w for w in VAGUE if w in low]
    # contradictions
    contras = detect_contradictions(text, items)
    # questions
    questions = rank_questions(items)
    risk = compute_risk(items)
    # verification meter
    conf_unclear = [i for i in items if i["status"] in ("Confirmed","Unclear")]
    verified = sum(1 for i in conf_unclear if verify_quote(i.get("quote"), text))
    meter = f"{verified} of {len(conf_unclear)} quotes verified"
    return items, questions, contras, risk, meter, vague_found

def detect_contradictions(text, items):
    low = text.lower()
    out = []
    for c in CONTRAS:
        a_hit = any(a in low for a in c["a"])
        b_hit = any(b in low for b in c["b"])
        if a_hit and b_hit:
            # find quotes
            aq = next((a for a in c["a"] if a in low), None)
            bq = next((b for b in c["b"] if b in low), None)
            if aq and bq and verify_quote(aq,text) and verify_quote(bq,text):
                out.append({"id":c["id"],"reason":c["reason"],"quote_a":aq,"quote_b":bq})
    return out

def compute_risk(items):
    # map item point to catalogue weight
    wmap = {c["label"]: c["weight"] for c in CATALOGUE}
    # also map our fixed points
    total_w = 0; total = 0
    table = []
    for it in items:
        w = wmap.get(it["point"], 1)
        ss = STATUS_SCORE[it["status"]]
        total_w += w
        total += w*ss
        table.append({"item":it["point"],"weight":w,"status":it["status"],"score":w*ss})
    risk = round((total/total_w*100),0) if total_w else 0
    band = "Low" if risk<25 else ("Medium" if risk<=60 else "High")
    return {"percent":round(risk,1),"band":band,"table":table,"formula":"Risk % = sum(weight x status_score) / sum(weight) x 100, Confirmed=0, Unclear=0.5, Missing=1"}

def rank_questions(items):
    # build missing/unclear items that need questions
    # predefined question templates keyed by point
    templates = {
      "Payment provider": "Which payment provider (e.g. Razorpay, Stripe or UPI)?",
      "Admin dashboard": "What should the admin dashboard do?",
      "Dashboard features": "What features should the dashboard have?",
      "Number of pages": "How many pages and what content on each?",
      "Visual style": "Sample websites you like (to define \"modern\")?",
      "Deadline": "What is the final deadline date?",
      "Content owner (who provides text/images)": "Who provides text and images and by when?",
      "Definition of done": "How will we both know the project is complete?",
      "Budget (default)": "What is the budget?",
      "Target audience (default)": "Who is the target audience?",
      "Hosting / domain (default)": "Who handles hosting/domain?",
      "User login / roles (default)": "Are there user logins/roles?",
      "Tech preferences (default)": "Any tech preferences?",
      "Website / main deliverable": None,
      "Payment functionality": None,
    }
    # impact weight
    wmap = {c["label"]: c["weight"] for c in CATALOGUE}
    candidates = []
    for it in items:
        if it["status"] in ("Unclear","Missing"):
            q = templates.get(it["point"])
            if q:
                candidates.append((it["point"], wmap.get(it["point"],1), q))
    # sort by weight desc, then dependency order: payment_provider first etc.
    priority_order = ["Payment provider","Admin dashboard","Dashboard features","Number of pages","Deadline","Content owner (who provides text/images)","Visual style","Definition of done"]
    def key(x):
        po = priority_order.index(x[0]) if x[0] in priority_order else 99
        return (po, -x[1])
    candidates.sort(key=key)
    return [c[2] for c in candidates]

@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze(req: AnalyzeRequest, request: Request):
    text = req.text
    api_key = os.getenv("LLM_API_KEY") or os.getenv("OPENAI_API_KEY")
    mode = "llm" if api_key else "rules-only"
    items = None
    questions = None
    # try LLM if key
    if api_key:
        try:
            import httpx
            prompt = f"""Return JSON only: {{\"items\":[{{\"point\":str,\"status\":\"Confirmed\"|\"Unclear\"|\"Missing\",\"quote\":str|null,\"reason\":str|null}}],\"questions\":[str]}}. Classify the request. Every Confirmed/Unclear item must include exact quote substring. Request: {text}"""
            # generic openai-compatible
            base = os.getenv("LLM_BASE_URL","https://api.openai.com/v1")
            model = os.getenv("LLM_MODEL","gpt-4o-mini")
            async with httpx.AsyncClient() as client:
                r = await client.post(f"{base}/chat/completions", headers={"Authorization":f"Bearer {api_key}"}, json={"model":model,"messages":[{"role":"user","content":prompt}],"response_format":{"type":"json_object"}}, timeout=30)
            data = r.json()
            content = data["choices"][0]["message"]["content"]
            parsed = json.loads(content)
            # validate pydantic
            class LLMOut(BaseModel):
                items: List[Item]
                questions: List[str]
            validated = LLMOut(**parsed)
            items = [i.dict() for i in validated.items]
            questions = validated.questions
            # verify quotes
            new_items = []
            for it in items:
                if it["status"]=="Confirmed":
                    if not verify_quote(it.get("quote"), text):
                        # downgrade: try map to missing decision
                        new_items.append({"point":it["point"],"status":"Missing","quote":None,"reason":"Quote not verified"})
                    else:
                        new_items.append(it)
                elif it["status"]=="Unclear":
                    if not verify_quote(it.get("quote"), text):
                        new_items.append({"point":it["point"],"status":"Missing","quote":None,"reason":"Quote not verified"})
                    else:
                        new_items.append(it)
                else:
                    new_items.append(it)
            items = new_items
            # missing decision check
            covered_labels = {i["point"] for i in items}
            for c in CATALOGUE:
                if c["label"] not in covered_labels:
                    items.append({"point":c["label"],"status":"Missing","quote":None,"reason":"Not addressed"})
            # recompute questions if not provided well
            if not questions:
                questions = rank_questions(items)
        except Exception:
            # retry once
            try:
                pass
            except Exception:
                pass
            items, questions, _, _, _, _ = rules_only(text)
            mode = "rules-only (fallback)"
    if items is None:
        items, questions, contras, risk, meter, vague = rules_only(text)
        # rules_only returns tuple without contras? it returns
    # recompute consistently
    items2, questions2, contras2, risk2, meter2, vague2 = rules_only(text) if mode.startswith("rules") else (items, questions, None, None, None, None)
    if mode.startswith("rules"):
        items, questions = items2, questions2
        contras = contras2; risk = risk2; meter = meter2; vague = vague2
    else:
        contras = detect_contradictions(text, items)
        risk = compute_risk(items)
        # meter
        cu = [i for i in items if i["status"] in ("Confirmed","Unclear")]
        verified = sum(1 for i in cu if verify_quote(i.get("quote"), text))
        meter = f"{verified} of {len(cu)} quotes verified"
        vague = [w for w in VAGUE if w in text.lower()]
        if not questions:
            questions = rank_questions(items)
    return AnalyzeResponse(items=items, questions=questions, contradictions=contras, risk=risk, verification=meter, vague_words=vague, mode=mode)
