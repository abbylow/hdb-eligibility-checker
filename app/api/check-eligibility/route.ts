import { NextRequest, NextResponse } from "next/server";
import { checkEligibility } from "@/lib/eligibility";
import type { EligibilityRequest } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body: EligibilityRequest = await request.json();

    // Basic validation
    if (!body.primaryApplicant) {
      return NextResponse.json({ error: "Missing primary applicant details." }, { status: 400 });
    }
    if (!body.applicantType) {
      return NextResponse.json({ error: "Missing applicant type." }, { status: 400 });
    }
    if (typeof body.monthlyHouseholdIncome !== "number" || body.monthlyHouseholdIncome < 0) {
      return NextResponse.json({ error: "Invalid monthly household income." }, { status: 400 });
    }

    const result = checkEligibility(body);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}
