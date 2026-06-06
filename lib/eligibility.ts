import type {
  EligibilityRequest,
  SchemeResult,
  GrantResult,
  EligibilityResponse,
  Applicant,
} from "./types";

// ─── Helpers ────────────────────────────────────────────────────────────────

function hasSC(applicants: Applicant[]): boolean {
  return applicants.some((a) => a.citizenship === "SC");
}

function allPR(applicants: Applicant[]): boolean {
  return applicants.every((a) => a.citizenship === "PR");
}

function hasForeigner(applicants: Applicant[]): boolean {
  return applicants.some((a) => a.citizenship === "Foreigner");
}

function getApplicants(req: EligibilityRequest): Applicant[] {
  return req.secondaryApplicant
    ? [req.primaryApplicant, req.secondaryApplicant]
    : [req.primaryApplicant];
}

function hasPrivatePropertyIssue(req: EligibilityRequest): boolean {
  return req.ownsPrivateProperty || req.disposedPrivatePropertyWithin30Months;
}

// ─── Scheme Checks ──────────────────────────────────────────────────────────

function checkBTOEligibility(req: EligibilityRequest): SchemeResult {
  const applicants = getApplicants(req);
  const disqualifiers: string[] = [];
  const reasons: string[] = [];
  const notes: string[] = [];

  if (!hasSC(applicants)) {
    disqualifiers.push("At least 1 Singapore Citizen is required to apply for BTO.");
  } else {
    reasons.push("Citizenship requirement met (at least 1 SC).");
  }

  if (hasForeigner(applicants)) {
    disqualifiers.push("Foreigners cannot be included in a BTO application.");
  }

  const primaryAge = req.primaryApplicant.age;
  if (req.applicantType === "single") {
    if (primaryAge < 35) {
      disqualifiers.push(`Primary applicant must be at least 35 years old for singles BTO (currently ${primaryAge}).`);
    } else {
      reasons.push("Age requirement met (35+ for singles).");
    }
  } else {
    if (primaryAge < 21) {
      disqualifiers.push(`Primary applicant must be at least 21 years old (currently ${primaryAge}).`);
    } else {
      reasons.push("Age requirement met (21+).");
    }
    if (req.secondaryApplicant && req.secondaryApplicant.age < 21) {
      disqualifiers.push(`Secondary applicant must be at least 21 years old (currently ${req.secondaryApplicant.age}).`);
    }
  }

  if (req.applicantType === "couple") {
    const marital = req.primaryApplicant.maritalStatus;
    if (marital !== "married" && marital !== "engaged") {
      disqualifiers.push("Couples must be married or engaged to form a valid family nucleus.");
    } else {
      reasons.push("Valid family nucleus (couple).");
    }
  } else if (req.applicantType === "family") {
    reasons.push("Family nucleus established.");
  }

  const incomeLimit = req.applicantType === "single" ? 7000 : 14000;
  if (req.monthlyHouseholdIncome > incomeLimit) {
    disqualifiers.push(
      `Household income ($${req.monthlyHouseholdIncome.toLocaleString()}) exceeds BTO income ceiling ($${incomeLimit.toLocaleString()}/month).`
    );
  } else {
    reasons.push(`Income within BTO ceiling ($${incomeLimit.toLocaleString()}/month).`);
  }

  if (hasPrivatePropertyIssue(req)) {
    disqualifiers.push(
      "Must not own or have disposed of private residential property within 30 months of application."
    );
  } else {
    reasons.push("No private property ownership conflict.");
  }

  return { scheme: "BTO (Build-To-Order)", eligible: disqualifiers.length === 0, reasons, disqualifiers, notes };
}

