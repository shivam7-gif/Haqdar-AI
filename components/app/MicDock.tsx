"use client";

import { useEffect, useState } from "react";
import { Lock, Mic, RefreshCw, Square, VolumeX } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { VoiceLoopState } from "@/components/app/StatusPill";
import { Waveform } from "@/components/app/Waveform";

interface MicDockProps {
  state: VoiceLoopState;
  micBlocked?: boolean;
  onToggleMic: () => void;
  onStopListening: () => void;
  onSkipSpeaking: () => void;
  onRetryPermission?: () => void;
}

const THINKING_MESSAGES = [
  "Profile bana raha hoon...",
  "Schemes match kar raha hoon...",
];

export function MicDock({
  state,
  micBlocked = false,
  onToggleMic,
  onStopListening,
  onSkipSpeaking,
  onRetryPermission,
}: MicDockProps) {
  const prefersReduced = useReducedMotion();
  const [thinkingIdx, setThinkingIdx] = useState(0);

  useEffect(() => {
    if (state !== "thinking") return;
    const timer = setInterval(() => {
      setThinkingIdx((i) => (i + 1) % THINKING_MESSAGES.length);
    }, 1200);
    return () => clearInterval(timer);
  }, [state]);

  return (
    <div className="flex flex-col items-center py-1.5">
      <div className="relative flex items-center justify-center">
        {state === "listening" && !prefersReduced && (
          <>
            <span className="animate-pulse-ring absolute h-28 w-28 rounded-full bg-brand-lime/55" />
            <span
              className="animate-pulse-ring absolute h-32 w-32 rounded-full bg-brand-lime/35"
              style={{ animationDelay: "350ms" }}
            />
            <span
              className="animate-pulse-ring absolute h-36 w-36 rounded-full bg-brand-lime/20"
              style={{ animationDelay: "700ms" }}
            />
          </>
        )}

        {state === "thinking" && (
          <span className="absolute h-28 w-28 animate-spin rounded-full border-4 border-brand-pink border-t-brand-navy" />
        )}

        <button
          type="button"
          disabled={state === "thinking"}
          onClick={onToggleMic}
          aria-label={
            state === "listening"
              ? "Stop listening"
              : "Dabao aur bolo — start voice input"
          }
          className={`relative z-10 flex h-24 w-24 items-center justify-center rounded-full border-[3px] border-brand-navy shadow-[5px_5px_0_#1A1550] transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-brand-cyan ${
            state === "listening"
              ? "bg-brand-lime text-brand-navy scale-105"
              : state === "thinking"
              ? "bg-brand-pink text-brand-navy cursor-wait"
              : state === "speaking"
              ? "bg-brand-cyan text-brand-navy"
              : micBlocked
              ? "bg-brand-offwhite text-brand-navy"
              : "bg-brand-lime text-brand-navy hover:-translate-y-0.5 active:translate-y-0"
          }`}
        >
          <Mic className="h-9 w-9" />
          {micBlocked && state === "idle" && (
            <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-brand-navy bg-brand-pink text-brand-navy">
              <Lock className="h-3.5 w-3.5" />
            </span>
          )}
        </button>
      </div>

      {/* State label + controls */}
      <div className="mt-2.5 flex min-h-[28px] flex-col items-center gap-1.5">
        {state === "idle" && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-extrabold text-brand-navy">
              {micBlocked ? "Mic locked — permission chahiye" : "Dabao aur bolo"}
            </span>
            {micBlocked && onRetryPermission ? (
              <button
                type="button"
                onClick={onRetryPermission}
                className="inline-flex items-center gap-1 rounded-full border-2 border-brand-navy bg-brand-cyan px-2.5 py-0.5 text-[11px] font-extrabold text-brand-navy hover:bg-brand-lime"
              >
                <RefreshCw className="h-3 w-3" />
                Retry permission
              </button>
            ) : (
              <span className="hidden lg:inline-block rounded-md border border-brand-navy/30 bg-brand-offwhite px-1.5 py-0.5 text-[10px] font-bold text-brand-navy/70">
                Space
              </span>
            )}
          </div>
        )}

        {state === "listening" && (
          <div className="flex items-center gap-3">
            <Waveform active={true} colorClass="bg-brand-navy" />
            <span className="text-xs font-extrabold text-brand-navy">
              Sun raha hoon...
            </span>
            <button
              type="button"
              onClick={onStopListening}
              className="inline-flex items-center gap-1 rounded-full border-2 border-brand-navy bg-brand-orange px-2.5 py-0.5 text-[11px] font-extrabold text-white"
            >
              <Square className="h-2.5 w-2.5 fill-current" />
              Stop
            </button>
          </div>
        )}

        {state === "thinking" && (
          <span className="text-xs font-extrabold text-brand-indigo">
            {THINKING_MESSAGES[thinkingIdx]}
          </span>
        )}

        {state === "speaking" && (
          <div className="flex items-center gap-3">
            <Waveform active={true} colorClass="bg-brand-indigo" />
            <button
              type="button"
              onClick={onSkipSpeaking}
              className="inline-flex items-center gap-1 rounded-full border-2 border-brand-navy bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-brand-navy hover:bg-brand-pink"
            >
              <VolumeX className="h-3 w-3" />
              Skip
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
