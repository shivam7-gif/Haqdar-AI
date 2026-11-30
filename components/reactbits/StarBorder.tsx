"use client";

import { ReactNode } from "react";

export function StarBorder({
  children,
  className = "",
  color = "#BEFF00",
}: {
  children: ReactNode;
  className?: string;
  color?: string;
}) {
  return (
    <div className={`relative inline-block rounded-full p-[2px] ${className}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full opacity-75 blur-[3px]"
        style={{
          background: `linear-gradient(90deg, ${color}, #FF7AC6, #7DE3FF, ${color})`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
