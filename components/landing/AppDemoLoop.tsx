"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Mic } from "lucide-react";

const LOOP_PHASES = [
  {
    label: "1. Listening...",
    text: '"Main Indore mein mobile repair shop chalata hoon..."',
    value: 0,
    cards: false,
  },
  {
    label: "2. Matching Rules...",
    text: "Profile extracted: Indore • Self-employed • 1 child",
    value: 27000,
    cards: true,
  },
  {
    label: "3. Radar Ready!",
    text: "PM Vishwakarma + NSP Scholarship unlocked",
    value: 42500,
    cards: true,
  },
];

export function AppDemoLoop() {
  const prefersReduced = useReducedMotion();
  const [phaseIdx, setPhaseIdx] = useState(0);

  useEffect(() => {
    if (prefersReduced) {
      setPhaseIdx(2);
      return;
    }
    const id = setInterval(() => {
      setPhaseIdx((i) => (i + 1) % LOOP_PHASES.length);
    }, 2700);
    return () => clearInterval(id);
  }, [prefersReduced]);

  const phase = LOOP_PHASES[phaseIdx];

  return (
    <div className="mx-auto mt-10 max-w-2xl rounded-3xl border-[3px] border-[#BEFF00] bg-white p-5 sm:p-6 text-[#111015] shadow-[8px_8px_0_#BEFF00]">
      <div className="flex items-center justify-between border-b-2 border-[#111015]/15 pb-3">
        <span className="rounded-full border-2 border-[#111015] bg-[#BEFF00] px-3 py-0.5 text-xs font-extrabold">
          {phase.label}
        </span>
        <span className="text-xs font-bold text-[#111015]/60">
          Auto-loop preview
        </span>
      </div>

      <div className="mt-4 flex flex-col sm:flex-row items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#111015] bg-[#BEFF00]">
          <Mic className="h-6 w-6" />
        </div>
        <div className="flex-1 text-center sm:text-left">
          <div className="text-sm font-extrabold">{phase.text}</div>
          <div className="mt-1 font-display text-3xl text-[#111015]">
            ₹ {phase.value.toLocaleString("en-IN")}
          </div>
        </div>
      </div>

      {phase.cards && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 grid gap-3 sm:grid-cols-2"
        >
          <div className="rounded-2xl border-2 border-[#111015] bg-[#FFF6E5] p-3 text-left">
            <div className="text-xs font-extrabold">PM Vishwakarma Yojana</div>
            <div className="font-display text-xl">₹15,000</div>
          </div>
          <div className="rounded-2xl border-2 border-[#111015] bg-[#FF7AC6] p-3 text-left">
            <div className="text-xs font-extrabold">NSP School Scholarship</div>
            <div className="font-display text-xl">₹12,000</div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
