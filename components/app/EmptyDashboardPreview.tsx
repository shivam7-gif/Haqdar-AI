"use client";

import { ArrowUpRight, Lock, UserCheck } from "lucide-react";

interface EmptyDashboardPreviewProps {
  onSelectPersona: (key: "shopkeeper" | "employee") => void;
}

export function EmptyDashboardPreview({
  onSelectPersona,
}: EmptyDashboardPreviewProps) {
  return (
    <div className="relative min-h-[540px] overflow-hidden rounded-3xl border-[3px] border-brand-navy bg-brand-offwhite p-5 shadow-[6px_6px_0_#1A1550]">
      {/* Blurred Ghost Dashboard Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none space-y-4 opacity-45 blur-[2px]"
      >
        <div className="rounded-2xl border-2 border-brand-navy/30 bg-white p-5">
          <div className="text-xs font-bold uppercase text-brand-navy/50">
            Unclaimed Radar
          </div>
          <div className="mt-1 font-display text-5xl text-brand-navy/40">
            ₹ 0
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-16 rounded-2xl border-2 border-brand-navy/25 bg-white"
            />
          ))}
        </div>

        {[1, 2].map((n) => (
          <div
            key={n}
            className="flex items-center justify-between rounded-2xl border-2 border-brand-navy/25 bg-white p-4"
          >
            <div className="space-y-2">
              <div className="h-4 w-44 rounded bg-brand-navy/20" />
              <div className="h-3 w-64 rounded bg-brand-navy/10" />
            </div>
            <Lock className="h-5 w-5 text-brand-navy/40" />
          </div>
        ))}
      </div>

      {/* Overlay Card */}
      <div className="absolute inset-0 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-lg rounded-3xl border-[3px] border-brand-navy bg-white p-5 sm:p-6 text-brand-navy shadow-[8px_8px_0_#1A1550]">
          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-brand-navy bg-brand-lime px-3 py-0.5 text-xs font-extrabold">
            <Lock className="h-3.5 w-3.5" />
            Radar Locked
          </div>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl uppercase tracking-tight text-brand-navy">
            Aapka Radar Yahan Dikhega
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm font-medium text-brand-navy/75">
            Left mein mic dabakar bolein, ya ek click mein live persona try
            karein:
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onSelectPersona("shopkeeper")}
              className="group flex flex-col justify-between rounded-2xl border-[3px] border-brand-navy bg-brand-pink p-4 text-left shadow-[4px_4px_0_#1A1550] hover:-translate-y-0.5 transition"
            >
              <div>
                <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase">
                  <UserCheck className="h-3.5 w-3.5" />
                  Shopkeeper • Indore
                </div>
                <p className="mt-1.5 text-xs font-semibold text-brand-navy/85">
                  &ldquo;Main Indore mein mobile repair shop chalata hoon aur
                  beti 8th class mein hai.&rdquo;
                </p>
              </div>
              <span className="mt-3 inline-flex w-fit items-center gap-1 rounded-full border-2 border-brand-navy bg-brand-lime px-3 py-1 text-[11px] font-extrabold">
                Try this
                <ArrowUpRight className="h-3 w-3 transition-transform group-hover:rotate-45" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelectPersona("employee")}
              className="group flex flex-col justify-between rounded-2xl border-[3px] border-brand-navy bg-brand-cyan p-4 text-left shadow-[4px_4px_0_#1A1550] hover:-translate-y-0.5 transition"
            >
              <div>
                <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase">
                  <UserCheck className="h-3.5 w-3.5" />
                  Employee • Gurugram
                </div>
                <p className="mt-1.5 text-xs font-semibold text-brand-navy/85">
                  &ldquo;Main Gurugram mein private job karta hoon, PF kat-ta
                  hai, HDFC salary account hai...&rdquo;
                </p>
              </div>
              <span className="mt-3 inline-flex w-fit items-center gap-1 rounded-full border-2 border-brand-navy bg-brand-lime px-3 py-1 text-[11px] font-extrabold">
                Try this
                <ArrowUpRight className="h-3 w-3 transition-transform group-hover:rotate-45" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
