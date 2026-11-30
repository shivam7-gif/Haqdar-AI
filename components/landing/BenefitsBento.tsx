"use client";

import Link from "next/link";
import { Shield, Sparkles } from "lucide-react";
import benefitsData from "@/data/benefits.json";
import { MagicBentoTile } from "@/components/reactbits/MagicBento";
import { routes } from "@/lib/routes";
import { Benefit } from "@/lib/types";

const allBenefits = benefitsData as Benefit[];
const FEATURED_IDS = [
  "pm-vishwakarma",
  "epfo-edli",
  "ayushman-bharat-pmjay",
  "pm-surya-ghar",
  "bank-card-perks",
  "sukanya-samriddhi-yojana",
];
const featured = FEATURED_IDS.map((id) =>
  allBenefits.find((b) => b.id === id)
).filter((b): b is Benefit => Boolean(b));

export function BenefitsBento() {
  return (
    <section className="w-full border-y-[3px] border-[#111015] bg-[#BEFF00] py-24 sm:py-32 text-[#111015]">
      <div className="mx-auto max-w-[1280px] px-6 md:px-10 space-y-10">
        <div className="text-center">
          <h2 className="font-display uppercase tracking-tight leading-[0.95] text-[clamp(40px,7vw,108px)]">
            YEH SAB MILTA HAI. CLAIM KARO.
          </h2>
          <p className="mt-3 font-body text-sm sm:text-base font-extrabold text-[#111015]/80">
            Note: Cover = bima suraksha, seedha cash nahi.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((b) => (
            <Link key={b.id} href={routes.benefit(b.id)} className="block h-full">
              <MagicBentoTile className="h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border-2 border-[#111015] px-2.5 py-0.5 text-[11px] font-extrabold uppercase ${
                        b.type === "cover" ? "bg-[#7DE3FF]" : "bg-[#FF7AC6]"
                      }`}
                    >
                      {b.type === "cover" ? (
                        <>
                          <Shield className="h-3 w-3" /> cover
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3 w-3" /> cash
                        </>
                      )}
                    </span>
                    <span className="text-xs font-extrabold uppercase text-[#111015]/60">
                      {b.category === "govt" ? "Sarkari" : "Private"}
                    </span>
                  </div>

                  <h3 className="mt-4 text-xl font-extrabold text-[#111015]">
                    {b.name}
                  </h3>
                  <div className="mt-1 font-display text-4xl text-[#111015]">
                    ₹{b.est_value_inr.toLocaleString("en-IN")}
                  </div>
                  <p className="mt-2 text-xs sm:text-sm font-medium text-[#111015]/75">
                    {b.short_desc}
                  </p>
                </div>

                <div className="mt-4 text-xs font-extrabold underline">
                  View steps &amp; documents →
                </div>
              </MagicBentoTile>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