function checkResaleEligibility(req: EligibilityRequest): SchemeResult {
  const applicants = getApplicants(req);
  const disqualifiers: string[] = [];
  const reasons: string[] = [];
  const notes: string[] = [];

  if (hasForeigner(applicants) && !hasSC(applicants) && !allPR(applicants)) {
    disqualifiers.push("Foreigners cannot purchase an HDB resale flat without a SC or PR co-applicant.");
  } else if (hasForeigner(applicants) && applicants.length === 1) {
    disqualifiers.push("Foreigners cannot purchase an HDB resale flat.");
  } else {
    reasons.push("Citizenship requirement met.");
  }

  // PR-only households pay a $50,000 resale levy premium
  if (allPR(applicants) && !hasForeigner(applicants)) {
    notes.push("PR-only households must pay a $50,000 resale levy at purchase. No CPF housing grants are available to PR-only households.");
  }

  const primaryAge = req.primaryApplicant.age;
  if (req.applicantType === "single") {
    if (primaryAge < 35) {
      disqualifiers.push(`Singles must be at least 35 years old to buy resale under the Singles scheme (currently ${primaryAge}).`);
    } else {
      reasons.push("Age requirement met (35+ for singles).");
    }
  } else {
    if (primaryAge < 21) {
      disqualifiers.push(`Primary applicant must be at least 21 years old (currently ${primaryAge}).`);
    } else {
      reasons.push("Age requirement met (21+).");
    }
  }

  if (req.applicantType === "couple") {
    const marital = req.primaryApplicant.maritalStatus;
    if (marital !== "married" && marital !== "engaged") {
      disqualifiers.push("Couples must be married or engaged for resale purchase.");
    } else {
      reasons.push("Valid family nucleus.");
    }
  }

  // Extended family income ceiling for resale: $21,000
  if (req.isExtendedFamily) {
    const extendedLimit = 21000;
    if (req.monthlyHouseholdIncome > extendedLimit) {
      disqualifiers.push(
        `Extended family household income ($${req.monthlyHouseholdIncome.toLocaleString()}) exceeds the extended family resale ceiling ($${extendedLimit.toLocaleString()}/month).`
      );
    } else {
      reasons.push(`Extended family income within resale ceiling ($${extendedLimit.toLocaleString()}/month).`);
    }
  } else {
    reasons.push("No income ceiling for resale flat purchase eligibility.");
  }

  if (req.ownsPrivateProperty) {
    disqualifiers.push("Must not own private residential property at time of resale purchase.");
  } else {
    reasons.push("No private property ownership conflict.");
  }

  return { scheme: "Resale HDB", eligible: disqualifiers.length === 0, reasons, disqualifiers, notes };
}

function checkSinglesEligibility(req: EligibilityRequest): SchemeResult {
  const disqualifiers: string[] = [];
  const reasons: string[] = [];
  const notes: string[] = [];

  if (req.applicantType !== "single") {
    return {
      scheme: "Singles Scheme",
      eligible: false,
      reasons: [],
      disqualifiers: ["Singles scheme is only for single applicants."],
      notes: [],
    };
  }

  if (req.primaryApplicant.citizenship !== "SC") {
    disqualifiers.push("Singles scheme requires Singapore Citizen status.");
  } else {
    reasons.push("Citizenship requirement met (SC).");
  }

  if (req.primaryApplicant.age < 35) {
    disqualifiers.push(`Must be at least 35 years old (currently ${req.primaryApplicant.age}).`);
  } else {
    reasons.push("Age requirement met (35+).");
  }

  if (req.monthlyHouseholdIncome > 7000) {
    disqualifiers.push(
      `Income ($${req.monthlyHouseholdIncome.toLocaleString()}) exceeds Singles scheme ceiling ($7,000/month).`
    );
  } else {
    reasons.push("Income within Singles scheme ceiling ($7,000/month).");
  }

  if (hasPrivatePropertyIssue(req)) {
    disqualifiers.push("Must not own or have disposed of private property within 30 months.");
  } else {
    reasons.push("No private property ownership conflict.");
  }

  notes.push("Under Singles scheme BTO, only 2-room Flexi flats are available. Resale allows 2-room and larger.");

  return { scheme: "Singles Scheme", eligible: disqualifiers.length === 0, reasons, disqualifiers, notes };
}

