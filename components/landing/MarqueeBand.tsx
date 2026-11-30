"use client";

import benefitsData from "@/data/benefits.json";
import { ScrollVelocity } from "@/components/reactbits/ScrollVelocity";
import { Benefit } from "@/lib/types";

const benefits = benefitsData as Benefit[];
const TRACK =
  benefits
    .slice(0, 8)
    .map((b) => b.name.toUpperCase())
    .join("  ✱  ") + "  ✱  ";

export function MarqueeBand() {
  return (
    <div className="relative -mt-6 z-20 overflow-hidden py-6">
      <div className="-rotate-2 border-y-[3px] border-[#111015] bg-[#BEFF00] py-3 text-[#111015] shadow-[0_6px_0_#111015]">
        <ScrollVelocity
          text={TRACK}
          baseVelocity={-12}
          className="font-display text-2xl sm:text-3xl tracking-wider uppercase"
        />
      </div>

      <div className="-mt-3 rotate-2 border-y-[3px] border-[#111015] bg-[#111015] py-3 text-[#BEFF00]">
        <ScrollVelocity
          text={TRACK}
          baseVelocity={12}
          className="font-display text-2xl sm:text-3xl tracking-wider uppercase"
        />
      </div>
    </div>
  );
}
