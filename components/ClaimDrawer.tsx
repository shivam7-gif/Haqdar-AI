"use client";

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
import { ClaimGuide, MatchedBenefit } from "@/lib/types";

interface ClaimDrawerProps {
  benefit: MatchedBenefit | null;
  guide: ClaimGuide | null;
  loading: boolean;
  onClose: () => void;
  onReplayAudio: () => void;
}

export function ClaimDrawer({
  benefit,
  guide,
  loading,
  onClose,
  onReplayAudio,
}: ClaimDrawerProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!benefit) return null;

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const waUrl = guide
    ? `https://wa.me/?text=${encodeURIComponent(guide.whatsapp_text)}`
    : "#";

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="relative h-full w-full max-w-lg overflow-y-auto border-l border-white/10 bg-[#101219] p-5 sm:p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <span className="inline-flex items-center rounded-full bg-[#F5B841]/15 px-2.5 py-0.5 text-xs font-semibold text-[#F5B841]">
              #{benefit.display_number} •{" "}
              {benefit.category === "govt" ? "Sarkari Haq" : "Private Perk"}
            </span>
            <h2 className="mt-2 text-xl font-extrabold text-white">
              {benefit.name}
            </h2>
            <p className="text-sm font-semibold text-[#F5B841]">
              Est. ₹{benefit.est_value_inr.toLocaleString("en-IN")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close claim panel"
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-zinc-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#F5B841] border-t-transparent" />
            <p className="mt-4 text-sm text-zinc-400">
              Aapke liye 3-step claim guide taiyaar ho rahi hai...
            </p>
          </div>
        ) : guide ? (
          <div className="mt-5 space-y-6">
            {/* 3-Step Guide */}
            <section>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">
                  3-Step Claim Guide
                </h3>
                <button
                  type="button"
                  onClick={onReplayAudio}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-[#F5B841] hover:bg-white/10"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Sunein
                </button>
              </div>
              <ol className="mt-3 space-y-2.5">
                {guide.steps.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/30 p-3 text-sm text-zinc-200"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F5B841] text-xs font-bold text-[#090A0F]">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Documents Checklist */}
            <section>
              <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">
                Documents Checklist
              </h3>
              <ul className="mt-2.5 space-y-1.5">
                {guide.documents_checklist.map((doc) => (
                  <li
                    key={doc}
                    className="flex items-center gap-2 text-sm text-zinc-300"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F5B841]" />
                    {doc}
                  </li>
                ))}
              </ul>
            </section>

            {/* WhatsApp Checklist */}
            <section className="rounded-2xl border border-emerald-500/20 bg-emerald-950/20 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-emerald-300">
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Checklist
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyText("wa", guide.whatsapp_text)}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/20"
                  >
                    {copiedKey === "wa" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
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
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1 text-xs font-bold text-[#090A0F] hover:bg-emerald-400"
                  >
                    Share
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
              <pre className="mt-3 whitespace-pre-wrap font-sans text-xs leading-relaxed text-zinc-300">
                {guide.whatsapp_text}
              </pre>
            </section>

            {/* HR Email (Private perks only) */}
            {guide.hr_email && benefit.category === "private" && (
              <section className="rounded-2xl border border-[#F5B841]/25 bg-[#F5B841]/5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#F5B841]">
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
                    className="inline-flex items-center gap-1 rounded-lg bg-[#F5B841] px-2.5 py-1 text-xs font-bold text-[#090A0F] hover:bg-[#ffc759]"
                  >
                    {copiedKey === "hr" ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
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
                <p className="mt-2 text-xs font-semibold text-white">
                  Subject: {guide.hr_email.subject}
                </p>
                <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-zinc-300">
                  {guide.hr_email.body}
                </pre>
              </section>
            )}

            {/* Official link */}
            {benefit.source_url !== "TODO_VERIFY" && (
              <a
                href={benefit.source_url}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-semibold text-zinc-200 hover:bg-white/10"
              >
                Official Portal Dekhein
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
