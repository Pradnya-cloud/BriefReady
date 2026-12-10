import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from app.main import verify_quote, normalize, compute_risk, rank_questions, detect_contradictions, rules_only

def test_verify_exact():
    assert verify_quote("Build a modern website","Build a modern website quickly") is True

def test_verify_normalise():
    assert verify_quote("  a   payment   system  ","... a payment system ...") is True

def test_verify_case():
    assert verify_quote("ADMIN DASHBOARD","has admin dashboard.") is True

def test_fabricated_rejected():
    assert verify_quote("Stripe integration","payment system") is False

def test_downgrade_stripe():
    # simulate: claimed confirmed stripe but quote not present -> missing
    assert verify_quote("Stripe integration","Build a modern website with a payment system") is False

def test_risk_57():
    items = [
      {"point":"Website / main deliverable","status":"Confirmed"},
      {"point":"Payment functionality","status":"Confirmed"},
      {"point":"Admin dashboard","status":"Confirmed"},
      {"point":"Visual style","status":"Unclear"},
      {"point":"Deadline","status":"Unclear"},
    ]
    # add missing catalogue entries via rules? compute manually by adding missing
    # Build full list from rules_only for example
    its, qs, cs, risk, meter, vague = rules_only("Build a modern website quickly with a payment system and admin dashboard.")
    assert round(risk["percent"],1)==57.0
    assert risk["band"]=="Medium"

def test_question_order():
    its, qs, cs, risk, meter, vague = rules_only("Build a modern website quickly with a payment system and admin dashboard.")
    assert qs[0].startswith("Which payment provider")
    assert "admin dashboard" in qs[1].lower() or "dashboard" in qs[1].lower()

def test_contradiction_requires_verified():
    text = "Build a simple one-page site but with login blog shop"
    cs = detect_contradictions(text, [])
    # both quotes must be substrings
    assert all(c.get("quote_a") in text.lower() and c.get("quote_b") in text.lower() for c in cs)

def test_no_invention():
    samples = [
      "Build a modern website quickly with a payment system and admin dashboard.",
      "Need an app soon, cheap, with everything.",
    ]
    for s in samples:
        its, qs, cs, risk, meter, vague = rules_only(s)
        for it in its:
            if it["status"]=="Confirmed":
                assert it["quote"] and verify_quote(it["quote"], s)