function checkJointSinglesEligibility(req: EligibilityRequest): SchemeResult {
  const disqualifiers: string[] = [];
  const reasons: string[] = [];
  const notes: string[] = [];

  if (req.applicantType !== "couple" || !req.secondaryApplicant) {
    return {
      scheme: "Joint Singles Scheme",
      eligible: false,
      reasons: [],
      disqualifiers: ["Joint Singles scheme requires exactly two single co-applicants."],
      notes: [],
    };
  }

  const primary = req.primaryApplicant;
  const secondary = req.secondaryApplicant;

  if (primary.maritalStatus !== "single" || secondary.maritalStatus !== "single") {
    disqualifiers.push("Both applicants must be single (not married, divorced, or widowed).");
  } else {
    reasons.push("Both applicants are single.");
  }

  if (!hasSC([primary, secondary])) {
    disqualifiers.push("At least one applicant must be a Singapore Citizen.");
  } else {
    reasons.push("Citizenship requirement met (at least 1 SC).");
  }

  if (primary.age < 35) {
    disqualifiers.push(`Primary applicant must be at least 35 years old (currently ${primary.age}).`);
  } else {
    reasons.push("Primary applicant age met (35+).");
  }
  if (secondary.age < 35) {
    disqualifiers.push(`Secondary applicant must be at least 35 years old (currently ${secondary.age}).`);
  } else {
    reasons.push("Secondary applicant age met (35+).");
  }

  if (req.monthlyHouseholdIncome > 14000) {
    disqualifiers.push(
      `Combined income ($${req.monthlyHouseholdIncome.toLocaleString()}) exceeds Joint Singles ceiling ($14,000/month).`
    );
  } else {
    reasons.push("Combined income within ceiling ($14,000/month).");
  }

  if (hasPrivatePropertyIssue(req)) {
    disqualifiers.push("Neither applicant must own or have disposed of private property within 30 months.");
  } else {
    reasons.push("No private property ownership conflict.");
  }

  notes.push("Joint Singles scheme allows purchase of a 2-room Flexi BTO or resale flat of any size.");

  return { scheme: "Joint Singles Scheme", eligible: disqualifiers.length === 0, reasons, disqualifiers, notes };
}

// ─── Grant Checks ───────────────────────────────────────────────────────────

// EHG income tier table (effective Aug 2024) — same for BTO and resale.
function calculateEHGAmount(income: number): number {
  if (income <= 1500) return 120000;
  if (income <= 2000) return 110000;
  if (income <= 2500) return 105000;
  if (income <= 3000) return 95000;
  if (income <= 3500) return 90000;
  if (income <= 4000) return 80000;
  if (income <= 4500) return 70000;
  if (income <= 5000) return 65000;
  if (income <= 5500) return 55000;
  if (income <= 6000) return 50000;
  if (income <= 6500) return 40000;
  if (income <= 7000) return 30000;
  if (income <= 7500) return 25000;
  if (income <= 8000) return 20000;
  if (income <= 8500) return 10000;
  if (income <= 9000) return 5000;
  return 0;
}

// EHG (Singles) income tier table (effective Aug 2024) — max $60k, ceiling $4,500.
function calculateEHGSinglesAmount(income: number): number {
  if (income <= 750) return 60000;
  if (income <= 1000) return 55000;
  if (income <= 1250) return 52500;
  if (income <= 1500) return 47500;
  if (income <= 1750) return 45000;
  if (income <= 2000) return 40000;
  if (income <= 2250) return 35000;
  if (income <= 2500) return 32500;
  if (income <= 2750) return 27500;
  if (income <= 3000) return 25000;
  if (income <= 3250) return 20000;
  if (income <= 3500) return 15000;
  if (income <= 3750) return 12500;
  if (income <= 4000) return 10000;
  if (income <= 4250) return 5000;
  if (income <= 4500) return 2500;
  return 0;
}

