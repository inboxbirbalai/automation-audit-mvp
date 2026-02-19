# Automation Audit Tool - MVP

## Project Structure
```
/automation-audit-mvp
├── /src
│   ├── /app
│   │   ├── page.tsx          # Landing + input form
│   │   ├── audit/page.tsx   # Audit input (what do you do)
│   │   ├── api/audit/route.ts  # AI analysis endpoint
│   │   └── api/insights/route.ts # Store insights (moat data)
│   ├── /lib
│   │   ├── prompt.ts        # Proprietary audit prompt
│   │   ├── openai.ts        # OpenAI client
│   │   └── db.ts            # Data storage (Supabase/Postgres)
│   ├── /components
│   │   ├── AuditForm.tsx
│   │   ├── AuditResults.tsx
│   │   └── ZapierConnect.tsx
│   └── /types
│       └── index.ts
├── /data
│   └── insights.json         # Local dev storage
└── SPEC.md
```

## Moat Features Built-In
1. **Every audit stores anonymized pain points** → improves recommendations over time
2. **Proprietary scoring system** → "Automation Readiness Score"
3. **One-click Zapier integration** → integration moat
4. **Vertical tracking** → know which niches to specialize in

## Tech Stack
- Next.js 14 (App Router)
- OpenAI GPT-4o (or GPT-4o-mini for cost)
- Supabase (free tier) for data
- Vercel (free hosting)

## Quick Start
```bash
npx create-next-app@latest automation-audit-mvp
cd automation-audit-mvp
npm install openai @supabase/supabase-js
```
