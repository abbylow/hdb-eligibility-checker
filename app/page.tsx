"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  EligibilityRequest,
  ApplicantType,
  CitizenshipStatus,
  MaritalStatus,
  FlatType,
  PurchaseType,
  HDBOwnershipHistory,
  LivingArrangement,
} from "@/lib/types";

const STEPS = [
  "Applicant Type",
  "Primary Applicant",
  "Secondary Applicant",
  "Financial",
  "Property History",
  "Flat & Living",
];

const getVisibleSteps = (applicantType: ApplicantType) =>
  applicantType === "single" ? [0, 1, 3, 4, 5] : [0, 1, 2, 3, 4, 5];

interface FormState {
  applicantType: ApplicantType;
  primaryCitizenship: CitizenshipStatus;
  primaryAge: string;
  primaryMarital: MaritalStatus;
  secondaryCitizenship: CitizenshipStatus;
  secondaryAge: string;
  secondaryMarital: MaritalStatus;
  monthlyIncome: string;
  hasChildren: boolean;
  ownsPrivateProperty: boolean;
  disposedWithin30Months: boolean;
  hdbHistory: HDBOwnershipHistory;
  isExtendedFamily: boolean;
  desiredFlatType: FlatType;
  purchasePreference: PurchaseType;
  livingArrangement: LivingArrangement;
  hasReceivedPHG: boolean;
}

const defaultForm: FormState = {
  applicantType: "couple",
  primaryCitizenship: "SC",
  primaryAge: "",
  primaryMarital: "married",
  secondaryCitizenship: "SC",
  secondaryAge: "",
  secondaryMarital: "married",
  monthlyIncome: "",
  hasChildren: false,
  ownsPrivateProperty: false,
  disposedWithin30Months: false,
  hdbHistory: "first-timer",
  isExtendedFamily: false,
  desiredFlatType: "4-room",
  purchasePreference: "bto",
  livingArrangement: "none",
  hasReceivedPHG: false,
};

