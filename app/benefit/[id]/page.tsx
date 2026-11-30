"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  HelpCircle,
  Mail,
  MessageCircle,
  Play,
  Volume2,
  XCircle,
} from "lucide-react";
import benefitsData from "@/data/benefits.json";
import { AppShell } from "@/components/app/AppShell";
import { CardSkeleton } from "@/components/Skeletons";
import { matchBenefits } from "@/lib/matcher";
import { routes } from "@/lib/routes";
import { getProfileCacheKey, useHaqDaarStore } from "@/lib/store";
import { Benefit, ClaimGuide, EMPTY_PROFILE } from "@/lib/types";
import { speakText } from "@/lib/voice/tts";

const allBenefits = benefitsData as Benefit[];

export default function BenefitDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const {
    profile,
    claims,
    docProgress,
    claimCache,
    ttsSpeed,
    toggleDoc,
    upsertClaimStatus,
    cacheClaimGuide,
    addToast,
  } = useHaqDaarStore();

  const benefitIndex = allBenefits.findIndex((b) => b.id === id);
  const benefit = benefitIndex >= 0 ? allBenefits[benefitIndex] : null;
  const prevBenefit = benefitIndex > 0 ? allBenefits[benefitIndex - 1] : null;
  const nextBenefit =
    benefitIndex >= 0 && benefitIndex < allBenefits.length - 1
      ? allBenefits[benefitIndex + 1]
      : null;

  const [guide, setGuide] = useState<ClaimGuide | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [fromRadar, setFromRadar] = useState(false);

  useEffect(() => {
    try {
      const ref = sessionStorage.getItem("haqdaar:benefitReferrer");
      setFromRadar(ref === "/app");
    } catch {
      setFromRadar(false);
    }
  }, [id]);

  const activeProfile = profile ?? EMPTY_PROFILE;
  const cacheKey = benefit ? getProfileCacheKey(benefit.id, profile) : "";

  const ruleBreakdown = useMemo(() => {
    if (!benefit) return [];
    const summary = matchBenefits(activeProfile);
    const matched = summary.matched.find((b) => b.id === benefit.id);
    const maybe = summary.maybe.find((b) => b.id === benefit.id);

    return benefit.rules.map((rule) => {
      const val = (activeProfile as Record<string, unknown>)[rule.field];
      if (matched) {
        return { rule, state: "pass" as const, actual: val };
      }
      if (maybe && maybe.unknown_fields.includes(rule.field)) {
        return { rule, state: "unknown" as const, actual: val };
      }
      if (
        val === null ||
        val === undefined ||
        (Array.isArray(val) && val.length === 0)
      ) {
        return { rule, state: "unknown" as const, actual: val };
      }
      return {
        rule,
        state: maybe ? ("pass" as const) : ("fail" as const),
        actual: val,
      };
    });
  }, [activeProfile, benefit]);

  const matchStatus = useMemo(() => {
    if (!benefit) return "unmatched";
    const summary = matchBenefits(activeProfile);
    if (summary.matched.some((b) => b.id === benefit.id)) return "matched";
    if (summary.maybe.some((b) => b.id === benefit.id)) return "maybe";
    return "unmatched";
  }, [activeProfile, benefit]);

  useEffect(() => {
    if (!benefit) return;
    const cached = claimCache[cacheKey];
    if (cached) {
      setGuide(cached);
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetch("/api/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ benefit, profile: activeProfile }),
    })
      .then((res) => res.json())
      .then((data: { guide?: ClaimGuide; fallback?: boolean }) => {
        if (cancelled) return;
        if (data.guide) {
          setGuide(data.guide);
          cacheClaimGuide(cacheKey, data.guide);
        }
        if (data.fallback) {
          addToast("Using demo claim guide fallback.", "warning");
        }
      })
      .catch(() => {
        if (!cancelled) addToast("Failed to load claim guide.", "error");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeProfile, addToast, benefit, cacheClaimGuide, cacheKey, claimCache]);

  if (!benefit) {
    return (
      <AppShell>
        <div className="mx-auto max-w-4xl px-4 py-16 text-center">
          <h1 className="font-display text-4xl uppercase text-[#111015]">
            Benefit not found
          </h1>
          <Link
            href={routes.explore()}
            className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-[#111015] bg-[#BEFF00] px-5 py-2.5 text-sm font-extrabold text-[#111015]"
          >
            Explore All Benefits
          </Link>
        </div>
      </AppShell>
    );
  }

  const checkedDocs = docProgress[benefit.id] ?? [];
  const existingClaim = claims.find((c) => c.benefitId === benefit.id);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      addToast("Copied!", "success");
      setTimeout(() => setCopied(null), 1500);
    } catch {
      addToast("Copy failed", "error");
    }
  };

  return (
    <AppShell>
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:py-8">
        {/* Breadcrumb + Prev/Next */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={fromRadar ? routes.app() : routes.explore()}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111015] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#111015] shadow-[3px_3px_0_#111015]"
          >
            <ArrowLeft className="h-4 w-4" />
            {fromRadar ? "Radar" : "Explore"}
          </Link>

          <div className="flex items-center gap-2">
            {prevBenefit && (
              <Link
                href={routes.benefit(prevBenefit.id)}
                className="inline-flex items-center gap-1 rounded-full border-2 border-[#111015] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#111015] hover:bg-[#BEFF00]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Prev
              </Link>
            )}
            {nextBenefit && (
              <Link
                href={routes.benefit(nextBenefit.id)}
                className="inline-flex items-center gap-1 rounded-full border-2 border-[#111015] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#111015] hover:bg-[#BEFF00]"
              >
                Next
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>

      {/* Header Card */}
      <section className="rounded-3xl border-[3px] border-brand-navy bg-white p-6 text-brand-navy shadow-[6px_6px_0_#1A1550]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border-2 border-brand-navy bg-brand-cyan px-3 py-0.5 text-xs font-extrabold text-brand-navy">
                {benefit.category === "govt" ? "Sarkari Haq" : "Private Perk"}
              </span>
              {matchStatus === "matched" && (
                <span className="inline-flex items-center gap-1 rounded-full border-2 border-brand-navy bg-brand-lime px-2.5 py-0.5 text-xs font-extrabold text-brand-navy">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Matched
                </span>
              )}
              {matchStatus === "maybe" && (
                <span className="inline-flex items-center gap-1 rounded-full border-2 border-brand-navy bg-brand-pink px-2.5 py-0.5 text-xs font-extrabold text-brand-navy">
                  <HelpCircle className="h-3.5 w-3.5" />
                  Check karein
                </span>
              )}
            </div>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl uppercase tracking-tight text-brand-navy">
              {benefit.name}
            </h1>
            <p className="mt-2 text-sm font-medium text-brand-navy/80">
              {benefit.short_desc}
            </p>
          </div>

          <div className="shrink-0 sm:text-right">
            <div className="font-display text-4xl sm:text-5xl text-brand-indigo">
              ₹{benefit.est_value_inr.toLocaleString("en-IN")}
            </div>
            <p className="mt-1 max-w-xs text-xs font-semibold text-brand-navy/70">
              {benefit.value_note}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t-2 border-brand-navy/15 pt-4">
          <button
            type="button"
            onClick={() => {
              upsertClaimStatus(benefit, existingClaim?.status ?? "Started");
              addToast(
                existingClaim
                  ? `Already tracked (${existingClaim.status})`
                  : `"${benefit.name}" added to My Claims!`,
                "success",
                { label: "My Claims dekho", href: routes.claims }
              );
            }}
            className="inline-flex items-center gap-2 rounded-full border-2 border-brand-navy bg-brand-lime px-5 py-2 text-sm font-extrabold text-brand-navy shadow-[3px_3px_0_#1A1550] hover:-translate-y-0.5 transition"
          >
            <Play className="h-4 w-4" />
            {existingClaim ? `Tracked: ${existingClaim.status}` : "Start claim"}
          </button>

          {benefit.source_url !== "TODO_VERIFY" ? (
            <a
              href={benefit.source_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-brand-navy bg-brand-offwhite px-4 py-2 text-sm font-bold text-brand-navy hover:bg-brand-cyan"
            >
              Verify on official portal
              <ExternalLink className="h-4 w-4" />
            </a>
          ) : (
            <span className="rounded-full border-2 border-brand-navy bg-brand-pink px-3 py-1.5 text-xs font-bold text-brand-navy">
              Source: TODO_VERIFY (Check with HR / Bank)
            </span>
          )}

          <span className="ml-auto text-xs font-bold text-brand-navy/60">
            Last verified: {benefit.last_verified ?? "Pending verification"}
          </span>
        </div>
      </section>

      {/* Why You Match */}
      <section className="rounded-3xl border-[3px] border-brand-navy bg-white p-5 text-brand-navy shadow-[6px_6px_0_#1A1550]">
        <h2 className="font-display text-xl uppercase tracking-wide text-brand-navy">
          Why You Match (Rule Breakdown)
        </h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {ruleBreakdown.map(({ rule, state, actual }, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between rounded-2xl border-2 border-brand-navy/20 bg-brand-offwhite px-3.5 py-2.5 text-xs"
            >
              <div>
                <span className="font-extrabold text-brand-navy">
                  {rule.field.replace(/_/g, " ")}
                </span>{" "}
                <span className="text-brand-navy/70">
                  ({rule.op} {JSON.stringify(rule.value)})
                </span>
                <div className="text-[11px] font-semibold text-brand-navy/60">
                  Your profile:{" "}
                  {actual === null || actual === undefined
                    ? "unknown"
                    : JSON.stringify(actual)}
                </div>
              </div>
              {state === "pass" ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              ) : state === "unknown" ? (
                <HelpCircle className="h-5 w-5 shrink-0 text-brand-orange" />
              ) : (
                <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Documents Checklist + 3-Step Guide */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-3xl border-[3px] border-brand-navy bg-white p-5 text-brand-navy shadow-[6px_6px_0_#1A1550]">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl uppercase tracking-wide text-brand-navy">
              Documents Checklist
            </h2>
            <span className="rounded-full border-2 border-brand-navy bg-brand-lime px-2.5 py-0.5 text-xs font-extrabold text-brand-navy">
              {checkedDocs.length}/{benefit.documents.length} ready
            </span>
          </div>
          <div className="mt-3 space-y-2">
            {benefit.documents.map((doc) => {
              const isChecked = checkedDocs.includes(doc);
              return (
                <label
                  key={doc}
                  className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-brand-navy/20 bg-brand-offwhite p-3 text-sm font-semibold text-brand-navy hover:border-brand-navy"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleDoc(benefit.id, doc)}
                    className="h-4 w-4 accent-brand-navy"
                  />
                  <span className={isChecked ? "line-through opacity-50" : ""}>
                    {doc}
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl border-[3px] border-brand-navy bg-white p-5 text-brand-navy shadow-[6px_6px_0_#1A1550]">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl uppercase tracking-wide text-brand-navy">
              3-Step Claim Guide
            </h2>
            {guide && (
              <button
                type="button"
                onClick={() =>
                  speakText(
                    guide.steps.map((s, i) => `Step ${i + 1}: ${s}`).join(" "),
                    { lang: "hi-IN", rate: ttsSpeed }
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-brand-navy bg-brand-cyan px-3 py-1 text-xs font-extrabold text-brand-navy hover:bg-brand-lime"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Read aloud
              </button>
            )}
          </div>

          {loading ? (
            <div className="mt-4">
              <CardSkeleton />
            </div>
          ) : guide ? (
            <ol className="mt-3 space-y-2.5">
              {guide.steps.map((step, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 rounded-2xl border-2 border-brand-navy/20 bg-brand-offwhite p-3 text-sm font-semibold text-brand-navy"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-brand-navy bg-brand-lime text-xs font-black text-brand-navy">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          ) : null}
        </section>
      </div>

      {/* Drafts */}
      {guide && (
        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-3xl border-[3px] border-brand-navy bg-brand-lime p-5 text-brand-navy shadow-[6px_6px_0_#1A1550]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-1.5 font-display text-xl uppercase text-brand-navy">
                <MessageCircle className="h-5 w-5" />
                WhatsApp Draft
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyText("wa", guide.whatsapp_text)}
                  className="inline-flex items-center gap-1 rounded-full border-2 border-brand-navy bg-white px-3 py-1 text-xs font-bold text-brand-navy"
                >
                  {copied === "wa" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copy
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    guide.whatsapp_text
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border-2 border-brand-navy bg-brand-navy px-3 py-1 text-xs font-bold text-white"
                >
                  Share
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
            <pre className="mt-3 whitespace-pre-wrap font-body text-xs font-medium text-brand-navy leading-relaxed">
              {guide.whatsapp_text}
            </pre>
          </section>

          {guide.hr_email && benefit.category === "private" && (
            <section className="rounded-3xl border-[3px] border-brand-navy bg-brand-pink p-5 text-brand-navy shadow-[6px_6px_0_#1A1550]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-1.5 font-display text-xl uppercase text-brand-navy">
                  <Mail className="h-5 w-5" />
                  HR Email Draft
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        "hr",
                        `Subject: ${guide.hr_email!.subject}\n\n${guide.hr_email!.body}`
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-full border-2 border-brand-navy bg-white px-3 py-1 text-xs font-bold text-brand-navy"
                  >
                    {copied === "hr" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    Copy
                  </button>
                  <a
                    href={`mailto:?subject=${encodeURIComponent(
                      guide.hr_email.subject
                    )}&body=${encodeURIComponent(guide.hr_email.body)}`}
                    className="inline-flex items-center gap-1 rounded-full border-2 border-brand-navy bg-brand-navy px-3 py-1 text-xs font-bold text-white"
                  >
                    Open in mail
                  </a>
                </div>
              </div>
              <p className="mt-2 text-xs font-extrabold text-brand-navy">
                Subject: {guide.hr_email.subject}
              </p>
              <pre className="mt-2 whitespace-pre-wrap font-body text-xs font-medium text-brand-navy leading-relaxed">
                {guide.hr_email.body}
              </pre>
            </section>
          )}
        </div>
      )}
      </main>
    </AppShell>
  );
}
