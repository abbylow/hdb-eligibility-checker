# HDB Eligibility Checker — Implementation Plan

## Architecture

Single Next.js 14 App Router project (TypeScript).
- `/app` — pages and layouts
- `/app/api/check-eligibility/route.ts` — eligibility logic API route
- `/components` — shadcn/ui + custom components
- `/lib/eligibility.ts` — pure eligibility rule functions (imported by API route)
- `/lib/types.ts` — shared TypeScript types

## Implementation Steps

### Step 1: Project Scaffold
- Init Next.js 14 with TypeScript, App Router, Tailwind CSS
- Install and init shadcn/ui
- Install dependencies: shadcn/ui components (Card, Button, Input, Select, Progress, Badge, Separator)

### Step 2: Types
Define all shared types in `/lib/types.ts`:
- ApplicantInput (citizenship, age, marital status, etc.)
- EligibilityRequest
- SchemeResult (eligible, reasons, disqualifiers)
- GrantResult (name, amount, eligible, reason)
- EligibilityResponse

### Step 3: Eligibility Logic (`/lib/eligibility.ts`)
Pure functions, no side effects:

#### Citizenship checks
- hasSC(applicants): boolean
- allPR(applicants): boolean
- isForeigner(applicant): boolean

#### Scheme eligibility
- checkBTOEligibility(input): SchemeResult
  - At least 1 SC
  - Age >= 21 (or 35 for singles)
  - Valid family nucleus
  - Household income <= $14,000 (or $7,000 for singles)
  - No private property ownership within 30 months
- checkResaleEligibility(input): SchemeResult
  - At least 1 SC or PR (no foreigner-only)
  - Age >= 21 (or 35 for singles)
  - Valid family nucleus
  - No income ceiling for purchase eligibility
- checkSinglesEligibility(input): SchemeResult
  - Single applicant only
  - SC citizenship
  - Age >= 35
  - Income <= $7,000
  - No private property within 30 months
- checkJointSinglesEligibility(input): SchemeResult
  - Exactly 2 single applicants
  - Both SC or at least 1 SC
  - Both age >= 35
  - Combined income <= $14,000

#### Grant eligibility
- checkEHGGrant(input): GrantResult
  - BTO: up to $120,000; Resale: up to $80,000
  - Income tiers: <= $1,500 = max; slides down to 0 at $9,000
- checkAHGGrant(input): GrantResult
  - Up to $40,000
  - Household income <= $5,000
  - Must be first-timer
- checkSHGGrant(input): GrantResult
  - Up to $40,000
  - Second-timer buying larger BTO
  - Income <= $8,500
- checkFamilyGrant(input): GrantResult
  - Resale only
  - SC-SC couple: $80,000 (4-room+) or $50,000 (5-room+)
  - SC-PR couple: $40,000 (4-room+) or $25,000 (5-room+)
- checkHalfHousingGrant(input): GrantResult
  - Resale, one second-timer applicant
  - Half of Family Grant amount
- checkSinglesGrant(input): GrantResult
  - Singles scheme, resale only
  - SC: $25,000; with PR co-applicant: $12,500

### Step 4: API Route (`/app/api/check-eligibility/route.ts`)
POST handler:
- Validate request body
- Call all scheme and grant checkers
- Return EligibilityResponse JSON

### Step 5: Multi-Step Form (`/app/page.tsx` + `/components/EligibilityForm/`)
Steps:
1. Applicant Type — single / couple / family
2. Applicant Details — citizenship, age for each applicant
3. Relationship & Status — marital status, family nucleus type
4. Financial — monthly household income, employment type
5. Property History — own private property, HDB ownership history
6. Flat Preference — flat type desired, BTO or resale preference

Components:
- `StepIndicator` — shows current step / total
- `ApplicantTypeStep`
- `ApplicantDetailsStep`
- `RelationshipStep`
- `FinancialStep`
- `PropertyHistoryStep`
- `FlatPreferenceStep`
- `FormNavigation` — Back / Next / Submit buttons

### Step 6: Results Page (`/app/results/page.tsx` or dynamic route)
- Receives eligibility response (via query params or sessionStorage)
- `SchemeCard` component — eligible/ineligible badge, reasons list
- `GrantsTable` component — grant name, max amount, your estimated amount, status
- `DisqualifierAlert` — highlights blocking conditions
- "Start Over" button

### Step 7: Polish & Evaluation
- Mobile-responsive layout (tested at 375px)
- Loading state during API call
- Error handling for API failures
- Form validation (required fields, numeric ranges)
- Run `tsc --noEmit` — fix all type errors
- Run `next build` — ensure clean build

## File Structure
```
hbd-eligibility/
├── app/
│   ├── layout.tsx
│   ├── page.tsx              # Multi-step form
│   ├── results/
│   │   └── page.tsx          # Results page
│   └── api/
│       └── check-eligibility/
│           └── route.ts
├── components/
│   ├── ui/                   # shadcn/ui components
│   ├── EligibilityForm/
│   │   ├── index.tsx
│   │   ├── StepIndicator.tsx
│   │   ├── steps/
│   │   │   ├── ApplicantTypeStep.tsx
│   │   │   ├── ApplicantDetailsStep.tsx
│   │   │   ├── RelationshipStep.tsx
│   │   │   ├── FinancialStep.tsx
│   │   │   ├── PropertyHistoryStep.tsx
│   │   │   └── FlatPreferenceStep.tsx
│   │   └── FormNavigation.tsx
│   └── Results/
│       ├── SchemeCard.tsx
│       ├── GrantsTable.tsx
│       └── DisqualifierAlert.tsx
├── lib/
│   ├── types.ts
│   └── eligibility.ts
├── package.json
└── PLAN.md
```

## Completion Criteria
- [ ] All 4 schemes checked (BTO, Resale, Singles, Joint Singles)
- [ ] All 6 grant types implemented
- [ ] Multi-step form with all required inputs
- [ ] API route returns correct structured response
- [ ] Results page with scheme cards + grants table
- [ ] TypeScript strict, no errors
- [ ] next build passes
