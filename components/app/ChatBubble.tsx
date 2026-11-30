"use client";

import { motion, useReducedMotion } from "framer-motion";

interface ChatBubbleProps {
  role: "user" | "assistant";
  text: string;
  timestamp?: string;
  interim?: boolean;
  showAsterisk?: boolean;
}

function formatTime(iso?: string): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function ChatBubble({
  role,
  text,
  timestamp,
  interim = false,
  showAsterisk = false,
}: ChatBubbleProps) {
  const prefersReduced = useReducedMotion();

  if (interim) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl border-[1.5px] border-dashed border-[#111015] bg-[#BEFF00]/45 px-3.5 py-2 text-xs sm:text-sm font-medium italic text-[#111015]">
          {text}...
        </div>
      </div>
    );
  }

  const isUser = role === "user";

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex items-start gap-2 ${isUser ? "justify-end" : "justify-start"}`}
    >
      {!isUser && showAsterisk && (
        <span
          aria-hidden="true"
          className="mt-2 font-display text-base leading-none text-[#111015]"
        >
          ✱
        </span>
      )}
      {!isUser && !showAsterisk && <span className="w-3 shrink-0" />}

      <div
        className={`max-w-[84%] rounded-2xl border-2 border-[#111015] px-3.5 py-2.5 text-sm font-medium leading-relaxed text-[#111015] ${
          isUser ? "bg-[#BEFF00]" : "bg-white"
        }`}
      >
        <div>{text}</div>
        {timestamp && (
          <div className="mt-1 text-[10px] font-semibold text-[#111015]/50 text-right">
            {formatTime(timestamp)}
          </div>
        )}
      </div>
    </motion.div>
  );
}
