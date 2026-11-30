"use client";

import { useState } from "react";
import { HelpCircle, X } from "lucide-react";

const SAMPLE_COMMANDS = [
  { cmd: '"Number 2 claim karo"', desc: "Opens #2 benefit claim drawer" },
  { cmd: '"Number 1 ke baare mein batao"', desc: "Opens #1 benefit details" },
  { cmd: '"Dobara scan karo"', desc: "Clears & restarts voice scan" },
  { cmd: '"Profile dikhao"', desc: "Opens your editable profile" },
];

export function VoiceCommandsPopover() {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Voice commands help"
        aria-expanded={open}
        className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-brand-navy bg-brand-offwhite text-brand-navy hover:bg-brand-cyan focus:outline-none focus:ring-2 focus:ring-brand-lime"
      >
        <HelpCircle className="h-4 w-4" />
      </button>

      {open && (
        <div className="absolute right-0 top-10 z-50 w-64 rounded-2xl border-[3px] border-brand-navy bg-white p-3.5 text-brand-navy shadow-[5px_5px_0_#1A1550]">
          <div className="flex items-center justify-between border-b-2 border-brand-navy/10 pb-2">
            <span className="font-display text-sm uppercase tracking-wide">
              Voice Commands
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close help"
              className="text-brand-navy/60 hover:text-brand-navy"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <ul className="mt-2.5 space-y-2">
            {SAMPLE_COMMANDS.map((item) => (
              <li key={item.cmd} className="text-xs">
                <div className="font-extrabold text-brand-indigo">
                  {item.cmd}
                </div>
                <div className="text-[11px] font-medium text-brand-navy/70">
                  {item.desc}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
