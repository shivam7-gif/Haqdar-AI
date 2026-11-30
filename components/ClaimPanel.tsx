"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  Volume2,
  X,
} from "lucide-react";
import { useHaqDaarStore } from "@/lib/store";
import { ClaimGuide, MatchedBenefit } from "@/lib/types";

interface ClaimPanelProps {
  benefit: MatchedBenefit | null;
  guide: ClaimGuide | null;
  loading: boolean;
  onClose: () => void;
  onReplayAudio: () => void;
}

export function ClaimPanel({
  benefit,
  guide,
  loading,
  onClose,
  onReplayAudio,
}: ClaimPanelProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { addToast, upsertClaimStatus } = useHaqDaarStore();

  if (!benefit) return null;

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      addToast("Copied to clipboard!", "success");
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      addToast("Copy failed", "error");
    }
  };

  const waUrl = guide
    ? `https://wa.me/?text=${encodeURIComponent(guide.whatsapp_text)}`
    : "#";

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-brand-navy/70 backdrop-blur-sm">
      <div className="relative h-full w-full max-w-lg overflow-y-auto border-l-[4px] border-brand-navy bg-brand-offwhite p-5 sm:p-6 text-brand-navy shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b-2 border-brand-navy/15 pb-4">
          <div>
            <span className="inline-flex items-center rounded-full border-2 border-brand-navy bg-brand-lime px-3 py-0.5 text-xs font-extrabold text-brand-navy">
              #{benefit.display_number} •{" "}
              {benefit.category === "govt" ? "Sarkari Haq" : "Private Perk"}
            </span>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl uppercase tracking-tight text-brand-navy">
              {benefit.name}
            </h2>
            <p className="font-display text-xl text-brand-indigo">
              Est. ₹{benefit.est_value_inr.toLocaleString("en-IN")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close claim panel"
            className="rounded-full border-2 border-brand-navy bg-white p-2 text-brand-navy hover:bg-brand-pink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-brand-navy border-t-brand-lime" />
            <p className="mt-4 text-sm font-bold text-brand-navy">
              Aapke liye 3-step claim guide taiyaar ho rahi hai...
            </p>
          </div>
        ) : guide ? (
          <div className="mt-5 space-y-5">
            {/* 3-Step Guide */}
            <section>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg uppercase tracking-wide text-brand-navy">
                  3-Step Claim Guide
                </h3>
                <button
                  type="button"
                  onClick={onReplayAudio}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-brand-navy bg-brand-cyan px-3 py-1 text-xs font-extrabold text-brand-navy hover:bg-brand-lime"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Sunein
                </button>
              </div>
              <ol className="mt-3 space-y-2.5">
                {guide.steps.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-2xl border-2 border-brand-navy bg-white p-3 text-sm font-semibold text-brand-navy shadow-[3px_3px_0_#1A1550]"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-brand-navy bg-brand-lime text-xs font-black text-brand-navy">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Documents Checklist */}
            <section className="rounded-2xl border-2 border-brand-navy bg-white p-4">
              <h3 className="font-display text-base uppercase tracking-wide text-brand-navy">
                Documents Checklist
              </h3>
              <ul className="mt-2 space-y-1.5">
                {guide.documents_checklist.map((doc) => (
                  <li
                    key={doc}
                    className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-brand-navy/85"
                  >
                    <span className="h-2 w-2 rounded-full bg-brand-indigo" />
                    {doc}
                  </li>
                ))}
              </ul>
            </section>

            {/* WhatsApp Checklist */}
            <section className="rounded-2xl border-[3px] border-brand-navy bg-brand-lime p-4 shadow-[4px_4px_0_#1A1550]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-brand-navy">
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Checklist
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyText("wa", guide.whatsapp_text)}
                    className="inline-flex items-center gap-1 rounded-full border-2 border-brand-navy bg-white px-2.5 py-1 text-xs font-bold text-brand-navy"
                  >
                    {copiedKey === "wa" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border-2 border-brand-navy bg-brand-navy px-3 py-1 text-xs font-bold text-white"
                  >
                    Share
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
              <pre className="mt-3 whitespace-pre-wrap font-body text-xs font-medium leading-relaxed text-brand-navy">
                {guide.whatsapp_text}
              </pre>
            </section>

            {/* HR Email (Private perks only) */}
            {guide.hr_email && benefit.category === "private" && (
              <section className="rounded-2xl border-[3px] border-brand-navy bg-brand-pink p-4 shadow-[4px_4px_0_#1A1550]">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-brand-navy">
                    <Mail className="h-4 w-4" />
                    HR Email Draft
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        "hr",
                        `Subject: ${guide.hr_email!.subject}\n\n${guide.hr_email!.body}`
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-full border-2 border-brand-navy bg-white px-2.5 py-1 text-xs font-bold text-brand-navy"
                  >
                    {copiedKey === "hr" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Email
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-2 text-xs font-extrabold text-brand-navy">
                  Subject: {guide.hr_email.subject}
                </p>
                <pre className="mt-2 whitespace-pre-wrap font-body text-xs font-medium leading-relaxed text-brand-navy">
                  {guide.hr_email.body}
                </pre>
              </section>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  upsertClaimStatus(benefit, "Started");
                  addToast(`"${benefit.name}" added to My Claims`, "success");
                }}
                className="rounded-full border-2 border-brand-navy bg-brand-lime py-2.5 text-xs font-extrabold text-brand-navy shadow-[3px_3px_0_#1A1550]"
              >
                Track in My Claims
              </button>
              <Link
                href={`/benefit/${benefit.id}`}
                onClick={onClose}
                className="flex items-center justify-center rounded-full border-2 border-brand-navy bg-white py-2.5 text-xs font-extrabold text-brand-navy shadow-[3px_3px_0_#1A1550]"
              >
                Open Workspace
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
