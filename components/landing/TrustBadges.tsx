"use client";

import { ArrowRight } from "lucide-react";
import { StarBorder } from "@/components/reactbits/StarBorder";

const BADGES = [
  {
    title: "ZERO FORMS",
    desc: "Bas 20 second Hinglish mein bolein — koi lamba form nahi.",
    bg: "bg-[#FF7AC6]",
  },
  {
    title: "NO AI-GUESSED NUMBERS",
    desc: "Matching 100% deterministic TypeScript rules se hoti hai.",
    bg: "bg-[#BEFF00]",
  },
  {
    title: "DATA STAYS IN YOUR BROWSER",
    desc: "Koi login ya server DB nahi — sab localStorage mein rehta hai.",
    bg: "bg-[#7DE3FF]",
  },
];

const PIPELINE = ["Voice", "Profile", "Rule engine", "Claim kit"];

export function TrustBadges() {
  return (
    <section className="w-full bg-[#FFF6E5] py-16 sm:py-24 text-[#111015]">
      <div className="mx-auto max-w-[1280px] px-6 md:px-10 space-y-10">
        <div className="grid gap-6 md:grid-cols-3">
          {BADGES.map((b) => (
            <StarBorder key={b.title} className="w-full rounded-3xl">
              <div
                className={`h-full rounded-3xl border-[3px] border-[#111015] p-6 shadow-[6px_6px_0_#111015] ${b.bg}`}
              >
                <h3 className="font-display text-2xl sm:text-3xl uppercase tracking-wide">
                  {b.title}
                </h3>
                <p className="mt-2 font-body text-sm font-bold text-[#111015]/85">
                  {b.desc}
                </p>
              </div>
            </StarBorder>
          ))}
        </div>

        {/* How we match strip */}
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-3xl border-[3px] border-[#111015] bg-white px-6 py-4 shadow-[5px_5px_0_#111015]">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#111015]/60 mr-2">
            How we match:
          </span>
          {PIPELINE.map((step, i) => (
            <div key={step} className="flex items-center gap-3">
              <span className="rounded-full border-2 border-[#111015] bg-[#BEFF00] px-3.5 py-1 text-xs font-extrabold">
                {step}
              </span>
              {i < PIPELINE.length - 1 && (
                <ArrowRight className="h-4 w-4 text-[#111015]" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
