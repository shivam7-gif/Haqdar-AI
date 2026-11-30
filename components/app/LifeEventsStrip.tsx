"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Profile } from "@/lib/types";

interface LifeEventsStripProps {
  onApplyPatch: (label: string, patch: Partial<Profile>) => number;
}

const EVENTS: Array<{ id: string; label: string; patch: Partial<Profile> }> = [
  { id: "shaadi", label: "Shaadi hui", patch: { marital_status: "married" } },
  { id: "baby", label: "Baby hua", patch: { kids: [{ age: 0, class: null }] } },
  {
    id: "naya_job",
    label: "Naya job",
    patch: { employer_type: "private", has_pf: true },
  },
  { id: "ghar", label: "Ghar kharida", patch: { owns_home: true } },
  {
    id: "admission",
    label: "Bachche ka admission",
    patch: { kids: [{ age: 8, class: "3rd" }] },
  },
  { id: "retirement", label: "Retirement", patch: { age: 55 } },
];

export function LifeEventsStrip({ onApplyPatch }: LifeEventsStripProps) {
  const [activeIds, setActiveIds] = useState<string[]>([]);
  const [unlockedDelta, setUnlockedDelta] = useState<number | null>(null);

  return (
    <div
      id="life-events"
      className="rounded-3xl border-[3px] border-brand-navy bg-brand-offwhite p-4 text-brand-navy shadow-[6px_6px_0_#1A1550]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider">
          <Sparkles className="h-4 w-4 text-brand-indigo" />
          Life Events Simulator
        </div>
        {unlockedDelta !== null && unlockedDelta > 0 && (
          <span className="rounded-full border-2 border-brand-navy bg-brand-lime px-3 py-0.5 text-xs font-extrabold">
            +₹{unlockedDelta.toLocaleString("en-IN")} unlocked!
          </span>
        )}
      </div>

      <div className="mt-2.5 flex flex-wrap gap-2">
        {EVENTS.map((ev) => {
          const active = activeIds.includes(ev.id);
          return (
            <button
              key={ev.id}
              type="button"
              onClick={() => {
                setActiveIds((prev) =>
                  prev.includes(ev.id) ? prev : [...prev, ev.id]
                );
                const delta = onApplyPatch(ev.label, ev.patch);
                if (delta > 0) {
                  setUnlockedDelta(delta);
                  setTimeout(() => setUnlockedDelta(null), 4000);
                }
              }}
              className={`rounded-full border-2 border-brand-navy px-3 py-1 text-xs font-extrabold transition ${
                active
                  ? "bg-brand-lime text-brand-navy"
                  : "bg-white text-brand-navy hover:bg-brand-pink"
              }`}
            >
              + {ev.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
