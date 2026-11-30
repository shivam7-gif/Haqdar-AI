"use client";

import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { HelpCircle, Share2 } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { Counter } from "@/components/Counter";
import { COPY, AppLang } from "@/lib/i18n";

interface HeroCounterProps {
  cashTotal: number;
  coverTotal: number;
  matchedCount: number;
  lang: AppLang;
  onToast: (msg: string, type?: "info" | "success" | "warning" | "error") => void;
}

export function HeroCounter({
  cashTotal,
  coverTotal,
  matchedCount,
  lang,
  onToast,
}: HeroCounterProps) {
  const t = COPY[lang];
  const prefersReduced = useReducedMotion();
  const confettiFiredRef = useRef(false);
  const [showTip, setShowTip] = useState(false);

  useEffect(() => {
    if (cashTotal > 0 && !confettiFiredRef.current && !prefersReduced) {
      confettiFiredRef.current = true;
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.35 },
        colors: ["#BEFF00", "#FF7AC6", "#111015"],
      });
    }
  }, [cashTotal, prefersReduced]);

  const handleShare = async () => {
    const text = `Mera HaqDaar Radar: ₹${cashTotal.toLocaleString(
      "en-IN"
    )} cash/subsidy${
      coverTotal > 0
        ? ` + ₹${coverTotal.toLocaleString("en-IN")} bima suraksha`
        : ""
    } (${matchedCount} matched).`;
    try {
      await navigator.clipboard.writeText(text);
      onToast("Summary copied!", "success");
    } catch {
      onToast("Copy failed", "error");
    }
  };

  const hasMatch = matchedCount > 0 && (cashTotal > 0 || coverTotal > 0);

  return (
    <div className="rounded-2xl border-[3px] border-[#111015] bg-[#BEFF00] p-6 text-[#111015] shadow-[6px_6px_0_#111015]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#111015]/75">
            {t.heroLabel}
          </div>

          <div className="mt-1 font-display text-5xl sm:text-6xl leading-none tracking-tight text-[#111015]">
            {hasMatch ? <Counter target={cashTotal} prefix="₹ " /> : "₹ —"}
          </div>

          <p className="mt-2 text-sm font-semibold text-[#111015]/85">
            {hasMatch ? t.heroCaption : t.heroNothing}
          </p>

          {coverTotal > 0 && (
            <div className="relative mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#111015]">
              <span>
                + ₹{coverTotal.toLocaleString("en-IN")} {t.coverLine}
              </span>
              <button
                type="button"
                onClick={() => setShowTip((v) => !v)}
                aria-label={t.coverTooltip}
                title={t.coverTooltip}
                className="text-[#111015]/70 hover:text-[#111015] focus:outline-none"
              >
                <HelpCircle className="h-4 w-4" strokeWidth={1.75} />
              </button>
              {showTip && (
                <span className="ml-1 rounded-xl border-2 border-[#111015] bg-white px-2.5 py-1 text-[11px] font-bold">
                  {t.coverTooltip}
                </span>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleShare}
          aria-label="Share result"
          title="Share"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#111015] bg-white text-[#111015] hover:bg-[#FFF6E5] focus:outline-none focus:ring-2 focus:ring-[#111015]"
        >
          <Share2 className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
