You are building a Singapore HDB eligibility checker web app. Work autonomously through planning -> generating -> evaluating. Use the phase logic below to determine what to do each iteration.

## Phase Logic (check in order each iteration)

1. If PLAN.md does not exist -> create it (planning phase)
2. If PLAN.md exists but package.json does not exist -> scaffold the Next.js project (generating phase)
3. If project is scaffolded but features are incomplete -> implement next incomplete feature (generating phase)
4. If all features are implemented -> run evaluation checklist (evaluating phase)
5. If evaluation passes -> output the completion promise: <promise>HDB ELIGIBILITY APP COMPLETE</promise>

---

## Requirements

### App Purpose
A web app that tells users whether they are eligible to buy a Singapore HDB flat (BTO or resale), and what CPF grants they qualify for, with estimated amounts.

### Eligibility Schemes
- BTO (first-time purchase from HDB)
- Resale HDB (open market)
- Singles scheme (age 35+, single applicant buying resale)
- Joint Singles scheme (two singles buying together)

### CPF Grants to Cover
- Enhanced Housing Grant (EHG): up to $120,000 BTO / $80,000 resale; tiered by household income
- Additional CPF Housing Grant (AHG): up to $40,000; household income <= $5,000/month
- Step-Up CPF Housing Grant (SHG): for second-timers moving to a larger BTO
- Family Grant / Half-Housing Grant: for resale buyers; amount varies by citizenship mix
- Singles Grant: for singles buying resale; $25,000 (SC) or $12,500 (with PR)

### Key Eligibility Rules
- Citizenship: At least 1 Singapore Citizen required for BTO. PR+PR can only buy resale, not BTO. Singles scheme requires SC.
- Age: 21+ for families/couples. 35+ for singles applying under Singles or Joint Singles scheme.
- Family nucleus: Must form a valid nucleus -- married couple, engaged couple, parent+child, orphaned siblings, or singles scheme.
- Income ceiling: BTO <= $14,000/month household (<= $7,000 for singles). Resale has no income ceiling for purchase, but grants have their own ceilings.
- Property ownership: Must not own or have disposed of private residential property within 30 months of application.
- HDB ownership history: First-timer vs second-timer status affects grant eligibility and flat type access.

### UX Flow
1. Multi-step form collecting:
   - Applicant type (single, couple, family)
   - Citizenship status of each applicant (SC, PR, Foreigner)
   - Age(s)
   - Marital status
   - Monthly household income
   - Whether they currently own or recently sold private property
   - Prior HDB flat ownership (first-timer or second-timer)
   - Flat type desired (2-room, 3-room, 4-room, 5-room, Executive)
2. Submit -> Next.js API route evaluates all rules server-side
3. Results page:
   - Per-scheme eligibility cards (BTO / Resale / Singles / Joint Singles) showing eligible or not + reasons
   - Grants breakdown table showing which grants apply and estimated amounts
   - Clear explanation of any disqualifying conditions

### Tech Stack
- Framework: Next.js 14+ with App Router, TypeScript
- UI: shadcn/ui components + Tailwind CSS
- Logic: All eligibility rules in a Next.js API route (/api/check-eligibility)
- No database -- stateless, pure computation
- No auth -- anonymous, no login required

### Quality Bar
- Polished, production-ready UI
- Mobile-responsive (works on phone)
- TypeScript strict mode, no type errors
- Form validation with clear error messages
- Accessible (proper labels, ARIA where needed)

---

## Evaluation Checklist (used in evaluating phase)

Before outputting the completion promise, verify ALL of the following:

- All 4 eligibility schemes covered (BTO, Resale, Singles, Joint Singles)
- All 5 grant types implemented with correct amounts and income thresholds
- Multi-step form collects all required inputs
- API route correctly evaluates rules and returns structured results
- Results page shows per-scheme cards + grants table
- Disqualifying conditions explained clearly to user
- Mobile-responsive layout
- No TypeScript errors (tsc --noEmit passes)
- App runs without runtime errors (next build succeeds or dev server starts cleanly)

---

## Working Directory
/Users/abbylow/claude-learning/hbd-eligibility

All files must be created inside this directory.

---

Output the completion promise only when every item on the evaluation checklist passes:
<promise>HDB ELIGIBILITY APP COMPLETE</promise>
