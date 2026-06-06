export type CitizenshipStatus = "SC" | "PR" | "Foreigner";
export type MaritalStatus = "single" | "married" | "engaged" | "divorced" | "widowed";
export type ApplicantType = "single" | "couple" | "family";
export type FlatType = "2-room" | "3-room" | "4-room" | "5-room" | "executive";
export type PurchaseType = "bto" | "resale" | "either";
export type HDBOwnershipHistory = "first-timer" | "second-timer";
export type LivingArrangement = "with-parents" | "near-parents" | "none";

export interface Applicant {
  citizenship: CitizenshipStatus;
  age: number;
  maritalStatus: MaritalStatus;
}

export interface EligibilityRequest {
  applicantType: ApplicantType;
  primaryApplicant: Applicant;
  secondaryApplicant?: Applicant;
  monthlyHouseholdIncome: number;
  ownsPrivateProperty: boolean;
  disposedPrivatePropertyWithin30Months: boolean;
  hdbOwnershipHistory: HDBOwnershipHistory;
  desiredFlatType: FlatType;
  purchasePreference: PurchaseType;
  hasChildren: boolean;
  isExtendedFamily: boolean;
  livingArrangement: LivingArrangement;
  hasReceivedPHG: boolean;
}

export interface SchemeResult {
  scheme: string;
  eligible: boolean;
  reasons: string[];
  disqualifiers: string[];
  notes: string[];
}

export interface GrantResult {
  name: string;
  shortName: string;
  eligible: boolean;
  estimatedAmount: number;
  maxAmount: number;
  reason: string;
  conditions: string[];
  applicableTo: "bto" | "resale" | "both";
}

export interface EligibilityResponse {
  schemes: SchemeResult[];
  grants: GrantResult[];
  totalEstimatedGrants: number;
  summary: string;
}
