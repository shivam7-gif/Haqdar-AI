"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Magnet } from "@/components/reactbits/Magnet";
import {
  computeConfidence,
  getBenefitType,
  humanizeMatchReason,
} from "@/lib/human-labels";
import { COPY, AppLang } from "@/lib/i18n";
import { routes } from "@/lib/routes";
import { useHaqDaarStore } from "@/lib/store";
import { MatchedBenefit, Profile } from "@/lib/types";

interface BenefitCardProps {
  benefit: MatchedBenefit;
  visibleNumber?: number;
  profile?: Profile | null;
  highlighted?: boolean;
  showCompare?: boolean;
  lang?: AppLang;
  onClaim?: (benefit: MatchedBenefit) => void;
  index?: number;
}

export function BenefitCard({
  benefit,
  visibleNumber,
  profile,
  highlighted = false,
  showCompare = false,
  lang = "hinglish",
  onClaim,
  index = 0,
}: BenefitCardProps) {
  const prefersReduced = useReducedMotion();
  const pathname = usePathname() || "/";
  const { compareIds, toggleCompareId } = useHaqDaarStore();
  const t = COPY[lang];

  const rememberReferrer = () => {
    try {
      sessionStorage.setItem(
        "haqdaar:benefitReferrer",
        pathname.startsWith("/app") ? "/app" : "/explore"
      );
    } catch {
      // ignore
    }
  };

  const isMaybe = benefit.status === "maybe";
  const displayNum = visibleNumber ?? benefit.display_number;
  const benefitType = getBenefitType(benefit);
  const confidence = computeConfidence(benefit, benefit.unknown_fields);
  const confidenceLabel =
    confidence === "High" ? t.confidence.high : t.confidence.medium;

  const reasonLine = humanizeMatchReason(
    benefit,
    profile,
    isMaybe,
    benefit.unknown_fields
  );

  const isCompared = compareIds.includes(benefit.id);

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.04, 0.25) }}
      className={`rounded-2xl border-[3px] border-[#111015] bg-white p-6 text-[#111015] shadow-[6px_6px_0_#111015] transition-transform duration-150 hover:-translate-y-0.5 ${
        highlighted ? "ring-4 ring-[#BEFF00]" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#111015] font-display text-base text-white">
            {displayNum}
          </span>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg font-extrabold text-[#111015] leading-snug">
                <Link
                  href={routes.benefit(benefit.id)}
                  onClick={rememberReferrer}
                  className="hover:underline"
                >
                  {benefit.name}
                </Link>
              </h3>

              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  isMaybe
                    ? "border-[1.5px] border-[#111015] bg-white text-[#111015]"
                    : "border-[1.5px] border-[#111015] bg-[#BEFF00] text-[#111015]"
                }`}
              >
                {isMaybe ? t.filters.maybe : t.filters.matched}
              </span>
            </div>

            <p className="mt-1.5 text-sm font-medium text-[#111015]/80">
              {reasonLine}
            </p>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="font-display text-3xl leading-none tracking-tight text-[#111015]">
            ₹{benefit.est_value_inr.toLocaleString("en-IN")}
          </div>
          <div className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#111015]/60">
            {benefitType}
          </div>
        </div>
      </div>

      {/* Docs + Confidence */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {benefit.documents.slice(0, 2).map((doc) => (
            <span
              key={doc}
              className="rounded-full border-[1.5px] border-[#111015] bg-[#FFF6E5] px-2.5 py-0.5 text-[11px] font-semibold text-[#111015]"
            >
              {doc}
            </span>
          ))}
          {benefit.documents.length > 2 && (
            <span className="text-[11px] font-bold text-[#111015]/60">
              +{benefit.documents.length - 2}
            </span>
          )}
        </div>

        <span className="text-xs font-medium text-[#111015]/60">
          {confidenceLabel}
        </span>
      </div>

      {/* Actions */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#111015]/10 pt-3">
        <div className="flex items-center gap-4">
          {showCompare && (
            <label className="flex cursor-pointer items-center gap-1.5 text-xs font-bold">
              <input
                type="checkbox"
                checked={isCompared}
                onChange={() => toggleCompareId(benefit.id)}
                className="h-3.5 w-3.5 accent-[#111015]"
              />
              Compare
            </label>
          )}
          <Link
            href={routes.benefit(benefit.id)}
            onClick={rememberReferrer}
            className="text-xs font-bold text-[#111015]/75 underline hover:text-[#111015]"
          >
            {t.detailsLink}
          </Link>
        </div>

        <Magnet strength={0.15}>
          {onClaim ? (
            <button
              type="button"
              onClick={() => onClaim({ ...benefit, display_number: displayNum })}
              className="group/btn inline-flex items-center gap-2 rounded-full border-2 border-[#111015] bg-[#BEFF00] px-4 py-1.5 text-xs sm:text-sm font-extrabold text-[#111015] transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#111015]"
            >
              {t.claimBtn}
              <ArrowUpRight
                className="h-4 w-4 transition-transform group-hover/btn:rotate-45"
                strokeWidth={1.75}
              />
            </button>
          ) : (
            <Link
              href={routes.benefit(benefit.id)}
              onClick={rememberReferrer}
              className="group/btn inline-flex items-center gap-2 rounded-full border-2 border-[#111015] bg-[#BEFF00] px-4 py-1.5 text-xs sm:text-sm font-extrabold text-[#111015] transition hover:-translate-y-0.5"
            >
              {t.claimBtn}
              <ArrowUpRight
                className="h-4 w-4 transition-transform group-hover/btn:rotate-45"
                strokeWidth={1.75}
              />
            </Link>
          )}
        </Magnet>
      </div>
    </motion.div>
  );
}
