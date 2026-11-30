"use client";

import Link from "next/link";
import { ArrowRight, ExternalLink, Sparkles, Trash2 } from "lucide-react";
import benefitsData from "@/data/benefits.json";
import { AppShell } from "@/components/app/AppShell";
import { Counter } from "@/components/Counter";
import { PillButton } from "@/components/landing/PillButton";
import { routes } from "@/lib/routes";
import { ClaimStatus, useHaqDaarStore } from "@/lib/store";
import { Benefit } from "@/lib/types";

const COLUMNS: ClaimStatus[] = [
  "Started",
  "Documents ready",
  "Applied",
  "Received",
];

const allBenefits = benefitsData as Benefit[];

export default function ClaimsTrackerPage() {
  const {
    claims,
    docProgress,
    matchSummary,
    upsertClaimStatus,
    deleteClaim,
    addToast,
  } = useHaqDaarStore();

  const claimedInr = claims
    .filter((c) => c.status === "Received")
    .reduce((sum, c) => sum + c.est_value_inr, 0);

  const pendingInr = claims
    .filter((c) => c.status !== "Received")
    .reduce((sum, c) => sum + c.est_value_inr, 0);

  const totalTracked = claimedInr + pendingInr;
  const pct =
    totalTracked > 0 ? Math.round((claimedInr / totalTracked) * 100) : 0;

  const nextBestBenefit = (() => {
    const trackedIds = new Set(claims.map((c) => c.benefitId));
    const candidates = (matchSummary?.matched ?? []).filter(
      (b) => !trackedIds.has(b.id)
    );
    if (candidates.length === 0) return null;
    return [...candidates].sort((a, b) => b.est_value_inr - a.est_value_inr)[0];
  })();

  if (claims.length === 0) {
    return (
      <AppShell>
        <main className="mx-auto max-w-4xl px-4 py-16 text-center">
          <div className="rounded-3xl border-[3px] border-brand-navy bg-white p-10 text-brand-navy shadow-[6px_6px_0_#1A1550]">
            <Sparkles className="mx-auto h-10 w-10 text-brand-indigo" />
            <h1 className="mt-4 font-display text-3xl sm:text-4xl uppercase text-brand-navy">
              Abhi Koi Claim Track Nahi Ho Raha
            </h1>
            <p className="mt-2 text-sm font-medium text-brand-navy/80">
              Voice scan karke apne matched benefits dekhein aur &ldquo;Start
              claim&rdquo; dabakar yahan track karein.
            </p>
            <div className="mt-6 flex justify-center">
              <PillButton href={routes.app()} variant="lime">
                Go to Voice Radar
              </PillButton>
            </div>
          </div>
        </main>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:py-8">
      {/* Top Summary */}
      <section className="grid gap-5 md:grid-cols-3">
        <div className="md:col-span-2 flex flex-col justify-between gap-4 rounded-3xl border-[3px] border-brand-navy bg-brand-lime p-6 text-brand-navy shadow-[6px_6px_0_#1A1550] sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-brand-navy/75">
              My Claims Summary
            </div>
            <div className="mt-2 font-display text-4xl sm:text-5xl text-brand-navy">
              <Counter target={claimedInr} />{" "}
              <span className="font-body text-base font-bold text-brand-navy/80">
                claimed so far
              </span>
            </div>
            <p className="mt-1 text-sm font-bold text-brand-navy/85">
              ₹{pendingInr.toLocaleString("en-IN")} still pending across{" "}
              {claims.filter((c) => c.status !== "Received").length} active
              claims
            </p>
          </div>

          <div className="flex items-center gap-3">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r="32"
                fill="none"
                stroke="rgba(26,21,80,0.18)"
                strokeWidth="8"
              />
              <circle
                cx="40"
                cy="40"
                r="32"
                fill="none"
                stroke="#1A1550"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${(pct / 100) * 201} 201`}
              />
            </svg>
            <div className="font-display text-2xl text-brand-navy">{pct}%</div>
          </div>
        </div>

        {/* Gentle Nudge */}
        <div className="rounded-3xl border-[3px] border-brand-navy bg-brand-pink p-5 text-brand-navy shadow-[6px_6px_0_#1A1550]">
          <div className="text-xs font-extrabold uppercase tracking-wider text-brand-navy/80">
            Next Best Action
          </div>
          {nextBestBenefit ? (
            <>
              <p className="mt-2 font-display text-xl uppercase text-brand-navy">
                {nextBestBenefit.name}
              </p>
              <p className="mt-1 text-xs font-bold text-brand-navy/80">
                Worth ₹{nextBestBenefit.est_value_inr.toLocaleString("en-IN")} —
                abhi tak start nahi kiya.
              </p>
              <Link
                href={routes.benefit(nextBestBenefit.id)}
                className="mt-3 inline-flex items-center gap-1 rounded-full border-2 border-brand-navy bg-white px-3 py-1 text-xs font-extrabold text-brand-navy"
              >
                Start this claim
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          ) : (
            <p className="mt-2 text-xs font-bold text-brand-navy/80">
              Saare matched claims track ho rahe hain! Documents checklist
              complete karke status update karein.
            </p>
          )}
        </div>
      </section>

      {/* Kanban Columns */}
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {COLUMNS.map((col) => {
          const colClaims = claims.filter((c) => c.status === col);
          return (
            <div
              key={col}
              className="rounded-3xl border-[3px] border-brand-navy bg-brand-offwhite p-4 text-brand-navy shadow-[6px_6px_0_#1A1550]"
            >
              <div className="mb-3 flex items-center justify-between border-b-2 border-brand-navy/15 pb-2">
                <h2 className="font-display text-lg uppercase tracking-wide text-brand-navy">
                  {col}
                </h2>
                <span className="rounded-full border-2 border-brand-navy bg-brand-lime px-2.5 py-0.5 text-xs font-extrabold text-brand-navy">
                  {colClaims.length}
                </span>
              </div>

              <div className="space-y-3">
                {colClaims.length === 0 ? (
                  <p className="py-6 text-center text-xs font-bold text-brand-navy/50">
                    No claims here
                  </p>
                ) : (
                  colClaims.map((claim) => {
                    const benefit = allBenefits.find(
                      (b) => b.id === claim.benefitId
                    );
                    const totalDocs = benefit?.documents.length ?? 1;
                    const doneDocs = (docProgress[claim.benefitId] ?? []).length;
                    const docPct = Math.round((doneDocs / totalDocs) * 100);

                    return (
                      <div
                        key={claim.benefitId}
                        className="rounded-2xl border-2 border-brand-navy bg-white p-3.5 space-y-2.5 shadow-[3px_3px_0_#1A1550]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={routes.benefit(claim.benefitId)}
                            className="text-sm font-extrabold text-brand-navy hover:text-brand-indigo"
                          >
                            {claim.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              deleteClaim(claim.benefitId);
                              addToast("Claim removed", "info");
                            }}
                            aria-label="Delete claim"
                            className="text-brand-navy/50 hover:text-brand-orange"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="font-display text-xl text-brand-indigo">
                          ₹{claim.est_value_inr.toLocaleString("en-IN")}
                        </div>

                        <div>
                          <div className="flex justify-between text-[11px] font-bold text-brand-navy/70">
                            <span>Docs</span>
                            <span>
                              {doneDocs}/{totalDocs}
                            </span>
                          </div>
                          <div className="mt-1 h-2 w-full overflow-hidden rounded-full border border-brand-navy bg-brand-offwhite">
                            <div
                              className="h-full bg-brand-lime"
                              style={{ width: `${docPct}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <select
                            value={claim.status}
                            onChange={(e) =>
                              upsertClaimStatus(
                                {
                                  id: claim.benefitId,
                                  name: claim.name,
                                  category: claim.category,
                                  est_value_inr: claim.est_value_inr,
                                },
                                e.target.value as ClaimStatus
                              )
                            }
                            aria-label="Change claim status"
                            className="rounded-full border-2 border-brand-navy bg-brand-offwhite px-2.5 py-1 text-[11px] font-bold text-brand-navy focus:outline-none"
                          >
                            {COLUMNS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>

                          <Link
                            href={routes.benefit(claim.benefitId)}
                            className="inline-flex items-center gap-1 text-[11px] font-extrabold text-brand-indigo hover:underline"
                          >
                            Open
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </section>
      </main>
    </AppShell>
  );
}
