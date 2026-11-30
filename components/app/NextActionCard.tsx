"use client";

import { ArrowUpRight } from "lucide-react";
import { Magnet } from "@/components/reactbits/Magnet";
import { COPY, AppLang } from "@/lib/i18n";
import { MatchedBenefit } from "@/lib/types";

interface NextActionCardProps {
  benefit: MatchedBenefit | null;
  lang?: AppLang;
  onClaim: (benefit: MatchedBenefit) => void;
}

export function NextActionCard({
  benefit,
  lang = "hinglish",
  onClaim,
}: NextActionCardProps) {
  if (!benefit) return null;
  const t = COPY[lang];

  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border-[3px] border-[#111015] bg-[#FF7AC6] p-6 text-[#111015] shadow-[6px_6px_0_#111015] sm:flex-row sm:items-center">
      <p className="text-sm sm:text-base font-bold leading-snug">
        Sabse pehle {benefit.name} claim karo (₹
        {benefit.est_value_inr.toLocaleString("en-IN")}) — sirf{" "}
        {benefit.documents.length} documents chahiye.
      </p>

      <Magnet strength={0.15}>
        <button
          type="button"
          onClick={() => onClaim(benefit)}
          className="group inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-[#111015] bg-[#BEFF00] px-4 py-2 text-xs sm:text-sm font-extrabold text-[#111015] hover:-translate-y-0.5 transition focus:outline-none focus:ring-2 focus:ring-[#111015]"
        >
          {t.claimBtn}
          <ArrowUpRight
            className="h-4 w-4 transition-transform group-hover:rotate-45"
            strokeWidth={1.75}
          />
        </button>
      </Magnet>
    </div>
  );
}
