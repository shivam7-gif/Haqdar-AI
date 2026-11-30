"use client";

import { Counter } from "@/components/Counter";
import { ScrollReveal } from "@/components/reactbits/ScrollReveal";
import { SpotlightCard } from "@/components/reactbits/SpotlightCard";
import { TextPressure } from "@/components/reactbits/TextPressure";

const STATS = [
  {
    target: 5000,
    suffix: "+",
    label: "Sarkari Portals",
    desc: "Central aur state schemes alag-alag websites par bikhri hain.",
    note: "Illustrative",
  },
  {
    target: 40,
    suffix: " pages",
    label: "T&C PDFs",
    desc: "Bank card insurance, lounge aur HR perks fine-print mein chhupe rehte hain.",
    note: "Illustrative",
  },
  {
    target: 0,
    suffix: " forms",
    label: "With HaqDaar",
    desc: "Bas 20 second bolo — zero login, zero lambi forms.",
    note: "HaqDaar Promise",
  },
];

export function ProblemSection() {
  return (
    <section className="w-full bg-[#FFF6E5] py-24 sm:py-32 text-[#111015]">
      <div className="mx-auto max-w-[1280px] px-6 md:px-10 space-y-12">
        <div className="text-center">
          <h2 className="font-display uppercase tracking-tight leading-[0.95] text-[clamp(40px,7vw,108px)]">
            <TextPressure text="KITNA PAISA CHHOD RAHE HO?" />
          </h2>
        </div>

        <ScrollReveal
          text="India mein log har saal crores ke sarkari aur corporate benefits chhod dete hain, kyunki unhe pata hi nahi hota ki kya exist karta hai."
          className="mx-auto max-w-4xl text-center font-body text-[20px] sm:text-[26px] font-bold leading-snug text-[#111015]/85"
        />

        <div className="grid gap-6 md:grid-cols-3">
          {STATS.map((s) => (
            <SpotlightCard
              key={s.label}
              className="rounded-2xl border-[3px] border-[#111015] bg-white p-6 shadow-[6px_6px_0_#111015]"
            >
              <div className="font-display text-5xl sm:text-6xl text-[#111015]">
                <Counter target={s.target} prefix="" suffix={s.suffix} />
              </div>
              <div className="mt-2 text-lg font-extrabold text-[#111015]">
                {s.label}
              </div>
              <p className="mt-1.5 text-sm font-medium text-[#111015]/75">
                {s.desc}
              </p>
              <span className="mt-4 inline-block rounded-full border border-[#111015]/20 bg-[#FFF6E5] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#111015]/70">
                {s.note}
              </span>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
