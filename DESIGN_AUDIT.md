# Design Audit

## Existing
- Next.js 14.2.5 App Router, Tailwind 3.4, single page app/page.tsx, no components.
- Backend FastAPI at localhost:8000 /analyze.
- Tests: pytest backend only.

## Weaknesses
- Plain unstyled-ish layout, no tokens, no hierarchy, no loading/empty/error states.
- No fonts, no favicon, no metadata.
- Status only text, no icons.

## Plan
- Define tokens as CSS vars + Tailwind theme.
- Use next/font Fraunces/DM Sans/JetBrains Mono.
- Build shared UI components.
- Redesign input + results with two columns, tabs, meter, risk gauge, etc.
- Add print stylesheet, favicon, metadata.
- Keep all behavior/API identical.
