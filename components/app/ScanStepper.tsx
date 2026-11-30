"use client";

import { Check } from "lucide-react";

export type ScanStepIndex = 0 | 1 | 2 | 3 | 4;

const STEPS = ["Suna", "Samjha", "Match kiya", "Radar ready"];

export function ScanStepper({ activeStep }: { activeStep: ScanStepIndex }) {
  if (activeStep === 0) return null;

  return (
    <div className="flex items-center justify-between gap-1 rounded-2xl border-2 border-brand-navy bg-brand-offwhite px-3 py-2 text-[11px] font-extrabold text-brand-navy">
      {STEPS.map((label, idx) => {
        const done = activeStep > idx;
        const current = activeStep === idx + 1;
        return (
          <div key={label} className="flex items-center gap-1">
            <span
              className={`flex h-4 w-4 items-center justify-center rounded-full border border-brand-navy text-[9px] ${
                done
                  ? "bg-brand-lime text-brand-navy"
                  : current
                  ? "bg-brand-pink text-brand-navy animate-pulse"
                  : "bg-white text-brand-navy/50"
              }`}
            >
              {done ? <Check className="h-2.5 w-2.5" /> : idx + 1}
            </span>
            <span className={done || current ? "text-brand-navy" : "opacity-50"}>
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