function StepIndicator({ steps, currentStep }: { steps: string[]; currentStep: number }) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-muted-foreground">
          Step {currentStep + 1} of {steps.length}
        </span>
        <span className="text-sm font-medium text-primary">{steps[currentStep]}</span>
      </div>
      <div className="flex gap-1">
        {steps.map((_, i) => (
          <div
            key={i}
            className={`h-2 flex-1 rounded-full transition-colors ${
              i <= currentStep ? "bg-primary" : "bg-muted"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function RadioCard({
  selected,
  onClick,
  title,
  description,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
        selected
          ? "border-primary bg-primary/5"
          : "border-border bg-background hover:border-primary/40"
      }`}
    >
      <div className="font-medium text-sm">{title}</div>
      <div className="text-xs text-muted-foreground mt-1">{description}</div>
    </button>
  );
}

function YesNoToggle({
  value,
  onChange,
  label,
  description,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onChange(true)}
          className={`flex-1 py-2 rounded-md text-sm font-medium border-2 transition-colors ${
            value
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-background hover:border-primary/40"
          }`}
        >
          Yes
        </button>
        <button
          type="button"
          onClick={() => onChange(false)}
          className={`flex-1 py-2 rounded-md text-sm font-medium border-2 transition-colors ${
            !value
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-background hover:border-primary/40"
          }`}
        >
          No
        </button>
      </div>
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(defaultForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const visibleSteps = getVisibleSteps(form.applicantType);
  const currentStepIndex = visibleSteps[step];
  const stepLabels = visibleSteps.map((i) => STEPS[i]);
  const totalSteps = visibleSteps.length;
  const isLastStep = step === totalSteps - 1;

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validateCurrentStep(): boolean {
    const newErrors: Partial<Record<keyof FormState, string>> = {};
    if (currentStepIndex === 1) {
      const age = Number(form.primaryAge);
      if (!form.primaryAge || isNaN(age) || age < 16 || age > 100) {
        newErrors.primaryAge = "Please enter a valid age (16–100).";
      }
    }
    if (currentStepIndex === 2) {
      const age = Number(form.secondaryAge);
      if (!form.secondaryAge || isNaN(age) || age < 16 || age > 100) {
        newErrors.secondaryAge = "Please enter a valid age (16–100).";
      }
    }
    if (currentStepIndex === 3) {
      const income = Number(form.monthlyIncome);
      if (!form.monthlyIncome || isNaN(income) || income < 0) {
        newErrors.monthlyIncome = "Please enter a valid monthly income (0 or above).";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleNext() {
    if (!validateCurrentStep()) return;
    setStep((s) => s + 1);
  }

  function handleBack() {
    setStep((s) => s - 1);
  }

  async function handleSubmit() {
    if (!validateCurrentStep()) return;
    setLoading(true);
    setSubmitError(null);

    const payload: EligibilityRequest = {
      applicantType: form.applicantType,
      primaryApplicant: {
        citizenship: form.primaryCitizenship,
        age: Number(form.primaryAge),
        maritalStatus: form.primaryMarital,
      },
      secondaryApplicant:
        form.applicantType !== "single"
          ? {
              citizenship: form.secondaryCitizenship,
              age: Number(form.secondaryAge),
              maritalStatus: form.secondaryMarital,
            }
          : undefined,
      monthlyHouseholdIncome: Number(form.monthlyIncome),
      ownsPrivateProperty: form.ownsPrivateProperty,
      disposedPrivatePropertyWithin30Months: form.disposedWithin30Months,
      hdbOwnershipHistory: form.hdbHistory,
      desiredFlatType: form.desiredFlatType,
      purchasePreference: form.purchasePreference,
      hasChildren: form.hasChildren,
      isExtendedFamily: form.isExtendedFamily,
      livingArrangement: form.livingArrangement,
      hasReceivedPHG: form.hasReceivedPHG,
    };

    try {
      const res = await fetch("/api/check-eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      sessionStorage.setItem("hdb-result", JSON.stringify(data));
      router.push("/results");
    } catch {
      setSubmitError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground tracking-tight font-[family-name:var(--font-display)]">HDB Eligibility Checker</h1>
          <p className="text-muted-foreground mt-2">
            Find out if you qualify to buy an HDB flat and what grants you may receive.
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="pb-2">
            <StepIndicator steps={stepLabels} currentStep={step} />
            <CardTitle className="text-xl">{STEPS[currentStepIndex]}</CardTitle>
            <CardDescription>
              {currentStepIndex === 0 && "Who is applying for this flat?"}
              {currentStepIndex === 1 && "Tell us about the primary applicant."}
              {currentStepIndex === 2 && "Tell us about the co-applicant or spouse."}
              {currentStepIndex === 3 && "Provide your household income details."}
              {currentStepIndex === 4 && "Tell us about your property history."}
              {currentStepIndex === 5 && "Flat type, purchase preference, and living plans."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 pt-4">
            {/* Step 0: Applicant Type */}
            {currentStepIndex === 0 && (
              <div className="space-y-3">
                <RadioCard
                  selected={form.applicantType === "single"}
                  onClick={() => set("applicantType", "single")}
                  title="Single Applicant"
                  description="Applying alone under the Singles scheme (age 35+)"
                />
                <RadioCard
                  selected={form.applicantType === "couple"}
                  onClick={() => set("applicantType", "couple")}
                  title="Couple"
                  description="Married couple, engaged couple, or two co-applicants"
                />
                <RadioCard
                  selected={form.applicantType === "family"}
                  onClick={() => set("applicantType", "family")}
                  title="Family"
                  description="Parent and child, orphaned siblings, or family with dependants"
                />
              </div>
            )}

            {/* Step 1: Primary Applicant */}
            {currentStepIndex === 1 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="primaryCitizenship">Citizenship Status</Label>
                  <Select
                    value={form.primaryCitizenship}
                    onValueChange={(v) => set("primaryCitizenship", v as CitizenshipStatus)}
                  >
                    <SelectTrigger id="primaryCitizenship">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SC">Singapore Citizen (SC)</SelectItem>
                      <SelectItem value="PR">Permanent Resident (PR)</SelectItem>
                      <SelectItem value="Foreigner">Foreigner</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="primaryAge">Age</Label>
                  <Input
                    id="primaryAge"
                    type="number"
                    placeholder="e.g. 30"
                    value={form.primaryAge}
                    onChange={(e) => set("primaryAge", e.target.value)}
                    min={16}
                    max={100}
                  />
                  {errors.primaryAge && <p className="text-xs text-destructive">{errors.primaryAge}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="primaryMarital">Marital Status</Label>
                  <Select
                    value={form.primaryMarital}
                    onValueChange={(v) => set("primaryMarital", v as MaritalStatus)}
                  >
                    <SelectTrigger id="primaryMarital">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single">Single</SelectItem>
                      <SelectItem value="married">Married</SelectItem>
                      <SelectItem value="engaged">Engaged</SelectItem>
                      <SelectItem value="divorced">Divorced</SelectItem>
                      <SelectItem value="widowed">Widowed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* Step 2: Secondary Applicant */}
            {currentStepIndex === 2 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="secondaryCitizenship">Citizenship Status</Label>
                  <Select
                    value={form.secondaryCitizenship}
                    onValueChange={(v) => set("secondaryCitizenship", v as CitizenshipStatus)}
                  >
                    <SelectTrigger id="secondaryCitizenship">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SC">Singapore Citizen (SC)</SelectItem>
                      <SelectItem value="PR">Permanent Resident (PR)</SelectItem>
                      <SelectItem value="Foreigner">Foreigner</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondaryAge">Age</Label>
                  <Input
                    id="secondaryAge"
                    type="number"
                    placeholder="e.g. 28"
                    value={form.secondaryAge}
                    onChange={(e) => set("secondaryAge", e.target.value)}
                    min={16}
                    max={100}
                  />
                  {errors.secondaryAge && <p className="text-xs text-destructive">{errors.secondaryAge}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondaryMarital">Marital Status</Label>
                  <Select
                    value={form.secondaryMarital}
                    onValueChange={(v) => set("secondaryMarital", v as MaritalStatus)}
                  >
                    <SelectTrigger id="secondaryMarital">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single">Single</SelectItem>
                      <SelectItem value="married">Married</SelectItem>
                      <SelectItem value="engaged">Engaged</SelectItem>
                      <SelectItem value="divorced">Divorced</SelectItem>
                      <SelectItem value="widowed">Widowed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* Step 3: Financial */}
            {currentStepIndex === 3 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="monthlyIncome">Monthly Household Income (SGD)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                    <Input
                      id="monthlyIncome"
                      type="number"
                      placeholder="e.g. 5000"
                      value={form.monthlyIncome}
                      onChange={(e) => set("monthlyIncome", e.target.value)}
                      className="pl-7"
                      min={0}
                    />
                  </div>
                  {errors.monthlyIncome && <p className="text-xs text-destructive">{errors.monthlyIncome}</p>}
                  <p className="text-xs text-muted-foreground">
                    Total gross monthly income of all applicants combined.
                  </p>
                </div>
                <YesNoToggle
                  label="Do you have dependent children?"
                  value={form.hasChildren}
                  onChange={(v) => set("hasChildren", v)}
                />
                {form.applicantType === "family" && (
                  <YesNoToggle
                    label="Is this a multi-generational (extended family) application?"
                    description="E.g. buying with parents and children together. Extended families have a higher income ceiling ($21,000) for resale."
                    value={form.isExtendedFamily}
                    onChange={(v) => set("isExtendedFamily", v)}
                  />
                )}
              </div>
            )}

            {/* Step 4: Property History */}
            {currentStepIndex === 4 && (
              <div className="space-y-4">
                <YesNoToggle
                  label="Do you currently own any private residential property?"
                  value={form.ownsPrivateProperty}
                  onChange={(v) => set("ownsPrivateProperty", v)}
                />
                <YesNoToggle
                  label="Have you disposed of a private property within the last 30 months?"
                  value={form.disposedWithin30Months}
                  onChange={(v) => set("disposedWithin30Months", v)}
                />
                <div className="space-y-2">
                  <Label>HDB Flat Ownership History</Label>
                  <div className="space-y-2">
                    <RadioCard
                      selected={form.hdbHistory === "first-timer"}
                      onClick={() => set("hdbHistory", "first-timer")}
                      title="First-timer"
                      description="Have never owned, sold, or transferred ownership of an HDB flat"
                    />
                    <RadioCard
                      selected={form.hdbHistory === "second-timer"}
                      onClick={() => set("hdbHistory", "second-timer")}
                      title="Second-timer"
                      description="Have previously owned an HDB flat"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Flat & Living */}
            {currentStepIndex === 5 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="flatType">Desired Flat Type</Label>
                  <Select
                    value={form.desiredFlatType}
                    onValueChange={(v) => set("desiredFlatType", v as FlatType)}
                  >
                    <SelectTrigger id="flatType">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2-room">2-Room Flexi</SelectItem>
                      <SelectItem value="3-room">3-Room</SelectItem>
                      <SelectItem value="4-room">4-Room</SelectItem>
                      <SelectItem value="5-room">5-Room</SelectItem>
                      <SelectItem value="executive">Executive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Purchase Type</Label>
                  <div className="space-y-2">
                    <RadioCard
                      selected={form.purchasePreference === "bto"}
                      onClick={() => set("purchasePreference", "bto")}
                      title="BTO (Build-To-Order)"
                      description="New flat purchased directly from HDB"
                    />
                    <RadioCard
                      selected={form.purchasePreference === "resale"}
                      onClick={() => set("purchasePreference", "resale")}
                      title="Resale HDB"
                      description="Existing flat purchased from the open market"
                    />
                    <RadioCard
                      selected={form.purchasePreference === "either"}
                      onClick={() => set("purchasePreference", "either")}
                      title="Either / Not decided"
                      description="Check eligibility for both BTO and resale"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Proximity to parents / child</Label>
                  <p className="text-xs text-muted-foreground">
                    Affects the Proximity Housing Grant (PHG) — up to $30,000.
                  </p>
                  <div className="space-y-2">
                    <RadioCard
                      selected={form.livingArrangement === "with-parents"}
                      onClick={() => set("livingArrangement", "with-parents")}
                      title="Living with parents / child"
                      description="Moving into the same flat as your parents or child"
                    />
                    <RadioCard
                      selected={form.livingArrangement === "near-parents"}
                      onClick={() => set("livingArrangement", "near-parents")}
                      title="Living within 4km of parents / child"
                      description="Your new flat will be within 4km of your parents' or child's home"
                    />
                    <RadioCard
                      selected={form.livingArrangement === "none"}
                      onClick={() => set("livingArrangement", "none")}
                      title="Not applicable"
                      description="Not buying near or with parents / child"
                    />
                  </div>
                </div>

                {form.livingArrangement !== "none" && (
                  <YesNoToggle
                    label="Have you previously received the Proximity Housing Grant?"
                    value={form.hasReceivedPHG}
                    onChange={(v) => set("hasReceivedPHG", v)}
                  />
                )}
              </div>
            )}

            {submitError && (
              <p className="text-sm text-destructive text-center">{submitError}</p>
            )}

            <div className="flex gap-3 pt-4">
              {step > 0 && (
                <Button variant="outline" onClick={handleBack} className="flex-1">
                  Back
                </Button>
              )}
              {!isLastStep ? (
                <Button onClick={handleNext} className="flex-1">
                  Next
                </Button>
              ) : (
                <Button onClick={handleSubmit} disabled={loading} className="flex-1">
                  {loading ? "Checking..." : "Check Eligibility"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-4">
          For reference only. Always verify with the{" "}
          <a
            href="https://www.hdb.gov.sg"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground"
          >
            official HDB website
          </a>
          .
        </p>
      </div>
    </main>
  );
}
