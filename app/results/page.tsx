"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Info,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { EligibilityResponse, SchemeResult, GrantResult } from "@/lib/types";

// ─── Skeleton ────────────────────────────────────────────────────────────────

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-muted ${className ?? ""}`} />;
}

function ResultsSkeleton() {
  return (
    <main className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <Skeleton className="h-9 w-64 mx-auto" />
          <Skeleton className="h-4 w-48 mx-auto" />
        </div>
        <Card>
          <CardContent className="pt-6 space-y-3">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><Skeleton className="h-6 w-48" /></CardHeader>
          <CardContent className="space-y-3">
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><Skeleton className="h-6 w-40" /></CardHeader>
          <CardContent className="space-y-2">
            {[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

// ─── Scheme Card ─────────────────────────────────────────────────────────────

function SchemeCard({ scheme }: { scheme: SchemeResult }) {
  const [expanded, setExpanded] = useState(!scheme.eligible);

  return (
    <div
      className={`rounded-lg border-2 p-4 ${
        scheme.eligible
          ? "border-green-200 bg-green-50"
          : "border-red-200 bg-red-50"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {scheme.eligible ? (
            <CheckCircle className="h-5 w-5 text-green-600 shrink-0" />
          ) : (
            <XCircle className="h-5 w-5 text-red-500 shrink-0" />
          )}
          <div>
            <div className="font-semibold text-sm text-foreground">{scheme.scheme}</div>
            <Badge variant={scheme.eligible ? "success" : "destructive"} className="mt-1">
              {scheme.eligible ? "Eligible" : "Not Eligible"}
            </Badge>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="p-1 rounded hover:bg-black/5 transition-colors"
          aria-label="Toggle details"
        >
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-3 space-y-2">
          {scheme.disqualifiers.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-red-700 mb-1">Why not eligible:</div>
              <ul className="space-y-1">
                {scheme.disqualifiers.map((d, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-red-700">
                    <AlertCircle className="h-3 w-3 mt-0.5 shrink-0" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {scheme.eligible && scheme.reasons.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-green-700 mb-1">Requirements met:</div>
              <ul className="space-y-1">
                {scheme.reasons.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-green-700">
                    <CheckCircle className="h-3 w-3 mt-0.5 shrink-0" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {scheme.notes.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-blue-700 mb-1">Notes:</div>
              <ul className="space-y-1">
                {scheme.notes.map((n, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-blue-700">
                    <Info className="h-3 w-3 mt-0.5 shrink-0" />
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Grant Row ───────────────────────────────────────────────────────────────

const APPLICABLE_LABELS: Record<string, string> = {
  bto: "BTO only",
  resale: "Resale only",
  both: "BTO & Resale",
};

function GrantRow({ grant }: { grant: GrantResult }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <tr
        className={`border-b transition-colors cursor-pointer hover:bg-muted/30 ${
          grant.eligible ? "bg-green-50/70" : ""
        }`}
        onClick={() => setExpanded((e) => !e)}
      >
        <td className="py-3 px-4">
          <div className="flex items-center gap-2">
            {grant.eligible ? (
              <CheckCircle className="h-4 w-4 text-green-600 shrink-0" />
            ) : (
              <XCircle className="h-4 w-4 text-muted-foreground shrink-0" />
            )}
            <div>
              <span className="font-medium text-sm">{grant.shortName}</span>
              <div className="text-xs text-muted-foreground">
                {APPLICABLE_LABELS[grant.applicableTo]}
              </div>
            </div>
          </div>
        </td>
        <td className="py-3 px-4 text-sm text-muted-foreground">
          Up to ${grant.maxAmount.toLocaleString()}
        </td>
        <td className="py-3 px-4 text-sm font-semibold">
          {grant.eligible ? (
            <span className="text-green-700">${grant.estimatedAmount.toLocaleString()}</span>
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </td>
        <td className="py-3 px-4">
          <Badge variant={grant.eligible ? "success" : "secondary"}>
            {grant.eligible ? "Eligible" : "Not eligible"}
          </Badge>
        </td>
        <td className="py-3 px-4 text-muted-foreground">
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </td>
      </tr>
      {expanded && (
        <tr className="border-b bg-muted/20">
          <td colSpan={5} className="py-3 px-4">
            <div className="text-xs space-y-2">
              <p className="text-muted-foreground">{grant.reason}</p>
              {grant.conditions.length > 0 && (
                <div>
                  <span className="font-semibold">Conditions: </span>
                  <span className="text-muted-foreground">{grant.conditions.join(" • ")}</span>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ResultsPage() {
  const router = useRouter();
  const [result, setResult] = useState<EligibilityResponse | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("hdb-result");
    if (!stored) {
      router.replace("/");
      return;
    }
    try {
      setResult(JSON.parse(stored));
    } catch {
      setError(true);
    }
  }, [router]);

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-sm">
          <XCircle className="h-12 w-12 text-destructive mx-auto" />
          <h2 className="text-xl font-semibold">Something went wrong</h2>
          <p className="text-muted-foreground text-sm">
            We couldn&apos;t load your results. Please try checking again.
          </p>
          <Button onClick={() => router.push("/")}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Start Over
          </Button>
        </div>
      </main>
    );
  }

  if (!result) return <ResultsSkeleton />;

  const eligibleSchemes = result.schemes.filter((s) => s.eligible);
  const eligibleGrants = result.grants.filter((g) => g.eligible);

  return (
    <main className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground tracking-tight font-[family-name:var(--font-display)]">Your HDB Eligibility Results</h1>
          <p className="text-muted-foreground mt-2 text-sm">Based on the information you provided</p>
        </div>

        {/* Summary */}
        <Card className={`border-2 ${eligibleSchemes.length > 0 ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}`}>
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              {eligibleSchemes.length > 0 ? (
                <CheckCircle className="h-6 w-6 text-green-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="h-6 w-6 text-red-500 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold text-foreground">
                  {eligibleSchemes.length > 0
                    ? `Eligible for ${eligibleSchemes.length} scheme${eligibleSchemes.length > 1 ? "s" : ""}`
                    : "Not currently eligible"}
                </p>
                <p className="text-sm text-muted-foreground mt-1">{result.summary}</p>
              </div>
            </div>
            {result.totalEstimatedGrants > 0 && (
              <>
                <Separator className="my-4" />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Total estimated grants</span>
                  <span className="text-xl font-bold text-green-700">
                    ${result.totalEstimatedGrants.toLocaleString()}
                  </span>
                </div>
                {eligibleGrants.length > 1 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Combined from {eligibleGrants.map((g) => g.shortName).join(", ")}
                  </p>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Scheme Results */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Purchase Scheme Eligibility</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {result.schemes.map((scheme) => (
              <SchemeCard key={scheme.scheme} scheme={scheme} />
            ))}
          </CardContent>
        </Card>

        {/* Grants Table */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">CPF Housing Grants</CardTitle>
            {eligibleGrants.length > 0 ? (
              <p className="text-sm text-muted-foreground">
                You may be eligible for {eligibleGrants.length} grant
                {eligibleGrants.length > 1 ? "s" : ""}. Click a row for details.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                You do not qualify for any CPF housing grants based on the provided information.
              </p>
            )}
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="py-2 px-4 text-xs font-semibold text-muted-foreground">Grant</th>
                    <th className="py-2 px-4 text-xs font-semibold text-muted-foreground">Max</th>
                    <th className="py-2 px-4 text-xs font-semibold text-muted-foreground">Your Estimate</th>
                    <th className="py-2 px-4 text-xs font-semibold text-muted-foreground">Status</th>
                    <th className="py-2 px-4"></th>
                  </tr>
                </thead>
                <tbody>
                  {result.grants.map((grant) => (
                    <GrantRow key={grant.shortName} grant={grant} />
                  ))}
                </tbody>
                {result.totalEstimatedGrants > 0 && (
                  <tfoot>
                    <tr className="border-t bg-muted/30">
                      <td colSpan={2} className="py-3 px-4 text-sm font-semibold">
                        Total Estimated Grants
                      </td>
                      <td className="py-3 px-4 text-sm font-bold text-green-700">
                        ${result.totalEstimatedGrants.toLocaleString()}
                      </td>
                      <td colSpan={2}></td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Disclaimer + CTA */}
        <div className="space-y-3">
          <div className="rounded-lg border border-yellow-300 bg-yellow-50 p-4">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-yellow-600 shrink-0 mt-0.5" />
              <p className="text-xs text-yellow-800">
                These results are for reference only and based on publicly available HDB eligibility
                criteria as of August 2024. Actual eligibility is determined by HDB. Always verify
                with the{" "}
                <a
                  href="https://www.hdb.gov.sg/buying-a-flat/flat-grant-and-loan-eligibility/couples-and-families"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-medium text-yellow-900"
                >
                  official HDB website
                </a>{" "}
                or visit an HDB Branch.
              </p>
            </div>
          </div>

          <Button variant="outline" onClick={() => router.push("/")} className="w-full">
            <RotateCcw className="h-4 w-4 mr-2" />
            Check Again with Different Details
          </Button>
        </div>
      </div>
    </main>
  );
}
