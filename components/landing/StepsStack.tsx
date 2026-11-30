"use client";

import { CheckCircle2, Cpu, Mic, Sparkles } from "lucide-react";

const STEPS = [
  {
    num: "01",
    title: "BOLO",
    desc: "20 second Hinglish mein apni job, shehar aur parivaar ke baare mein batayein.",
    bg: "bg-[#FF7AC6] text-[#111015]",
    icon: Mic,
    mock: (
      <div className="flex items-center gap-1.5 rounded-2xl border-2 border-[#111015] bg-white px-4 py-2.5">
        <span className="h-3 w-3 rounded-full bg-[#FF5A36] animate-pulse" />
        <div className="flex items-end gap-1 h-5">
          {[10, 18, 12, 20, 14, 18, 9].map((h, i) => (
            <span
              key={i}
              className="w-1 rounded-full bg-[#111015]"
              style={{ height: `${h}px` }}
            />
          ))}
        </div>
        <span className="ml-2 text-xs font-extrabold">
          &ldquo;Indore mein shop hai...&rdquo;
        </span>
      </div>
    ),
  },
  {
    num: "02",
    title: "SAMJHO",
    desc: "AI aapki baat se structured JSON profile banata hai — bina kuch guess kiye.",
    bg: "bg-[#7DE3FF] text-[#111015]",
    icon: Sparkles,
    mock: (
      <div className="flex flex-wrap gap-1.5">
        {["Indore", "Self-employed", "1 child (8th)"].map((chip) => (
          <span
            key={chip}
            className="rounded-full border-2 border-[#111015] bg-white px-3 py-1 text-xs font-extrabold"
          >
            {chip}
          </span>
        ))}
      </div>
    ),
  },
  {
    num: "03",
    title: "DEKHO",
    desc: "Deterministic rule engine aapka exact ₹ radar aur missing info dikhata hai.",
    bg: "bg-[#BEFF00] text-[#111015]",
    icon: Cpu,
    mock: (
      <div className="rounded-2xl border-2 border-[#111015] bg-white px-4 py-2 font-display text-3xl text-[#111015]">
        ₹ 42,500+{" "}
        <span className="font-body text-xs font-extrabold">matched</span>
      </div>
    ),
  },
  {
    num: "04",
    title: "CLAIM KARO",
    desc: "3-step guide, WhatsApp checklist aur HR email turant copy karein.",
    bg: "bg-[#FF5A36] text-white",
    icon: CheckCircle2,
    mock: (
      <div className="rounded-2xl border-2 border-[#111015] bg-white px-4 py-2 text-xs font-extrabold text-[#111015]">
        ✓ 3 Steps • ✓ Docs Checklist • ✓ WhatsApp Share
      </div>
    ),
  },
];

export function StepsStack() {
  return (
    <section className="bg-ink-squares w-full py-24 sm:py-32 text-[#FFF6E5]">
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <div className="text-center">
          <h2 className="font-display uppercase tracking-tight leading-[0.95] text-[clamp(40px,7vw,108px)]">
            4 AASAAN <span className="text-[#BEFF00]">STEPS</span>
          </h2>
          <p className="mt-3 font-body text-[18px] text-[#FFF6E5]/80">
            Bina kisi form ke, sirf awaaz se apna haq dhoondhein
          </p>
        </div>

        {/* ScrollStack-style sticky stacking cards */}
        <div className="mt-14 space-y-6">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                style={{ top: `${88 + idx * 18}px` }}
                className={`sticky rounded-3xl border-[3px] border-[#111015] p-6 sm:p-8 shadow-[8px_8px_0_#BEFF00] ${step.bg}`}
              >
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                  <div className="max-w-xl">
                    <div className="flex items-center gap-3">
                      <span className="font-display text-5xl sm:text-6xl leading-none opacity-85">
                        {step.num}
                      </span>
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#111015] bg-white text-[#111015]">
                        <Icon className="h-5 w-5" />
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-3xl sm:text-4xl uppercase tracking-wide">
                      {step.title}
                    </h3>
                    <p className="mt-2 font-body text-base sm:text-lg font-bold leading-snug opacity-90">
                      {step.desc}
                    </p>
                  </div>

                  <div className="shrink-0">{step.mock}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