function checkEHGGrant(req: EligibilityRequest): GrantResult {
  const isSingle = req.applicantType === "single";
  const incomeCeiling = isSingle ? 4500 : 9000;
  const maxAmount = isSingle ? 60000 : 120000;
  const income = req.monthlyHouseholdIncome;

  if (req.hdbOwnershipHistory !== "first-timer") {
    return {
      name: "Enhanced CPF Housing Grant (EHG)",
      shortName: "EHG",
      eligible: false,
      estimatedAmount: 0,
      maxAmount,
      reason: "EHG is only available to first-timer applicants.",
      conditions: [],
      applicableTo: "both",
    };
  }

  if (income > incomeCeiling) {
    return {
      name: "Enhanced CPF Housing Grant (EHG)",
      shortName: "EHG",
      eligible: false,
      estimatedAmount: 0,
      maxAmount,
      reason: `Household income ($${income.toLocaleString()}) exceeds EHG ceiling ($${incomeCeiling.toLocaleString()}/month for ${isSingle ? "singles" : "families"}).`,
      conditions: [],
      applicableTo: "both",
    };
  }

  const amount = isSingle ? calculateEHGSinglesAmount(income) : calculateEHGAmount(income);
  return {
    name: "Enhanced CPF Housing Grant (EHG)",
    shortName: "EHG",
    eligible: amount > 0,
    estimatedAmount: amount,
    maxAmount,
    reason: amount > 0
      ? `Estimated grant based on household income of $${income.toLocaleString()}/month.`
      : "Income too high for EHG.",
    conditions: [
      "Must be a first-timer applicant.",
      "At least 1 applicant must be employed continuously for 12 months before application.",
      "Applies equally to BTO and resale purchases.",
    ],
    applicableTo: "both",
  };
}

// Step-Up CPF Housing Grant: second-timers buying a larger BTO. Flat $15,000, ceiling $7,000.
function checkStepUpGrant(req: EligibilityRequest): GrantResult {
  const applicants = getApplicants(req);
  const scPresent = hasSC(applicants);
  const eligible =
    req.hdbOwnershipHistory === "second-timer" &&
    req.purchasePreference !== "resale" &&
    req.monthlyHouseholdIncome <= 7000 &&
    scPresent;

  let reason = "";
  if (req.hdbOwnershipHistory !== "second-timer") {
    reason = "Step-Up Grant is only for second-timer applicants upgrading to a larger BTO.";
  } else if (req.purchasePreference === "resale") {
    reason = "Step-Up Grant only applies to BTO purchases.";
  } else if (!scPresent) {
    reason = "Step-Up Grant requires at least one Singapore Citizen applicant.";
  } else if (req.monthlyHouseholdIncome > 7000) {
    reason = `Income ($${req.monthlyHouseholdIncome.toLocaleString()}) exceeds Step-Up Grant ceiling ($7,000/month).`;
  } else {
    reason = "Eligible for Step-Up CPF Housing Grant of $15,000.";
  }

  return {
    name: "Step-Up CPF Housing Grant",
    shortName: "Step-Up",
    eligible,
    estimatedAmount: eligible ? 15000 : 0,
    maxAmount: 15000,
    reason,
    conditions: [
      "Must be a second-timer applicant.",
      "Must be buying a larger BTO flat (upgrading).",
      "Household income must be $7,000/month or below.",
      "Must include at least one Singapore Citizen.",
    ],
    applicableTo: "bto",
  };
}

