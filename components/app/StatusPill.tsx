"use client";

import { COPY, AppLang } from "@/lib/i18n";

export type VoiceLoopState = "idle" | "listening" | "thinking" | "speaking";

export function StatusPill({
  state,
  lang = "hinglish",
}: {
  state: VoiceLoopState;
  lang?: AppLang;
}) {
  const labels = COPY[lang].status;

  if (state === "listening") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#111015] bg-[#BEFF00] px-2.5 py-0.5 text-[11px] font-bold text-[#111015]">
        <span className="h-2 w-2 animate-ping rounded-full bg-[#111015]" />
        {labels.listening}
      </span>
    );
  }
  if (state === "thinking") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#111015] bg-[#FF7AC6] px-2.5 py-0.5 text-[11px] font-bold text-[#111015]">
        {labels.thinking}
      </span>
    );
  }
  if (state === "speaking") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#111015] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#111015]">
        {labels.speaking}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#111015] bg-[#FFF6E5] px-2.5 py-0.5 text-[11px] font-bold text-[#111015]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#111015]" />
      {labels.idle}
    </span>
  );
}
