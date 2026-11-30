"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  Volume2,
  X,
} from "lucide-react";
import { CardSkeleton } from "@/components/Skeletons";
import { routes } from "@/lib/routes";
import { useHaqDaarStore } from "@/lib/store";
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
  const [draftTab, setDraftTab] = useState<"whatsapp" | "hr">("whatsapp");
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const { docProgress, toggleDoc, addToast, upsertClaimStatus } =
    useHaqDaarStore();

  useEffect(() => {
    if (!benefit) return;
    setDraftTab("whatsapp");
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
      if (e.key === "Tab" && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [benefit, onClose]);

  if (!benefit) return null;

  const checkedDocs = docProgress[benefit.id] ?? [];
  const docTotal = benefit.documents.length || 1;
  const docPct = Math.round((checkedDocs.length / docTotal) * 100);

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
    <div
      className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end bg-[#111015]/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Claim guide for ${benefit.name}`}
    >
      <div
        ref={drawerRef}
        className="relative max-h-[90vh] md:max-h-none md:h-full w-full md:max-w-lg overflow-y-auto rounded-t-3xl md:rounded-none border-t-[3px] md:border-t-0 md:border-l-[3px] border-[#111015] bg-[#FFF6E5] p-6 text-[#111015] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b-2 border-[#111015]/15 pb-4">
          <div>
            <span className="inline-flex items-center rounded-full border-[1.5px] border-[#111015] bg-[#BEFF00] px-3 py-0.5 text-xs font-bold">
              #{benefit.display_number} •{" "}
              {benefit.category === "govt" ? "Sarkari Haq" : "Private Perk"}
            </span>
            <h2 className="mt-2 font-display text-3xl uppercase tracking-tight">
              {benefit.name}
            </h2>
            <p className="font-display text-xl text-[#111015]">
              ₹{benefit.est_value_inr.toLocaleString("en-IN")}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close claim drawer"
            className="rounded-full border-2 border-[#111015] bg-white p-2 text-[#111015] hover:bg-[#BEFF00] focus:outline-none focus:ring-2 focus:ring-[#111015]"
          >
            <X className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>
        </div>

        {loading ? (
          <div className="mt-6 space-y-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : guide ? (
          <div className="mt-5 space-y-5">
            {/* 3-Step Guide */}
            <section>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg uppercase tracking-wide">
                  3-Step Claim Guide
                </h3>
                <button
                  type="button"
                  onClick={onReplayAudio}
                  className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#111015] bg-white px-3 py-1 text-xs font-bold hover:bg-[#BEFF00]"
                >
                  <Volume2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Sunein
                </button>
              </div>
              <ol className="mt-3 space-y-2.5">
                {guide.steps.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-2xl border-2 border-[#111015] bg-white p-3.5 text-sm font-medium"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#111015] text-xs font-bold text-[#BEFF00]">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Tickable Documents Checklist */}
            <section className="rounded-2xl border-2 border-[#111015] bg-white p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base uppercase tracking-wide">
                  Documents Checklist
                </h3>
                <span className="text-xs font-bold">
                  {checkedDocs.length}/{docTotal} ready
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full border border-[#111015] bg-[#FFF6E5]">
                <div
                  className="h-full bg-[#BEFF00] transition-all"
                  style={{ width: `${docPct}%` }}
                />
              </div>
              <div className="mt-3 space-y-1.5">
                {benefit.documents.map((doc) => {
                  const isChecked = checkedDocs.includes(doc);
                  return (
                    <label
                      key={doc}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-xs sm:text-sm font-medium hover:bg-[#FFF6E5]"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleDoc(benefit.id, doc)}
                        className="h-4 w-4 accent-[#111015]"
                      />
                      <span className={isChecked ? "line-through opacity-50" : ""}>
                        {doc}
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Drafts Tabs */}
            <section className="space-y-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDraftTab("whatsapp")}
                  className={`inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#111015] px-3.5 py-1 text-xs font-bold ${
                    draftTab === "whatsapp" ? "bg-[#BEFF00]" : "bg-white"
                  }`}
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                  WhatsApp
                </button>
                {guide.hr_email && benefit.category === "private" && (
                  <button
                    type="button"
                    onClick={() => setDraftTab("hr")}
                    className={`inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#111015] px-3.5 py-1 text-xs font-bold ${
                      draftTab === "hr" ? "bg-[#FF7AC6]" : "bg-white"
                    }`}
                  >
                    <Mail className="h-3.5 w-3.5" strokeWidth={1.75} />
                    HR Email
                  </button>
                )}
              </div>

              {draftTab === "whatsapp" ? (
                <div className="rounded-2xl border-2 border-[#111015] bg-white p-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => copyText("wa", guide.whatsapp_text)}
                      className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#111015] bg-[#FFF6E5] px-2.5 py-1 text-xs font-bold"
                    >
                      {copiedKey === "wa" ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      Copy
                    </button>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#111015] bg-[#BEFF00] px-3 py-1 text-xs font-bold"
                    >
                      Share
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <pre className="mt-3 whitespace-pre-wrap font-body text-xs font-medium leading-relaxed">
                    {guide.whatsapp_text}
                  </pre>
                </div>
              ) : (
                guide.hr_email && (
                  <div className="rounded-2xl border-2 border-[#111015] bg-white p-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            "hr",
                            `Subject: ${guide.hr_email!.subject}\n\n${guide.hr_email!.body}`
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#111015] bg-[#FFF6E5] px-2.5 py-1 text-xs font-bold"
                      >
                        {copiedKey === "hr" ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        Copy
                      </button>
                      <a
                        href={`mailto:?subject=${encodeURIComponent(
                          guide.hr_email.subject
                        )}&body=${encodeURIComponent(guide.hr_email.body)}`}
                        className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#111015] bg-[#FF7AC6] px-3 py-1 text-xs font-bold"
                      >
                        Open in mail
                      </a>
                    </div>
                    <p className="mt-2 text-xs font-extrabold">
                      Subject: {guide.hr_email.subject}
                    </p>
                    <pre className="mt-2 whitespace-pre-wrap font-body text-xs font-medium leading-relaxed">
                      {guide.hr_email.body}
                    </pre>
                  </div>
                )
              )}
            </section>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  upsertClaimStatus(benefit, "Started");
                  addToast(`"${benefit.name}" added to My Claims`, "success", {
                    label: "My Claims dekho",
                    href: routes.claims,
                  });
                }}
                className="rounded-full border-2 border-[#111015] bg-[#BEFF00] py-2.5 text-xs font-extrabold shadow-[3px_3px_0_#111015]"
              >
                Add to My Claims
              </button>
              <Link
                href={routes.benefit(benefit.id)}
                onClick={() => {
                  try {
                    sessionStorage.setItem("haqdaar:benefitReferrer", "/app");
                  } catch {
                    // ignore
                  }
                  onClose();
                }}
                className="flex items-center justify-center rounded-full border-2 border-[#111015] bg-white py-2.5 text-xs font-extrabold"
              >
                Full Workspace
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