// Family Grant: first-timer families buying resale. Income ceiling $14,000.
// SC-SC: $80k (2–4rm), $50k (5rm+). SC-PR: $70k (2–4rm), $40k (5rm+).
function checkFamilyGrant(req: EligibilityRequest): GrantResult {
  const applicants = getApplicants(req);
  const conditions = [
    "Applicable to resale flat purchases only.",
    "Must be a first-timer applicant.",
    "Household income must not exceed $14,000/month.",
    "SC-SC couples receive $10,000 more than SC-PR couples.",
  ];

  if (req.purchasePreference === "bto") {
    return { name: "CPF Housing Grant (Family Grant)", shortName: "Family Grant", eligible: false, estimatedAmount: 0, maxAmount: 80000, reason: "Family Grant applies to resale purchases only.", conditions, applicableTo: "resale" };
  }
  if (req.applicantType === "single") {
    return { name: "CPF Housing Grant (Family Grant)", shortName: "Family Grant", eligible: false, estimatedAmount: 0, maxAmount: 80000, reason: "Family Grant requires at least 2 applicants.", conditions, applicableTo: "resale" };
  }
  if (req.monthlyHouseholdIncome > 14000) {
    return { name: "CPF Housing Grant (Family Grant)", shortName: "Family Grant", eligible: false, estimatedAmount: 0, maxAmount: 80000, reason: `Household income ($${req.monthlyHouseholdIncome.toLocaleString()}) exceeds Family Grant ceiling ($14,000/month).`, conditions, applicableTo: "resale" };
  }

  const scCount = applicants.filter((a) => a.citizenship === "SC").length;
  const isSCSC = scCount === 2;
  const isSCPR = scCount === 1 && applicants.some((a) => a.citizenship === "PR");
  const isLargeFlat = ["5-room", "executive"].includes(req.desiredFlatType);

  let amount = 0;
  if (isSCSC) amount = isLargeFlat ? 50000 : 80000;
  else if (isSCPR) amount = isLargeFlat ? 40000 : 70000;

  const eligible = amount > 0 && req.hdbOwnershipHistory === "first-timer";

  return {
    name: "CPF Housing Grant (Family Grant)",
    shortName: "Family Grant",
    eligible,
    estimatedAmount: eligible ? amount : 0,
    maxAmount: 80000,
    reason: eligible
      ? `${isSCSC ? "SC-SC" : "SC-PR"} couple buying ${req.desiredFlatType} resale flat.`
      : req.hdbOwnershipHistory !== "first-timer"
      ? "Family Grant requires first-timer status."
      : "No eligible citizenship combination for Family Grant.",
    conditions,
    applicableTo: "resale",
  };
}

// Half-Housing Grant: one first-timer + one second-timer buying resale. Half of Family Grant.
function checkHalfHousingGrant(req: EligibilityRequest): GrantResult {
  const applicants = getApplicants(req);
  const conditions = [
    "One applicant must be a first-timer, the other a second-timer.",
    "Applicable to resale flats only.",
    "Household income must not exceed $14,000/month.",
    "Amount is half of the standard Family Grant.",
  ];

  if (req.purchasePreference === "bto" || req.applicantType === "single") {
    return { name: "Half-Housing Grant", shortName: "Half-Housing", eligible: false, estimatedAmount: 0, maxAmount: 40000, reason: "Half-Housing Grant is for resale purchases with one first-timer and one second-timer.", conditions, applicableTo: "resale" };
  }
  if (req.monthlyHouseholdIncome > 14000) {
    return { name: "Half-Housing Grant", shortName: "Half-Housing", eligible: false, estimatedAmount: 0, maxAmount: 40000, reason: `Household income ($${req.monthlyHouseholdIncome.toLocaleString()}) exceeds Half-Housing Grant ceiling ($14,000/month).`, conditions, applicableTo: "resale" };
  }

  const eligible = req.hdbOwnershipHistory === "second-timer";
  const scCount = applicants.filter((a) => a.citizenship === "SC").length;
  const isSCSC = scCount === 2;
  const isSCPR = scCount === 1 && applicants.some((a) => a.citizenship === "PR");
  const isLargeFlat = ["5-room", "executive"].includes(req.desiredFlatType);

  let amount = 0;
  if (eligible) {
    if (isSCSC) amount = isLargeFlat ? 25000 : 40000;
    else if (isSCPR) amount = isLargeFlat ? 20000 : 35000;
  }

  return {
    name: "Half-Housing Grant",
    shortName: "Half-Housing",
    eligible: eligible && amount > 0,
    estimatedAmount: eligible ? amount : 0,
    maxAmount: 40000,
    reason: eligible && amount > 0
      ? `Second-timer buying ${req.desiredFlatType} resale — eligible for half the Family Grant.`
      : "Half-Housing Grant requires one second-timer applicant.",
    conditions,
    applicableTo: "resale",
  };
}

