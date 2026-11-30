"use client";

import benefitsData from "@/data/benefits.json";
import { Benefit } from "@/lib/types";

const benefits = benefitsData as Benefit[];

const FEATURED_ITEMS = benefits
  .slice(0, 10)
  .map((b) => b.name.toUpperCase());

export function Marquee() {
  const track = FEATURED_ITEMS.join("  ✱  ") + "  ✱  ";

  return (
    <div className="overflow-hidden border-y-[3px] border-brand-navy bg-brand-lime py-3 text-brand-navy">
      <div className="animate-marquee flex w-max whitespace-nowrap font-display text-xl sm:text-2xl tracking-wider uppercase">
        <span className="pr-4">{track}</span>
        <span className="pr-4" aria-hidden="true">
          {track}
        </span>
      </div>
    </div>
  );
}
