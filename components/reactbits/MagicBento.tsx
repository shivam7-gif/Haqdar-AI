"use client";

import { ReactNode } from "react";
import { SpotlightCard } from "@/components/reactbits/SpotlightCard";

export function MagicBentoTile({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <SpotlightCard
      spotlightColor="rgba(190, 255, 0, 0.35)"
      className={`rounded-2xl border-[3px] border-[#111015] bg-white p-5 text-[#111015] shadow-[6px_6px_0_#111015] transition-transform duration-200 hover:-translate-y-1 ${className}`}
    >
      {children}
    </SpotlightCard>
  );
}