// Singles Grant: SC single aged 35+ buying resale. $40k (2–4rm), $25k (5rm+). Ceiling $7,000.
function checkSinglesGrant(req: EligibilityRequest): GrantResult {
  const isLargeFlat = ["5-room", "executive"].includes(req.desiredFlatType);
  const maxAmount = isLargeFlat ? 25000 : 40000;
  const conditions = [
    "Must be buying a resale flat under the Singles scheme.",
    "Must be a Singapore Citizen aged 35 or above.",
    "Grant: $40,000 for 2–4 room; $25,000 for 5-room or larger.",
    "Household income must not exceed $7,000/month.",
  ];

  if (req.applicantType !== "single") return { name: "CPF Housing Grant (Singles)", shortName: "Singles Grant", eligible: false, estimatedAmount: 0, maxAmount: 40000, reason: "Singles Grant is for single applicants only.", conditions, applicableTo: "resale" };
  if (req.primaryApplicant.citizenship !== "SC") return { name: "CPF Housing Grant (Singles)", shortName: "Singles Grant", eligible: false, estimatedAmount: 0, maxAmount: 40000, reason: "Singles Grant requires Singapore Citizen status.", conditions, applicableTo: "resale" };
  if (req.primaryApplicant.age < 35) return { name: "CPF Housing Grant (Singles)", shortName: "Singles Grant", eligible: false, estimatedAmount: 0, maxAmount: 40000, reason: "Must be at least 35 years old.", conditions, applicableTo: "resale" };
  if (req.purchasePreference === "bto") return { name: "CPF Housing Grant (Singles)", shortName: "Singles Grant", eligible: false, estimatedAmount: 0, maxAmount: 40000, reason: "Singles Grant applies to resale purchases only.", conditions, applicableTo: "resale" };
  if (req.monthlyHouseholdIncome > 7000) return { name: "CPF Housing Grant (Singles)", shortName: "Singles Grant", eligible: false, estimatedAmount: 0, maxAmount: 40000, reason: `Income ($${req.monthlyHouseholdIncome.toLocaleString()}) exceeds Singles Grant ceiling ($7,000/month).`, conditions, applicableTo: "resale" };

  return {
    name: "CPF Housing Grant (Singles)",
    shortName: "Singles Grant",
    eligible: true,
    estimatedAmount: maxAmount,
    maxAmount: 40000,
    reason: `Single SC aged 35+ buying ${req.desiredFlatType} resale flat.`,
    conditions,
    applicableTo: "resale",
  };
}

// Proximity Housing Grant (PHG): for buyers living with or near parents/children.
// Families: $30k (living with), $20k (within 4km). Singles: $15k / $10k. No income ceiling.
// Cannot have previously received PHG.
function checkPHGGrant(req: EligibilityRequest): GrantResult {
  const isSingle = req.applicantType === "single";
  const conditions = [
    "Must intend to live with or near parents/child (within 4km).",
    "Cannot have previously received the Proximity Housing Grant.",
    "Applies to both BTO and resale purchases.",
    "No income ceiling.",
  ];

  if (req.livingArrangement === "none") {
    return {
      name: "Proximity Housing Grant (PHG)",
      shortName: "PHG",
      eligible: false,
      estimatedAmount: 0,
      maxAmount: 30000,
      reason: "PHG requires you to live with or near your parents/child.",
      conditions,
      applicableTo: "both",
    };
  }

  if (req.hasReceivedPHG) {
    return {
      name: "Proximity Housing Grant (PHG)",
      shortName: "PHG",
      eligible: false,
      estimatedAmount: 0,
      maxAmount: 30000,
      reason: "You have previously received the Proximity Housing Grant.",
      conditions,
      applicableTo: "both",
    };
  }

  let amount: number;
  if (req.livingArrangement === "with-parents") {
    amount = isSingle ? 15000 : 30000;
  } else {
    amount = isSingle ? 10000 : 20000;
  }

  const arrangementLabel = req.livingArrangement === "with-parents" ? "living with" : "living within 4km of";

  return {
    name: "Proximity Housing Grant (PHG)",
    shortName: "PHG",
    eligible: true,
    estimatedAmount: amount,
    maxAmount: 30000,
    reason: `${isSingle ? "Single" : "Family"} applicant ${arrangementLabel} parents/child.`,
    conditions,
    applicableTo: "both",
  };
}

