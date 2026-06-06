# HDB Eligibility Checker

A Singapore HDB flat eligibility checker built entirely by an autonomous Claude Code agent running the **Ralph Loop** — a planner → generator → evaluator cycle that iterates until the output meets a defined quality bar.

## What it does

Enter your household details and the app tells you:

- Which HDB purchase schemes you qualify for (BTO, Resale, Singles, Joint Singles)
- Which CPF grants apply and your estimated amounts (EHG, AHG, SHG, Family Grant, Singles Grant)
- Why you're disqualified from schemes you don't meet

No login, no database — stateless computation only.

## How it was built

This project was generated using the **[Ralph Loop](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/ralph-loop)** plugin for Claude Code. Ralph Loop drives Claude through a structured agentic loop:

```
PROMPT.md → Planner → Generator → Evaluator → repeat until done
```

1. **Planner** — reads `PROMPT.md` and produces `PLAN.md`: architecture decisions, file structure, implementation steps, and a completion checklist.

2. **Generator** — works through `PLAN.md` step by step, scaffolding the project, writing all source files, and implementing the eligibility logic.

3. **Evaluator** — runs the checklist from `PLAN.md` against the generated output (type-checks, build, feature coverage). If anything fails, it loops back to the generator.

4. **Done** — the loop exits when the evaluator emits the completion promise:
   ```
   <promise>HDB ELIGIBILITY APP COMPLETE</promise>
   ```

The only human input was writing `PROMPT.md`. Everything else — architecture, code, UI, eligibility rules — was produced autonomously.

## Tech stack

- **Next.js 14** (App Router, TypeScript)
- **shadcn/ui** + **Tailwind CSS** (Astroship theme)
- **Inter** + **Bricolage Grotesque** (Google Fonts)
- Stateless API route at `/api/check-eligibility` — pure rule evaluation, no DB

## Project structure

```
├── app/
│   ├── page.tsx                    # Multi-step eligibility form
│   ├── results/page.tsx            # Results: schemes + grants breakdown
│   └── api/check-eligibility/      # Eligibility rules API route
├── lib/
│   ├── eligibility.ts              # All scheme + grant logic (pure functions)
│   └── types.ts                    # Shared TypeScript types
├── components/ui/                  # shadcn/ui components
├── PROMPT.md                       # Input given to the Ralph Loop agent
└── PLAN.md                         # Plan produced by the planner phase
```

## Running locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
