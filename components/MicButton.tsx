"use client";

import { Mic, MicOff } from "lucide-react";

interface MicButtonProps {
  listening?: boolean;
  disabled?: boolean;
  unavailable?: boolean;
  size?: "md" | "lg";
  onClick: () => void;
  label?: string;
}

export function MicButton({
  listening = false,
  disabled = false,
  unavailable = false,
  size = "lg",
  onClick,
  label = "Speak in Hinglish",
}: MicButtonProps) {
  const dim = size === "lg" ? "h-24 w-24 sm:h-28 sm:w-28" : "h-16 w-16";
  const ringDim = size === "lg" ? "h-32 w-32" : "h-20 w-20";
  const iconDim = size === "lg" ? "h-9 w-9 sm:h-10 sm:w-10" : "h-7 w-7";

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex items-center justify-center">
        {listening && (
          <span
            className={`animate-pulse-ring absolute ${ringDim} rounded-full bg-brand-lime/60`}
          />
        )}
        <button
          type="button"
          disabled={disabled}
          onClick={onClick}
          aria-label={label}
          className={`relative z-10 flex ${dim} items-center justify-center rounded-full border-[3px] border-brand-navy shadow-[4px_4px_0_#1A1550] transition-all duration-200 ${
            listening
              ? "bg-brand-pink text-brand-navy scale-105"
              : disabled
              ? "bg-white/60 text-brand-navy/50 cursor-wait"
              : "bg-brand-lime text-brand-navy hover:-translate-y-0.5 active:translate-y-0"
          }`}
        >
          {unavailable ? (
            <MicOff className={iconDim} />
          ) : (
            <Mic className={iconDim} />
          )}
        </button>
      </div>

      {listening && (
        <div className="mt-3 flex items-center justify-center gap-1">
          {[0, 1, 2, 3, 4].map((bar) => (
            <span
              key={bar}
              className="animate-wave-bar h-4 w-1.5 rounded-full bg-brand-navy"
              style={{ animationDelay: `${bar * 120}ms` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