// ─── "Either" purchase preference handling ───────────────────────────────────
// When the user selects "either", evaluate grants for both BTO and resale scenarios
// and return the most favourable result for each grant (higher estimated amount wins).
// applicableTo on the result reflects which scenario produced it.

function mergeGrantForEither(btoGrant: GrantResult, resaleGrant: GrantResult): GrantResult {
  if (btoGrant.eligible && resaleGrant.eligible) {
    // Both eligible — return the higher amount, note both apply
    const winner = btoGrant.estimatedAmount >= resaleGrant.estimatedAmount ? btoGrant : resaleGrant;
    return {
      ...winner,
      applicableTo: "both",
      reason: `${winner.reason} (amounts may differ between BTO and resale — shown here for ${btoGrant.estimatedAmount >= resaleGrant.estimatedAmount ? "BTO" : "resale"})`,
    };
  }
  if (btoGrant.eligible) return { ...btoGrant, applicableTo: "bto" };
  if (resaleGrant.eligible) return { ...resaleGrant, applicableTo: "resale" };
  // Neither eligible — return the BTO result (reason is likely the same)
  return btoGrant;
}

// ─── Main Checker ───────────────────────────────────────────────────────────

export function checkEligibility(req: EligibilityRequest): EligibilityResponse {
  const schemes: SchemeResult[] = [
    checkBTOEligibility(req),
    checkResaleEligibility(req),
    checkSinglesEligibility(req),
    checkJointSinglesEligibility(req),
  ];

  let grants: GrantResult[];

  if (req.purchasePreference === "either") {
    const btoReq = { ...req, purchasePreference: "bto" as const };
    const resaleReq = { ...req, purchasePreference: "resale" as const };

    const btoGrants = [checkEHGGrant(btoReq), checkStepUpGrant(btoReq), checkFamilyGrant(btoReq), checkHalfHousingGrant(btoReq), checkSinglesGrant(btoReq), checkPHGGrant(btoReq)];
    const resaleGrants = [checkEHGGrant(resaleReq), checkStepUpGrant(resaleReq), checkFamilyGrant(resaleReq), checkHalfHousingGrant(resaleReq), checkSinglesGrant(resaleReq), checkPHGGrant(resaleReq)];

    grants = btoGrants.map((bg, i) => mergeGrantForEither(bg, resaleGrants[i]));
  } else {
    grants = [
      checkEHGGrant(req),
      checkStepUpGrant(req),
      checkFamilyGrant(req),
      checkHalfHousingGrant(req),
      checkSinglesGrant(req),
      checkPHGGrant(req),
    ];
  }

  const eligibleGrants = grants.filter((g) => g.eligible);
  const totalEstimatedGrants = eligibleGrants.reduce((sum, g) => sum + g.estimatedAmount, 0);
  const eligibleSchemes = schemes.filter((s) => s.eligible).map((s) => s.scheme);

  let summary = "";
  if (eligibleSchemes.length === 0) {
    summary = "Based on the information provided, you do not currently meet the eligibility criteria for any HDB purchase scheme. Please review the disqualifying conditions below.";
  } else {
    summary = `You are eligible for: ${eligibleSchemes.join(", ")}. ${
      totalEstimatedGrants > 0
        ? `You may receive up to $${totalEstimatedGrants.toLocaleString()} in CPF housing grants.`
        : "You do not qualify for CPF housing grants based on the provided information."
    }`;
  }

  return { schemes, grants, totalEstimatedGrants, summary };
}
